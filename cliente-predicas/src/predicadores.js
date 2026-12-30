// Lista única de predicadores oficiales — antes duplicada entre Home.jsx
// (filtro, incluye "Otros" como categoría comodín) y AdminPanel.jsx (select
// de edición, sin "Otros"). Una sola fuente de verdad evita que se
// desincronicen al sumar un predicador nuevo. Los nombres tienen que ser
// idénticos a los de PREDICADORES en src/config/db.js (backend), con tildes.
export const PREDICADORES_OFICIALES = [
  "Profeta Pablo Lay",
  "Profeta Miqueas Lay",
  "Pastora Karina Lay",
  "Pastora Cecilia Robledo",
  "Pastora Sofía Lay",
  "Pastora Candela Lay",
  "Hermano Eduardo Cepeda",
];

// Color de cada predicador, para reconocerlo de un vistazo. Todos llegan a
// 4.5:1 con letra blanca encima. Quien no está acá usa el gris.
const COLORES = {
  "Profeta Pablo Lay": "#b2470f",
  "Profeta Miqueas Lay": "#1f5568",
  "Pastora Karina Lay": "#7d3a5e",
  "Pastora Cecilia Robledo": "#3f6335",
  "Pastora Sofía Lay": "#6a5310",
  "Pastora Candela Lay": "#54488a",
};
const GRIS = "#4a5754";

const TRATAMIENTOS = /^(profeta|pastor(?:a|es)?|ap[oó]stol|herman[oa]|dr\.?|rev\.?)\s+/i;
const CONECTORES = new Set(["y", "e", "de", "del", "la", "los", "las"]);

// "Pastora Karina Lay" → { nombre: "Karina", iniciales: "KL", color }
export function datosPredicador(nombreCompleto) {
  const palabras = (nombreCompleto || "").trim().replace(TRATAMIENTOS, "").split(/\s+/).filter(Boolean);
  return {
    nombre: palabras[0] || "",
    iniciales: palabras
      .filter((p) => !CONECTORES.has(p.toLowerCase()))
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join(""),
    color: COLORES[nombreCompleto] || GRIS,
  };
}
