import { useSyncExternalStore } from "react";

// El único corte del rediseño: menos de 1024 px es celular (menú abajo y
// reproductor a pantalla completa), 1024 o más es escritorio. Tiene que
// coincidir con los @media (min-width: 1024px) de los módulos CSS.
const consulta = window.matchMedia("(min-width: 1024px)");

function suscribir(avisar) {
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}

export const esEscritorio = () => consulta.matches;

export function useEsEscritorio() {
  return useSyncExternalStore(suscribir, esEscritorio);
}
