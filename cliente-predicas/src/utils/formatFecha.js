export function formatearFecha(fechaString) {
  if (!fechaString) return "";
  const fecha = new Date(fechaString);
  const dia = fecha.getUTCDate().toString().padStart(2, "0");
  const mes = (fecha.getUTCMonth() + 1).toString().padStart(2, "0");
  const anio = fecha.getUTCFullYear();
  return `${dia}/${mes}/${anio}`;
}

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
const UN_DIA_MS = 24 * 60 * 60 * 1000;
// El año solo aclara algo en las prédicas viejas. Mostrarlo "si no es el año
// actual" haría que el 1 de enero todas pasen a llevarlo de golpe.
const DIAS_SIN_ANIO = 300;

// "26 de diciembre", o "27 de diciembre de 2025" si pasaron más de 300 días.
export function fechaCorta(fechaString) {
  if (!fechaString) return "";
  const fecha = new Date(fechaString);
  if (Number.isNaN(fecha.getTime())) return "";
  const texto = `${fecha.getUTCDate()} de ${MESES[fecha.getUTCMonth()]}`;
  const antiguedad = (Date.now() - fecha.getTime()) / UN_DIA_MS;
  return antiguedad > DIAS_SIN_ANIO ? `${texto} de ${fecha.getUTCFullYear()}` : texto;
}

// "Sábado 26 de diciembre", con la misma regla para el año.
export function fechaLarga(fechaString) {
  const corta = fechaCorta(fechaString);
  return corta && `${DIAS[new Date(fechaString).getUTCDay()]} ${corta}`;
}
