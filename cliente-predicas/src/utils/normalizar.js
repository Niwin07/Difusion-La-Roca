// Sin tildes ni mayúsculas, para comparar textos.
export const normalizar = (texto) =>
  (texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
