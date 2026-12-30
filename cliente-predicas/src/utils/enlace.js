// Enlace a la app que abre una prédica o una sesión del congreso.
export const enlaceDe = ({ id, origen }) =>
  `${window.location.origin}/?${origen === "congreso" ? "congreso" : "predica"}=${encodeURIComponent(id)}`;

// Lo que pide la dirección actual: { origen, id }, o null si no es un enlace
// enviado.
export function pedidoEnDireccion(busqueda) {
  const parametros = new URLSearchParams(busqueda);
  if (parametros.get("predica")) return { origen: "predicas", id: parametros.get("predica") };
  if (parametros.get("congreso")) return { origen: "congreso", id: parametros.get("congreso") };
  return null;
}
