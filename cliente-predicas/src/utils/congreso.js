export const DIAS_CONGRESO = [
  { clave: "jueves", nombre: "Jueves" },
  { clave: "viernes", nombre: "Viernes" },
  { clave: "sabado", nombre: "Sábado" },
];

// La API devuelve las sesiones por día: { jueves: [{ id, nombre, tipo, ... }] }.
// Acá pasan a la misma forma que las prédicas, así las filas, el reproductor y
// Guardadas las tratan igual. En cada día, primero la prédica.
export function sesionesDesdeApi(datos) {
  return DIAS_CONGRESO.flatMap(({ clave, nombre }) =>
    [...(datos?.[clave] ?? [])]
      .sort((a, b) => (a.tipo === "taller") - (b.tipo === "taller"))
      .map((sesion) => ({
        id: sesion.id,
        origen: "congreso",
        dia: clave,
        esTaller: sesion.tipo === "taller",
        detalle: `Congreso 2026, ${nombre.toLowerCase()}`,
        titulo: sesion.nombre,
        predicador: sesion.predicador || "Congreso 2026",
        url_audio: sesion.url,
      })),
  );
}
