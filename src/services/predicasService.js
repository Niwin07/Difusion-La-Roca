const db = require("../config/db");
const { requireNonEmptyString, requireIsoDate } = require("../utils/validators");
const syncState = require("./syncState");

const CACHE_TTL_MS = 5 * 60 * 1000;
let cachePredicas = null; // { data, timestamp }

function invalidarCache() {
  cachePredicas = null;
}

async function listarPredicas() {
  const ahora = Date.now();
  if (cachePredicas && ahora - cachePredicas.timestamp < CACHE_TTL_MS) {
    return cachePredicas.data;
  }

  const { rows } = await db.leer(
    "SELECT id, titulo, predicador, fecha, url_audio FROM predicas ORDER BY fecha DESC NULLS LAST",
  );

  cachePredicas = { data: rows, timestamp: ahora };
  return rows;
}

async function actualizarPredica(id, { titulo, predicador, fecha }) {
  const tituloValido = requireNonEmptyString(titulo, "titulo", { max: 300 });
  const predicadorValido = requireNonEmptyString(predicador, "predicador", { max: 200 });
  const fechaValida = requireIsoDate(fecha, "fecha");

  // "editada" hace que la sync con Drive no vuelva a pisar esta corrección.
  const result = await db.query(
    "UPDATE predicas SET titulo = $1, predicador = $2, fecha = $3, editada = true WHERE id = $4",
    [tituloValido, predicadorValido, fechaValida, id],
  );

  invalidarCache();
  return result.rowCount > 0;
}

async function obtenerStats() {
  const {
    rows: [{ total }],
  } = await db.leer("SELECT COUNT(*)::int AS total FROM predicas");
  const { rows: porPredicador } = await db.leer(
    "SELECT predicador, COUNT(*)::int AS cantidad FROM predicas GROUP BY predicador ORDER BY cantidad DESC",
  );
  const { rows: porAnio } = await db.leer(
    "SELECT EXTRACT(YEAR FROM fecha)::int AS anio, COUNT(*)::int AS cantidad FROM predicas GROUP BY anio ORDER BY anio DESC NULLS LAST",
  );

  return {
    total,
    porPredicador,
    porAnio,
    ultimaSync: syncState.getUltimaActualizacion(),
  };
}

module.exports = { listarPredicas, actualizarPredica, obtenerStats, invalidarCache };
