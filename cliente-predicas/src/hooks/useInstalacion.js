import { useSyncExternalStore } from "react";

// Todo lo que se sabe de la instalación, compartido por Inicio, el pie de página
// y /instalar. La oferta del navegador (beforeinstallprompt) la guarda el script
// de index.html, porque puede llegar antes de que cargue la app.
const CLAVE_CERRADO = "aviso_instalar_cerrado";
const oyentes = new Set();

function estaCerrado() {
  try {
    return localStorage.getItem(CLAVE_CERRADO) === "1";
  } catch {
    // localStorage bloqueado — el aviso se muestra y se puede cerrar igual.
    return false;
  }
}

let estado = {
  oferta: window.__ofertaInstalar ?? null,
  // Abierta desde su ícono, no desde el navegador.
  abiertaComoApp: window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true,
  recienInstalada: false,
  cerrado: estaCerrado(),
};

function cambiar(nuevo) {
  estado = { ...estado, ...nuevo };
  oyentes.forEach((avisar) => avisar());
}

export function cerrarAviso() {
  try {
    localStorage.setItem(CLAVE_CERRADO, "1");
  } catch {
    // localStorage bloqueado — queda cerrado hasta que se recargue la página.
  }
  cambiar({ cerrado: true });
}

// Cada oferta sirve una sola vez: se descarta al usarla, y el navegador manda
// otra cuando quiera volver a ofrecerla.
export async function instalar() {
  const { oferta } = estado;
  if (!oferta) return;
  window.__ofertaInstalar = null;
  cambiar({ oferta: null });
  try {
    await oferta.prompt();
  } catch {
    // El navegador no la aceptó — quedan los pasos escritos.
  }
}

window.addEventListener("oferta-instalar", () => cambiar({ oferta: window.__ofertaInstalar }));
window.addEventListener("appinstalled", () => {
  window.__ofertaInstalar = null;
  cerrarAviso();
  cambiar({ oferta: null, recienInstalada: true });
});

function suscribir(avisar) {
  oyentes.add(avisar);
  return () => oyentes.delete(avisar);
}

export const useInstalacion = () => useSyncExternalStore(suscribir, () => estado);
