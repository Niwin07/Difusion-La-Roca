import { useEffect, useState } from "react";
import { useSearchParams } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";
import { OTROS, TODOS, buscarDestacado } from "../utils/buscar";

export const DE_A = 12;
const ESPERA_MS = 300;

const textoEnDireccion = () => new URLSearchParams(window.location.search).get("texto") ?? "";

// Los filtros de Buscar van en la dirección (/buscar?texto=...&predicador=...) y
// cuántas filas se cargaron, en el paso del historial. Así al volver atrás está
// todo como se dejó.
export function useFiltrosBuscar() {
  const [parametros, setParametros] = useSearchParams();
  const estado = useHistoryState();
  const [texto, setTexto] = useState(textoEnDireccion);

  const pedido = parametros.get("predicador");
  // Un enlace viejo puede traer a alguien que ya no tiene botón: se muestran todas.
  const predicador = pedido === OTROS || buscarDestacado(pedido) ? pedido : TODOS;
  const cuantas = Number.isInteger(estado?.cuantas) ? estado.cuantas : DE_A;

  // Sin el estado anterior: al cambiar un filtro se vuelve a las primeras 12.
  const cambiar = (nombre, valor) => {
    const nuevos = new URLSearchParams(window.location.search);
    if (valor) nuevos.set(nombre, valor);
    else nuevos.delete(nombre);
    setParametros(nuevos, { replace: true });
  };

  // La lista se filtra con cada letra, pero la dirección se cambia al parar de
  // escribir: Safari corta si se cambia muchas veces seguidas. Un toque la
  // adelanta, para que el paso del historial quede bien antes de ir a otro lado.
  useEffect(() => {
    if (texto.trim() === textoEnDireccion()) return;
    const escribir = () => {
      if (texto.trim() !== textoEnDireccion()) cambiar("texto", texto.trim());
    };
    const espera = setTimeout(escribir, ESPERA_MS);
    window.addEventListener("click", escribir, { capture: true });
    return () => {
      clearTimeout(espera);
      window.removeEventListener("click", escribir, { capture: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo cuando cambia lo escrito
  }, [texto]);

  // "Buscar" en el menú, o Atrás: manda lo que dice la dirección.
  useEffect(() => {
    const { pathname } = window.location;
    const alNavegar = () => {
      if (window.location.pathname === pathname) setTexto(textoEnDireccion());
    };
    window.addEventListener("popstate", alNavegar);
    window.addEventListener("pushState", alNavegar);
    return () => {
      window.removeEventListener("popstate", alNavegar);
      window.removeEventListener("pushState", alNavegar);
    };
  }, []);

  return {
    texto,
    setTexto,
    predicador,
    setPredicador: (nombre) => cambiar("predicador", nombre === TODOS ? "" : nombre),
    cuantas,
    verMas: () => window.history.replaceState({ ...window.history.state, cuantas: cuantas + DE_A }, ""),
  };
}
