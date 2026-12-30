import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "wouter";
import { useListaPredicas } from "../context/PredicasContext";
import { PREDICADORES_OFICIALES as PREDICADORES_BASE } from "../predicadores";
import { fechaLarga } from "../utils/formatFecha";

const PREDICADORES_OFICIALES = [...PREDICADORES_BASE, "Otros"];
const ITEMS_PER_PAGE = 9;

export function usePredicas() {
  const { predicas, cargando, error, recargar } = useListaPredicas({ actualizarAlEntrar: true });

  const [busqueda, setBusqueda] = useState("");
  // El predicador va en la dirección (/buscar?predicador=...): el Inicio abre
  // Buscar ya filtrado, y se mantiene al recargar o volver atrás.
  const [parametros, setParametros] = useSearchParams();
  const pedido = parametros.get("predicador");
  const predicador = PREDICADORES_OFICIALES.includes(pedido) ? pedido : "Todos";
  const [anio, setAnio] = useState("Todos");
  const [filtroFecha, setFiltroFecha] = useState("Todos");
  const [pagina, setPagina] = useState(1);

  const setPredicador = (nombre) => {
    setParametros(
      (previos) => {
        const nuevos = new URLSearchParams(previos);
        if (nombre === "Todos") nuevos.delete("predicador");
        else nuevos.set("predicador", nombre);
        return nuevos;
      },
      { replace: true },
    );
  };

  useEffect(() => {
    setPagina(1);
  }, [busqueda, predicador, anio, filtroFecha]);

  const listas = useMemo(() => {
    const anios = [...new Set(predicas.map((p) => new Date(p.fecha).getUTCFullYear()))].sort((a, b) => b - a);
    const predicadoresEnDB = new Set(predicas.map((p) => p.predicador));
    const predicadores = PREDICADORES_OFICIALES.filter(
      (p) => predicadoresEnDB.has(p) || p === "Otros" || p === predicador,
    );
    return { anios, predicadores };
  }, [predicas, predicador]);

  const filtradas = useMemo(() => {
    const ahora = Date.now();
    const hace30Dias = ahora - 30 * 24 * 60 * 60 * 1000;
    const inicioAnioActual = Date.UTC(new Date().getFullYear(), 0, 1);
    const q = busqueda.toLowerCase();

    return predicas.filter((p) => {
      const fechaPredica = new Date(p.fecha);
      if (filtroFecha === "ultimos30" && fechaPredica.getTime() < hace30Dias) return false;
      if (filtroFecha === "esteAnio" && fechaPredica.getTime() < inicioAnioActual) return false;

      const anioCoincide = anio === "Todos" || fechaPredica.getUTCFullYear() === parseInt(anio, 10);

      const predicadorCoincide =
        predicador === "Todos"
          ? true
          : predicador === "Otros"
            ? !PREDICADORES_OFICIALES.filter((n) => n !== "Otros").includes(p.predicador)
            : p.predicador === predicador;

      const textoCoincide =
        q === "" ||
        // La fecha también: es lo que se ve como título en la mayoría.
        [p.titulo, p.predicador, fechaLarga(p.fecha)].some((texto) => texto?.toLowerCase().includes(q));

      return anioCoincide && predicadorCoincide && textoCoincide;
    });
  }, [predicas, anio, predicador, busqueda, filtroFecha]);

  const totalPaginas = Math.ceil(filtradas.length / ITEMS_PER_PAGE) || 1;
  const visibles = filtradas.slice((pagina - 1) * ITEMS_PER_PAGE, pagina * ITEMS_PER_PAGE);

  const limpiarFiltros = () => {
    setBusqueda("");
    setPredicador("Todos");
    setAnio("Todos");
    setFiltroFecha("Todos");
  };

  return {
    cargando,
    error,
    listas,
    filtros: { busqueda, predicador, anio, filtroFecha },
    setBusqueda,
    setPredicador,
    setAnio,
    setFiltroFecha,
    limpiarFiltros,
    predicasVisibles: visibles,
    totalFiltradas: filtradas.length,
    pagina,
    setPagina,
    totalPaginas,
    itemsPorPagina: ITEMS_PER_PAGE,
    recargar,
  };
}
