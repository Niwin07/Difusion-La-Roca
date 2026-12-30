// Última prédica escuchada, para ofrecer "Seguí donde dejaste". Por dónde iba
// no se guarda acá: es el mismo `progress_<id>` que usa el reproductor.
const CLAVE = "ultima_predica";
const ORIGENES = ["predicas", "congreso"];

export function guardarUltima({ id, origen, titulo, predicador, fecha, detalle, url_audio }) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ id, origen, titulo, predicador, fecha, detalle, url_audio }));
  } catch {
    // localStorage lleno o bloqueado (modo privado) — se sigue sin guardar.
  }
}

// Devuelve { predica, segundos }, o null si no hay nada para retomar. Lo que
// está dañado o incompleto se ignora: un dato viejo no puede romper la app.
export function leerUltima() {
  try {
    const dato = JSON.parse(localStorage.getItem(CLAVE));
    if (!dato || !["string", "number"].includes(typeof dato.id) || !ORIGENES.includes(dato.origen)) return null;
    if (typeof dato.url_audio !== "string" || !dato.url_audio) return null;

    const segundos = parseFloat(localStorage.getItem(`progress_${dato.id}`));
    if (!Number.isFinite(segundos) || segundos <= 0) return null;

    const texto = (valor) => (typeof valor === "string" ? valor : "");
    return {
      segundos,
      predica: {
        id: dato.id,
        origen: dato.origen,
        titulo: texto(dato.titulo),
        predicador: texto(dato.predicador),
        fecha: texto(dato.fecha),
        detalle: texto(dato.detalle),
        url_audio: dato.url_audio,
      },
    };
  } catch {
    return null;
  }
}
