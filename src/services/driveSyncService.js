const db = require("../config/db");
const env = require("../config/env");
const { getDrive } = require("../config/googleDrive");
const { parsearNombreArchivo, procesarNombreConAlias, cap } = require("../utils/filenameParser");
const predicasService = require("./predicasService");
const pushService = require("./pushService");
const syncState = require("./syncState");

let mapaAlias = [];

// Si falla o viene vacía tira error, y la sync se corta sin escribir nada: sin
// los alias, todas las prédicas perderían el nombre oficial del predicador.
async function cargarAlias() {
  if (mapaAlias.length > 0) return mapaAlias;

  const { rows } = await db.leer(
    "SELECT alias_detectado, nombre_oficial FROM predicador_alias ORDER BY LENGTH(alias_detectado) DESC",
  );
  if (rows.length === 0) {
    throw new Error("La lista de alias de predicadores está vacía");
  }
  mapaAlias = rows;
  console.log(`📋 Alias cargados: ${rows.length}`);
  return rows;
}

function archivoEsPredicaCandidata(nombreArchivo) {
  const nombreLower = nombreArchivo.toLowerCase();
  return !(
    !nombreLower.includes("predica") ||
    nombreLower.includes("adoracion") ||
    nombreLower.includes("adoración") ||
    nombreLower.includes("reunion") ||
    nombreLower.includes("reunión") ||
    nombreLower.includes("alabanza") ||
    nombreLower.endsWith(".wav") ||
    nombreLower.endsWith(".m4a")
  );
}

function normalizarFecha(fecha) {
  if (!fecha) return null;
  return fecha instanceof Date ? fecha.toISOString().split("T")[0] : String(fecha).split("T")[0];
}

async function listarArchivosCarpeta(folderId) {
  const drive = getDrive();
  const res = await drive.files.list({
    q: `'${folderId}' in parents and trashed = false and mimeType contains 'audio'`,
    fields: "files(id, name, webViewLink, createdTime)",
    orderBy: "createdTime desc",
    pageSize: 1000,
  });
  return res.data.files || [];
}

// === SINCRONIZACIÓN CON DRIVE ===
// Antes: por cada archivo de Drive se hacía un SELECT para ver si ya
// existía y después un INSERT/UPDATE — con 200 archivos eso son ~200-400
// round trips a la DB, en serie, uno por uno. Ahora: un solo SELECT trae
// todo lo que ya existe (WHERE drive_id IN (...)), la decisión de
// insertar/actualizar se hace en memoria, y la escritura final es un solo
// INSERT multi-fila + las UPDATE que realmente cambiaron, todo dentro de
// una transacción.
async function sincronizarDrive() {
  if (syncState.isSincronizando()) {
    console.log("⏭️  Sync en progreso, saltando...");
    return { nuevos: 0, actualizados: 0, saltado: true };
  }

  syncState.setSincronizando(true);
  console.log(`🔄 Sync [${new Date().toLocaleTimeString("es-AR")}]`);

  try {
    const listaAlias = await cargarAlias();
    const archivos = await listarArchivosCarpeta(env.driveFolderId);

    const hoy = new Date().toISOString().split("T")[0];
    const candidatos = [];

    for (const archivo of archivos) {
      if (!archivoEsPredicaCandidata(archivo.name)) continue;

      const datos = procesarNombreConAlias(archivo.name, listaAlias);
      const fechaFinal =
        datos.fecha || (archivo.createdTime ? archivo.createdTime.split("T")[0] : null) || hoy;

      candidatos.push({ archivo, datos, fechaFinal });
    }

    if (candidatos.length === 0) {
      syncState.setUltimaActualizacion(new Date());
      console.log("✅ Sync OK - Nuevos: 0, Actualizados: 0");
      return { nuevos: 0, actualizados: 0 };
    }

    const driveIds = candidatos.map((c) => c.archivo.id);
    const { rows: existentesRows } = await db.leer(
      "SELECT id, drive_id, titulo, predicador, fecha, editada FROM predicas WHERE drive_id = ANY($1::text[])",
      [driveIds],
    );
    const existentesPorDriveId = new Map(existentesRows.map((r) => [r.drive_id, r]));

    const aInsertar = [];
    const aActualizar = [];

    for (const { archivo, datos, fechaFinal } of candidatos) {
      const existente = existentesPorDriveId.get(archivo.id);

      if (!existente) {
        aInsertar.push([datos.titulo, datos.predicador, fechaFinal, archivo.webViewLink, archivo.id]);
        continue;
      }

      if (existente.editada) continue; // corregida a mano desde el panel

      const fechaExistente = normalizarFecha(existente.fecha);
      const fechaCorregida = datos.fecha || fechaExistente || fechaFinal;
      const fechaEstabaMal = fechaExistente === hoy && datos.fecha && datos.fecha !== hoy;

      const cambioAlgo =
        existente.titulo !== datos.titulo ||
        existente.predicador !== datos.predicador ||
        (datos.fecha && fechaExistente !== datos.fecha) ||
        fechaEstabaMal;

      if (cambioAlgo) {
        aActualizar.push({
          id: existente.id,
          titulo: datos.titulo,
          predicador: datos.predicador,
          fecha: fechaCorregida,
          url_audio: archivo.webViewLink,
        });
      }
    }

    // Cuenta solo las filas que cambiaron de verdad: si dos syncs corren a la
    // vez, la segunda no inserta nada y así no repite la notificación.
    const { insertadas: nuevos, actualizadas: actualizados } = await escribirCambiosEnTransaccion(aInsertar, aActualizar);

    predicasService.invalidarCache();
    syncState.setUltimaActualizacion(new Date());

    console.log(`✅ Sync OK - Nuevos: ${nuevos}, Actualizados: ${actualizados}`);

    if (nuevos > 0) {
      // Se espera antes de responder: en Vercel la función puede congelarse
      // apenas sale la respuesta y el envío quedaría a medias. Si falla, la
      // sync igual es exitosa.
      try {
        await pushService.notificarNuevaPredica(nuevos);
      } catch (err) {
        console.error("❌ Error notificando nuevas prédicas:", err.message);
      }
    }

    return { nuevos, actualizados };
  } finally {
    syncState.setSincronizando(false);
  }
}

