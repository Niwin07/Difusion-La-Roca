const { pipeline } = require("node:stream/promises");
const { Router } = require("express");
const { getDrive } = require("../config/googleDrive");
const { ApiError } = require("../middleware/errorHandler");
const { obtenerAudio, exigirAudio, errorDeArchivo } = require("../services/archivosPermitidos");

const router = Router();

// IDs de Google Drive: alfanuméricos + "-"/"_", en la práctica entre ~10 y
// ~100 caracteres. Descarta de entrada lo que no tiene forma de ID, antes de
// gastar una llamada a Drive. Qué archivos se entregan lo decide
// services/archivosPermitidos.js.
const DRIVE_ID_RE = /^[a-zA-Z0-9_-]{10,100}$/;

function validarDriveId(id) {
  if (!DRIVE_ID_RE.test(id)) {
    throw new ApiError(400, "Identificador de archivo inválido");
  }
  return id;
}

// Pasa el stream de Drive al cliente y nunca deja la respuesta colgada:
// pipeline destruye las dos puntas si cualquiera de ellas se corta.
//
// Mejora futura: en Vercel la función no se entera de que el cliente se fue
// salvo que vercel.json active "supportsCancellation". Convendría una función
// aparte solo para audio/descargas, para no alcanzar también a la sync.
async function enviarStream(origen, res) {
  // El código de error puede ser el mismo si corta Drive o si se va el
  // cliente. Lo que los distingue es si la respuesta ya estaba cerrada
  // cuando falló el origen.
  let cortoDrive = false;
  origen.once("error", () => {
    cortoDrive = !res.destroyed;
  });

  try {
    await pipeline(origen, res);
  } catch (error) {
    if (cortoDrive) {
      console.error("❌ Drive cortó la transferencia de audio:", error.message);
    }
  }
}

// Errores previos al envío. Si el cliente ya se fue no hay a quién
// responderle; si ya salieron los headers, solo queda cerrar la conexión.
function manejarError(error, res, next) {
  if (res.destroyed) return;
  if (res.headersSent) {
    res.destroy();
    return;
  }
  next(errorDeArchivo(error));
}

function responderRangoInvalido(res, size) {
  res.status(416).setHeader("Content-Range", `bytes */${size}`);
  res.end();
}

const NOMBRE_MAX = 120;

// Nombre del archivo que se baja, sin extensión. Express 5 entrega una lista si
// el parámetro viene repetido. Una barra haría que se pierda lo que está antes.
// Se corta por caracteres enteros, para no partir un emoji al medio.
function nombreDescarga(name) {
  const texto = String([name].flat()[0] ?? "")
    .replace(/[/\\]/g, "-")
    .replace(/\p{Cc}/gu, " ")
    .trim();
  return [...texto].slice(0, NOMBRE_MAX).join("").trim() || "mensaje-la-roca";
}

// --- PROXY DE AUDIO INTELIGENTE (SOPORTA SEEKING/ADELANTAR) ---
router.get("/audio/:id", async (req, res, next) => {
  let origen = null;
  let size = null;

  try {
    const fileId = validarDriveId(req.params.id);
    // 1. Obtener metadata (sin descargar el archivo). Corta acá si no es un
    // audio de la iglesia.
    const metadata = await obtenerAudio(fileId);
    if (res.destroyed) return;

    // Drive manda el tamaño como texto. Sin un tamaño válido no se pueden
    // atender rangos: se manda el archivo completo y no se los anuncia.
    const sizeNumerico = Number(metadata.size);
    if (Number.isSafeInteger(sizeNumerico) && sizeNumerico > 0) size = sizeNumerico;

    // 2. Interpretar el rango. Con varios rangos juntos u otra unidad que no
    // sea bytes se responde el archivo completo, como permite el estándar.
    let rango = null;
    if (size !== null && req.headers.range) {
      const rangos = req.range(size);
      if (!Array.isArray(rangos)) return responderRangoInvalido(res, size);
      if (rangos.type === "bytes" && rangos.length === 1) rango = rangos[0];
    }

    // 3. Obtener el stream (completo o solo el tramo pedido)
    const respuesta = await getDrive().files.get(
      { fileId, alt: "media" },
      {
        responseType: "stream",
        headers: rango ? { Range: `bytes=${rango.start}-${rango.end}` } : {},
      },
    );
    origen = respuesta.data;
    if (res.destroyed) {
      origen.destroy();
      return;
    }

    // 4. Headers, recién ahora: si Drive falla, el error no sale cacheable
    res.setHeader("Content-Type", metadata.mimeType || "audio/mpeg");
    // Cachear en el navegador por 1 hora para que no te pidan el mismo audio a cada rato
    res.setHeader("Cache-Control", "public, max-age=3600");
    if (size !== null) res.setHeader("Accept-Ranges", "bytes");

    // Solo es 206 si Drive de verdad mandó el tramo. Los headers de gaxios 7
    // se leen con .get(), no como propiedades.
    if (rango && respuesta.status === 206) {
      res.status(206);
      res.setHeader(
        "Content-Range",
        respuesta.headers.get("content-range") || `bytes ${rango.start}-${rango.end}/${size}`,
      );
      res.setHeader(
        "Content-Length",
        respuesta.headers.get("content-length") || rango.end - rango.start + 1,
      );
    } else if (size !== null) {
      res.setHeader("Content-Length", size);
    }

    await enviarStream(origen, res);
  } catch (error) {
    origen?.destroy();
    if (error.status === 416 && size !== null && !res.headersSent && !res.destroyed) {
      return responderRangoInvalido(res, size);
    }
    manejarError(error, res, next);
  }
});

// --- DESCARGA DIRECTA ---
router.get("/download/:id", async (req, res, next) => {
  let origen = null;

  try {
    const fileId = validarDriveId(req.params.id);
    await exigirAudio(fileId);
    if (res.destroyed) return;

    const respuesta = await getDrive().files.get({ fileId, alt: "media" }, { responseType: "stream" });
    origen = respuesta.data;
    if (res.destroyed) {
      origen.destroy();
      return;
    }

    res.attachment(`${nombreDescarga(req.query.name)}.mp3`);
    res.setHeader("Content-Type", "audio/mpeg");

    await enviarStream(origen, res);
  } catch (error) {
    origen?.destroy();
    manejarError(error, res, next);
  }
});

module.exports = router;
