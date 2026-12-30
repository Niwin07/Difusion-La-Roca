import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getPredicas } from "../api/predicas";

const PredicasContext = createContext(null);

// La lista de prédicas se carga una vez y la comparten Inicio, Buscar y el
// reproductor: pasar de una pantalla a otra no la vuelve a pedir desde cero.
export function PredicasProvider({ children }) {
  const [predicas, setPredicas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const hayLista = useRef(false);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError(false);
    try {
      setPredicas(await getPredicas());
      hayLista.current = true;
    } catch {
      setError(true);
    } finally {
      setCargando(false);
    }
  }, []);

  // Al entrar a una pantalla: si ya hay lista se actualiza por detrás, sin
  // parpadeo, y si falla queda la que estaba.
  const actualizar = useCallback(async () => {
    if (!hayLista.current) {
      await recargar();
      return;
    }
    try {
      setPredicas(await getPredicas());
    } catch {
      // Sin conexión — sigue sirviendo la lista que ya se ve.
    }
  }, [recargar]);

  // De la más nueva a la más vieja.
  const ordenadas = useMemo(
    () => [...predicas].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)),
    [predicas],
  );

  return (
    <PredicasContext.Provider value={{ predicas: ordenadas, cargando, error, recargar, actualizar }}>
      {children}
    </PredicasContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- hook vive junto a su Provider a propósito
export function useListaPredicas({ actualizarAlEntrar = false } = {}) {
  const ctx = useContext(PredicasContext);
  if (!ctx) throw new Error("useListaPredicas debe usarse dentro de <PredicasProvider>");
  const { actualizar } = ctx;

  useEffect(() => {
    if (actualizarAlEntrar) actualizar();
  }, [actualizarAlEntrar, actualizar]);

  return ctx;
}
