const db = require("../config/db");
const env = require("../config/env");
const { getDrive } = require("../config/googleDrive");
const { ApiError } = require("../middleware/errorHandler");

// Qué archivos de Drive se pueden entregar. La cuenta de servicio puede leer
// más cosas que las prédicas, y el ID llega en la dirección: sin este control
// se podía bajar cualquiera.

const MEMORIA_MS = 5 * 60 * 1000;
const ENTRE_LISTADOS_MS = 30 * 1000;

const permitidos = new Map(); // id → hasta cuándo vale

// Subcarpetas de día del congreso. Se piden como mucho una vez cada 30 segundos,
// aunque el pedido falle, y los que llegan mientras tanto esperan ese mismo:
// probar IDs ajenos no multiplica los pedidos a Drive.
const congreso = { dias: new Set(), vence: 0, error: null, pedidoEn: 0, enCurso: null };

// La misma respuesta para un archivo ajeno, uno que no existe o uno que no es
// audio: no dice cuál de las tres es.
const noEncontrado = () => new ApiError(404, "Audio no encontrado");

// Solo el 404 de Drive quiere decir que el archivo no existe. Permisos, límite
// de uso o caída siguen siendo un error.
function errorDeArchivo(error) {
  return error.status === 404 ? noEncontrado() : error;
}

async function pedirDiasDelCongreso() {
  congreso.pedidoEn = Date.now();
  try {
    const { data } = await getDrive().files.list({
      q: `'${env.congresoFolderId}' in parents and trashed = false and mimeType = 'application/vnd.google-apps.folder'`,
      fields: "files(id)",
      pageSize: 1000,
    });
    congreso.dias = new Set((data.files || []).map(({ id }) => id));
    congreso.vence = Date.now() + MEMORIA_MS;
    congreso.error = null;
  } catch (error) {
    // Envuelto: un 404 acá es de la carpeta del congreso, no del archivo pedido.
    congreso.error = new Error("No se pudieron leer las carpetas del congreso", { cause: error });
  }
}

async function esDiaDelCongreso(carpetas) {
  if (!env.congresoFolderId || carpetas.length === 0) return false;

  const conocida = () => congreso.vence > Date.now() && carpetas.some((id) => congreso.dias.has(id));
  if (conocida()) return true;

  // Puede ser un día recién agregado.
  if (!congreso.enCurso && Date.now() - congreso.pedidoEn >= ENTRE_LISTADOS_MS) {
    congreso.enCurso = pedirDiasDelCongreso().finally(() => {
      congreso.enCurso = null;
    });
  }
  await congreso.enCurso;

  if (conocida()) return true;
  if (congreso.error) throw congreso.error;
  return false;
}

async function esPredica(fileId) {
  const { rows } = await db.leer("SELECT 1 FROM predicas WHERE drive_id = $1", [fileId]);
  return rows.length > 0;
}

function estaRecordado(fileId) {
  if (permitidos.get(fileId) > Date.now()) return true;
  permitidos.delete(fileId);
  return false;
}

// Primero la carpeta, que ya viene en los metadatos: el caso normal no consulta
// la base y sigue andando si se cae. La base es el respaldo para las prédicas
// cuyo archivo se movió. Lo que está en la papelera figura todavía en su
// carpeta, pero no cuenta, igual que en la sync.
async function estaPermitido(fileId, { parents = [], trashed }) {
  if (estaRecordado(fileId)) return true;

  const carpetas = trashed ? [] : parents;
  const permitido =
    carpetas.includes(env.driveFolderId) || (await esDiaDelCongreso(carpetas)) || (await esPredica(fileId));

  if (permitido) permitidos.set(fileId, Date.now() + MEMORIA_MS);
  return permitido;
}

// Metadatos de un audio de la iglesia. Si no lo es, 404; si no se pudo
// comprobar, el error que haya habido.
async function obtenerAudio(fileId) {
  const { data } = await getDrive()
    .files.get({ fileId, fields: "size, mimeType, parents, trashed" })
    .catch((error) => {
      throw errorDeArchivo(error);
    });

  if (!data.mimeType?.startsWith("audio/") || !(await estaPermitido(fileId, data))) throw noEncontrado();
  return data;
}

// Para quien no necesita los metadatos: si se comprobó hace poco, no pregunta.
async function exigirAudio(fileId) {
  if (!estaRecordado(fileId)) await obtenerAudio(fileId);
}

module.exports = { obtenerAudio, exigirAudio, errorDeArchivo };
