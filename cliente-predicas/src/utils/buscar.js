import { DIAS, MESES } from "./formatFecha";
import { normalizar } from "./normalizar";
import { PREDICADORES_DESTACADOS } from "../predicadores";

export const TODOS = "Todos";
export const OTROS = "Otros";

// No ayudan a encontrar nada: "26 de diciembre" es lo mismo que "26 diciembre".
const CONECTORES = new Set(["a", "de", "del", "el", "en", "la", "las", "los", "por", "y"]);
const FECHA = /^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{4}|\d{2}))?$/;
const ORDINAL = /^(\d+)(?:°|º|ro|er|do|to|mo|vo|no)?$/;

const palabrasDe = (texto) => normalizar(texto).split(/[^a-z0-9]+/).filter(Boolean);

function datosDe(predica) {
  const fecha = new Date(predica.fecha);
  const palabras = [
    ...palabrasDe(predica.titulo),
    ...palabrasDe(predica.predicador),
    "predica",
    "predicas",
    ...(predica.esTaller ? ["taller"] : []),
  ];
  if (!predica.fecha || Number.isNaN(fecha.getTime())) return { palabras };
  const mes = fecha.getUTCMonth();
  palabras.push(normalizar(DIAS[fecha.getUTCDay()]), MESES[mes]);
  if (MESES[mes] === "septiembre") palabras.push("setiembre");
  return { palabras, dia: fecha.getUTCDate(), mes: mes + 1, anio: fecha.getUTCFullYear() };
}

// Un término de lo escrito → si una prédica lo cumple.
function condicion(termino) {
  const fecha = termino.match(FECHA);
  if (fecha) {
    const [dia, mes] = [Number(fecha[1]), Number(fecha[2])];
    const anio = fecha[3] && Number(fecha[3].length === 2 ? `20${fecha[3]}` : fecha[3]);
    return (p) => p.dia === dia && p.mes === mes && (!anio || p.anio === anio);
  }
  const numero = termino.match(ORDINAL);
  if (numero) {
    // Exacto: "26" es el día 26, no el año 2026. El año vale desde "202", para
    // que no se vacíe la lista mientras se escribe.
    const n = numero[1];
    return (p) =>
      p.dia === Number(n) || (n.length >= 3 && String(p.anio).startsWith(n)) || p.palabras.includes(n);
  }
  const partes = palabrasDe(termino).filter((palabra) => !CONECTORES.has(palabra));
  return (p) => partes.every((parte) => p.palabras.some((palabra) => palabra.startsWith(parte)));
}

export const buscarDestacado = (oficial) => PREDICADORES_DESTACADOS.find((d) => d.oficial === oficial);

function esDe(predica, predicador) {
  if (predicador === TODOS) return true;
  if (predicador === OTROS) return !buscarDestacado(predica.predicador);
  return predica.predicador === predicador;
}

// Tienen que cumplirse todas las palabras, en cualquier orden: predicador, día,
// mes, año o título.
export function filtrarPredicas(predicas, { texto, predicador }) {
  const condiciones = normalizar(texto).split(/[\s,.]+/).filter(Boolean).map(condicion);
  return predicas.filter((predica) => {
    if (!esDe(predica, predicador)) return false;
    if (condiciones.length === 0) return true;
    const datos = datosDe(predica);
    return condiciones.every((cumple) => cumple(datos));
  });
}
