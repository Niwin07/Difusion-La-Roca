import { fechaCorta, fechaLarga } from "./formatFecha";
import { normalizar } from "./normalizar";

// La sync pone "Prédica" a todo lo que no trae título propio en el nombre del
// archivo: para quien escucha, lo que identifica a esas prédicas es la fecha.
const sinTitulo = (titulo) => ["", "predica"].includes(normalizar(titulo).trim());

// En el congreso hay además talleres sin nombre: se distinguen por el día, que
// viene al final de `detalle` ("Congreso 2026, viernes").
function tituloSesion({ titulo, detalle }) {
  const dia = detalle?.match(/(jueves|viernes|s[aá]bado)$/i)?.[1].toLowerCase();
  if (!dia) return null;
  if (sinTitulo(titulo)) return `Prédica del ${dia}`;
  return normalizar(titulo).trim() === "taller" ? `Taller del ${dia}` : null;
}

// Qué mostrar de una prédica: `titulo` es el renglón principal y `fecha` el de
// abajo, vacío cuando la fecha ya es el título. Las sesiones del congreso no
// tienen fecha y traen en `detalle` el día ("Congreso 2026, jueves").
export function textoPredica(predica, { larga = false } = {}) {
  const fecha = (larga ? fechaLarga : fechaCorta)(predica.fecha) || predica.detalle || "";
  const sesion = tituloSesion(predica);
  if (sesion) return { titulo: sesion, fecha };
  if (!sinTitulo(predica.titulo)) return { titulo: predica.titulo.trim(), fecha };
  return { titulo: fecha || "Prédica", fecha: "" };
}

// Título para compartir y para el nombre del archivo.
export const tituloCompleto = (predica) => textoPredica(predica, { larga: true }).titulo;