async function escribirCambiosEnTransaccion(aInsertar, aActualizar) {
  if (aInsertar.length === 0 && aActualizar.length === 0) return { insertadas: 0, actualizadas: 0 };

  return db.withTransaction(async (client) => {
    let insertadas = 0;
    let actualizadas = 0;
    if (aInsertar.length > 0) {
      const placeholders = aInsertar
        .map((_, i) => `($${i * 5 + 1}, $${i * 5 + 2}, $${i * 5 + 3}, $${i * 5 + 4}, $${i * 5 + 5})`)
        .join(", ");
      const { rowCount } = await client.query(
        `INSERT INTO predicas (titulo, predicador, fecha, url_audio, drive_id) VALUES ${placeholders}
         ON CONFLICT (drive_id) DO NOTHING`,
        aInsertar.flat(),
      );
      insertadas = rowCount;
    }

    // "editada = false" otra vez acá: la pudieron editar después del SELECT.
    for (const fila of aActualizar) {
      const { rowCount } = await client.query(
        "UPDATE predicas SET titulo = $1, predicador = $2, fecha = $3, url_audio = $4 WHERE id = $5 AND editada = false",
        [fila.titulo, fila.predicador, fila.fecha, fila.url_audio, fila.id],
      );
      actualizadas += rowCount;
    }
    return { insertadas, actualizadas };
  });
}

// === REPARAR FECHAS MAL GUARDADAS ===
// Mismo criterio que la sync: un SELECT trae todo lo que hace falta,
// se decide en memoria, y solo se escriben las filas que realmente cambian.
async function repararFechas() {
  const archivos = await listarArchivosCarpeta(env.driveFolderId);
  const driveIds = archivos.map((a) => a.id);

  let existentesPorDriveId = new Map();
  if (driveIds.length > 0) {
    const { rows } = await db.leer(
      "SELECT id, drive_id, fecha, editada FROM predicas WHERE drive_id = ANY($1::text[])",
      [driveIds],
    );
    existentesPorDriveId = new Map(rows.map((r) => [r.drive_id, r]));
  }

  const aActualizar = [];
  let sinFecha = 0;

  for (const archivo of archivos) {
    const parsed = parsearNombreArchivo(archivo.name);
    const fechaReparada =
      parsed.fecha || (archivo.createdTime ? archivo.createdTime.split("T")[0] : null);

    if (!fechaReparada) {
      sinFecha++;
      continue;
    }

    const existente = existentesPorDriveId.get(archivo.id);
    if (!existente || existente.editada) continue;

    const fechaActual = normalizarFecha(existente.fecha);
    if (fechaActual !== fechaReparada) {
      aActualizar.push({ id: existente.id, fecha: fechaReparada });
    }
  }

  let reparados = 0;
  if (aActualizar.length > 0) {
    reparados = await db.withTransaction(async (client) => {
      let filas = 0;
      for (const fila of aActualizar) {
        const { rowCount } = await client.query(
          "UPDATE predicas SET fecha = $1 WHERE id = $2 AND editada = false",
          [fila.fecha, fila.id],
        );
        filas += rowCount;
      }
      return filas;
    });
    predicasService.invalidarCache();
  }

  return { reparados, sinFecha, total: archivos.length };
}

// === CONGRESO: leer subcarpetas (jueves/viernes/sábado) ===
async function listarCongreso() {
  if (!env.congresoFolderId) {
    const err = new Error("CONGRESO_FOLDER_ID no está configurado en el servidor");
    err.statusCode = 503;
    throw err;
  }

  const drive = getDrive();
  const diasRes = await drive.files.list({
    q: `'${env.congresoFolderId}' in parents and trashed = false and mimeType = 'application/vnd.google-apps.folder'`,
    fields: "files(id, name)",
  });

  const dias = diasRes.data.files || [];
  const resultado = {};

  for (const dia of dias) {
    // Ojo: a diferencia de listarArchivosCarpeta() (usada por la sync
    // principal), acá el orden es alfabético por nombre, no por fecha de
    // creación — así se respeta el orden del cronograma ("Predica 1",
    // "Predica 2", ...) tal como estaba antes de este refactor.
    const archivosRes = await drive.files.list({
      q: `'${dia.id}' in parents and trashed = false and mimeType contains 'audio'`,
      fields: "files(id, name, webViewLink)",
      orderBy: "name",
    });
    const archivos = archivosRes.data.files || [];

    const diaKey = dia.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // quita tildes
      .replace(/\s+/g, "_");

    resultado[diaKey] = archivos.map((f) => {
      const parsed = parsearNombreArchivo(f.name);
      const autorCapitalizado =
        parsed.autorTexto.split(" ").filter(Boolean).map(cap).join(" ") || "Ministerio La Roca";

      return {
        id: f.id,
        nombre: parsed.titulo,
        predicador: autorCapitalizado,
        tipo: parsed.esTaller ? "taller" : "predica",
        url: f.webViewLink,
      };
    });
  }

  return resultado;
}

module.exports = { sincronizarDrive, repararFechas, listarCongreso };
