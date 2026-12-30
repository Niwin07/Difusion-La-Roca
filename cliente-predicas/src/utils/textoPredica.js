import { fechaCorta, fechaLarga } from "./formatFecha";

// La sync pone "Prédica" a todo lo que no trae título propio en el nombre del
// archivo: para quien escucha, lo que identifica a esas prédicas es la fecha.
function tieneTituloPropio(titulo) {
  const limpio = (titulo ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
  return limpio !== "" && limpio !== "predica";
}

// Qué mostrar de una prédica: `titulo` es el renglón principal y `fecha` el de
// abajo, vacío cuando la fecha ya es el título. Las sesiones del congreso no
// tienen fecha y traen en `detalle` el día ("Congreso 2026, jueves").
export function textoPredica(predica, { larga = false } = {}) {
  const fecha = (larga ? fechaLarga : fechaCorta)(predica.fecha) || predica.detalle || "";
  if (tieneTituloPropio(predica.titulo)) return { titulo: predica.titulo.trim(), fecha };
  return { titulo: fecha || "Prédica", fecha: "" };
}

// Título para compartir y para el nombre del archivo.
export const tituloCompleto = (predica) => textoPredica(predica, { larga: true }).titulo;
