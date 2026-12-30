import { useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useCongreso } from "../context/CongresoContext";
import { useListaPredicas } from "../context/PredicasContext";
import { useToast } from "../context/ToastContext";
import { pedidoEnDireccion } from "../utils/enlace";

// La prédica de un enlace enviado (/?predica=ID o /?congreso=ID). Devuelve null
// si la dirección no pide ninguna. Si la lista cargó y no está, avisa y deja el
// Inicio de siempre; si la lista no cargó, conserva el enlace para reintentar.
export function useCompartida() {
  const pedido = pedidoEnDireccion(useSearch());
  const [, navegar] = useLocation();
  const showToast = useToast();
  const delCongreso = pedido?.origen === "congreso";
  const listaPredicas = useListaPredicas();
  const listaCongreso = useCongreso({ pedir: delCongreso });

  const { cargando, error, recargar } = delCongreso ? listaCongreso : listaPredicas;
  const lista = delCongreso ? listaCongreso.sesiones : listaPredicas.predicas;
  const predica = pedido && lista.find(({ id }) => String(id) === pedido.id);
  const noExiste = Boolean(pedido) && !predica && !cargando && !error;

  useEffect(() => {
    if (!noExiste) return;
    showToast("No encontramos la prédica que te enviaron. Te mostramos las últimas.", "info", 7000);
    navegar("/", { replace: true });
  }, [noExiste, showToast, navegar]);

  if (!pedido) return null;
  return { predica, error: !predica && !cargando && Boolean(error), recargar };
}
