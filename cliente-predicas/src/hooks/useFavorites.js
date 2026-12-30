import { useSyncExternalStore } from "react";

// Favoritos guardados en localStorage y compartidos por toda la app: el
// reproductor y las tarjetas muestran y cambian la misma lista. Con una copia
// por componente, guardar desde un lado pisaba lo guardado desde el otro.
const listas = new Map();
const oyentes = new Set();

function leer(clave) {
  if (!listas.has(clave)) {
    let guardados = [];
    try {
      const datos = JSON.parse(localStorage.getItem(clave));
      if (Array.isArray(datos)) guardados = datos;
    } catch {
      // localStorage bloqueado o dañado — se arranca sin favoritos.
    }
    listas.set(clave, guardados);
  }
  return listas.get(clave);
}

function escribir(clave, nuevos) {
  listas.set(clave, nuevos);
  try {
    localStorage.setItem(clave, JSON.stringify(nuevos));
  } catch {
    // localStorage lleno o bloqueado (modo privado) — seguimos en memoria.
  }
  oyentes.forEach((avisar) => avisar());
}

function suscribir(avisar) {
  oyentes.add(avisar);
  return () => oyentes.delete(avisar);
}

export function useFavorites(clave) {
  const favoritos = useSyncExternalStore(suscribir, () => leer(clave));

  const toggle = (id) => {
    const previos = leer(clave);
    escribir(clave, previos.includes(id) ? previos.filter((f) => f !== id) : [...previos, id]);
  };

  // Deshacer un "Quitar": vuelve al lugar que tenía.
  const reponer = (id, lugar) => {
    const previos = leer(clave);
    if (!previos.includes(id)) escribir(clave, [...previos.slice(0, lugar), id, ...previos.slice(lugar)]);
  };

  return [favoritos, toggle, reponer];
}
