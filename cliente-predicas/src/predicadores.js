// Predicadores oficiales: los que ofrece el panel al editar una prédica. Los
// nombres tienen que ser idénticos a los de PREDICADORES en src/config/db.js
// (backend), con tildes.
export const PREDICADORES_OFICIALES = [
  "Profeta Pablo Lay",
  "Profeta Miqueas Lay",
  "Pastora Karina Lay",
  "Pastora Cecilia Robledo",
  "Pastora Sofía Lay",
  "Pastora Candela Lay",
  "Hermano Eduardo Cepeda",
];

// Los que tienen botón propio en Inicio y en Buscar, en este orden. Todos los
// demás van en "Otros". Para sumar o sacar a alguien alcanza con cambiar esta
// lista. `oficial` es el nombre con el que están guardadas sus prédicas, idéntico
// al de arriba; `nombre`, cómo se lo muestra.
export const PREDICADORES_DESTACADOS = [
  { oficial: "Profeta Pablo Lay", nombre: "Profeta Pablo" },
  { oficial: "Pastora Karina Lay", nombre: "Pastora Karina" },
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

// "Pastora Karina Lay" → { iniciales: "KL", color }
export function datosPredicador(nombreCompleto) {
  const palabras = (nombreCompleto || "").trim().replace(TRATAMIENTOS, "").split(/\s+/).filter(Boolean);
  return {
    iniciales: palabras
      .filter((p) => !CONECTORES.has(p.toLowerCase()))
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join(""),
    color: COLORES[nombreCompleto] || GRIS,
  };
}

// "Pastora Karina" → "de la Pastora Karina"; "Profeta Pablo" → "del Profeta Pablo".
export function deQuien(nombre) {
  if (/^(pastora|hermana)\s/i.test(nombre)) return `de la ${nombre}`;
  if (/^(profeta|pastor|ap[oó]stol|hermano)\s/i.test(nombre)) return `del ${nombre}`;
  return `de ${nombre}`;
}
