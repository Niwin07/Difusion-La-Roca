const { Pool, types } = require("pg");
const env = require("./env");

// Base de datos: PostgreSQL en Aiven (antes era MySQL; ese servicio se cayó).

// Las columnas DATE vuelven como texto "YYYY-MM-DD", sin pasar por la zona
// horaria del servidor (que puede correr el día).
types.setTypeParser(1082, (valor) => valor);

// Aiven pone ?sslmode=require en la URI; pg lo interpreta como verificación
// estricta del certificado e ignora la opción `ssl` de abajo, así que se quita.
function urlSinSslmode(url) {
  if (!url) return url;
  try {
    const u = new URL(url);
    u.searchParams.delete("sslmode");
    return u.toString();
  } catch {
    return url;
  }
}

// Pool único para todo el proceso. max bajo a propósito: plan gratuito de
// Aiven con pocas conexiones concurrentes disponibles.
const pool = new Pool({
  connectionString: urlSinSslmode(env.databaseUrl),
  // Si se carga el certificado CA de Aiven en DATABASE_CA_CERT se verifica.
  ssl: process.env.DATABASE_CA_CERT
    ? { ca: process.env.DATABASE_CA_CERT.replace(/\\n/g, "\n") }
    : { rejectUnauthorized: false },
  max: 3,
  idleTimeoutMillis: 60000,
  keepAlive: true,
});

pool.on("error", (error) => {
  console.error("❌ Error en conexión ociosa de Postgres:", error.message);
});

// === ESQUEMA ===
// Se crea solo la primera vez (idempotente), así no hace falta correr nada
// a mano en Aiven. Incluye los índices que antes estaban en
// migrations/001_add_indexes.sql (ahora UNIQUE sobre drive_id y endpoint).
// El lock evita que dos instancias que arrancan a la vez choquen creando las
// mismas tablas (el texto entero corre como una sola transacción).
const ESQUEMA_SQL = `
SELECT pg_advisory_xact_lock(727274);

CREATE TABLE IF NOT EXISTS predicas (
  id          SERIAL PRIMARY KEY,
  titulo      TEXT NOT NULL,
  predicador  TEXT,
  fecha       DATE,
  url_audio   TEXT,
  drive_id    TEXT UNIQUE
);
CREATE INDEX IF NOT EXISTS idx_predicas_fecha ON predicas (fecha DESC);

-- Corregida a mano desde el panel: la sync no la pisa. El ALTER bloquea la
-- tabla aunque la columna ya exista, por eso corre solo si falta.
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_attribute
    WHERE attrelid = 'predicas'::regclass AND attname = 'editada' AND NOT attisdropped
  ) THEN
    ALTER TABLE predicas ADD COLUMN IF NOT EXISTS editada BOOLEAN NOT NULL DEFAULT false;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS predicador_alias (
  id              SERIAL PRIMARY KEY,
  alias_detectado TEXT NOT NULL UNIQUE,
  nombre_oficial  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS suscripciones_push (
  id        SERIAL PRIMARY KEY,
  endpoint  TEXT NOT NULL UNIQUE,
  p256dh    TEXT NOT NULL,
  auth      TEXT NOT NULL,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notificaciones_enviadas (
  id         SERIAL PRIMARY KEY,
  titulo     TEXT NOT NULL,
  cuerpo     TEXT NOT NULL,
  url        TEXT,
  enviados   INTEGER NOT NULL DEFAULT 0,
  eliminados INTEGER NOT NULL DEFAULT 0,
  creado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

// === PREDICADORES ===
// Texto que puede aparecer en el nombre del archivo de Drive → nombre oficial.
// Quien no esté en esta lista (invitados) queda con el nombre que trae el
// archivo; en el sitio se agrupan en el botón "Otros" de Buscar.
// La sync busca cada alias dentro del autor (en minúsculas, el más largo
// primero), por eso van el nombre completo, el nombre de pila y la variante
// sin tilde. Se insertan solo si no existen: no pisa cambios hechos a mano.
const PREDICADORES = {
  "Profeta Pablo Lay": ["pablo lay", "pablo"],
  "Profeta Miqueas Lay": ["miqueas lay", "miqueas"],
  "Pastora Sofía Lay": ["sofía lay", "sofia lay", "sofía", "sofia"],
  "Pastora Candela Lay": ["candela lay", "candela"],
  "Pastora Karina Lay": ["karina lay", "karina"],
  "Hermano Eduardo Cepeda": ["eduardo cepeda", "eduardo", "cepeda"],
  "Pastora Cecilia Robledo": ["cecilia robledo", "cecilia", "robledo"],
};

async function cargarPredicadoresIniciales() {
  const filas = Object.entries(PREDICADORES).flatMap(([oficial, alias]) =>
    alias.map((a) => [a, oficial]),
  );
  const placeholders = filas.map((_, i) => `($${i * 2 + 1}, $${i * 2 + 2})`).join(", ");
  await pool.query(
    `INSERT INTO predicador_alias (alias_detectado, nombre_oficial) VALUES ${placeholders}
     ON CONFLICT (alias_detectado) DO NOTHING`,
    filas.flat(),
  );
}

let esquemaListo = null;
function asegurarEsquema() {
  if (!esquemaListo) {
    esquemaListo = pool
      .query(ESQUEMA_SQL)
      .then(cargarPredicadoresIniciales)
      .catch((error) => {
        esquemaListo = null; // se reintenta en la próxima consulta
        throw error;
      });
  }
  return esquemaListo;
}

// Igual que pool.query de pg ({ rows, rowCount }), pero garantiza que las
// tablas existan antes de la primera consulta.
async function query(text, params) {
  await asegurarEsquema();
  return pool.query(text, params);
}

// Conexión cortada (típico en Vercel: la instancia se congela y al volver el
// socket ya no existe). No incluye errores de SQL ni la base caída.
const CODIGOS_CORTE = new Set([
  "ECONNRESET", "EPIPE", "ETIMEDOUT", "57P01", "57P02", "08000", "08003", "08006",
]);

function esConexionCortada(error) {
  return CODIGOS_CORTE.has(error.code) || /^Connection terminated|not queryable/.test(error.message);
}

// Para SELECT: si se corta la conexión, reintenta una sola vez. Las
// escrituras van por query()/withTransaction(), que nunca reintentan: el
// corte pudo llegar después de que la base ya las aplicó.
async function leer(text, params) {
  await asegurarEsquema();
  try {
    return await pool.query(text, params);
  } catch (error) {
    if (!esConexionCortada(error)) throw error;
    console.warn("⚠️ Conexión a la base cortada, reintentando la lectura:", error.message);
    return pool.query(text, params);
  }
}

// Corre fn(client) dentro de una transacción; hace ROLLBACK si algo falla.
async function withTransaction(fn) {
  await asegurarEsquema();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const resultado = await fn(client);
    await client.query("COMMIT");
    return resultado;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { query, leer, withTransaction };
