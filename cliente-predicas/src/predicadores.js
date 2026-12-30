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
