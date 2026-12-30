import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ApiError } from "../api/client";
import { getCongreso } from "../api/congreso";
import { sesionesDesdeApi } from "../utils/congreso";

const CongresoContext = createContext(null);

// Las sesiones del congreso, compartidas por Congreso, Guardadas y los enlaces
// enviados. Se piden recién cuando una pantalla las necesita: cada pedido hace
// que el servidor consulte Drive.
export function CongresoProvider({ children }) {
  const [sesiones, setSesiones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const hayLista = useRef(false);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setSesiones(sesionesDesdeApi(await getCongreso()));
      hayLista.current = true;
    } catch (err) {
      // ApiError trae un mensaje del servidor ya pensado para mostrar.
      setError(err instanceof ApiError ? err.message : "Revisá tu conexión e intentá de nuevo.");
    } finally {
      setCargando(false);
    }
  }, []);

  // Si ya hay lista se actualiza por detrás, y si falla queda la que estaba.
  const actualizar = useCallback(async () => {
    if (!hayLista.current) {
      await recargar();
      return;
    }
    try {
      setSesiones(sesionesDesdeApi(await getCongreso()));
    } catch {
      // Sin conexión — sigue sirviendo la lista que ya se ve.
    }
  }, [recargar]);

  return (
    <CongresoContext.Provider value={{ sesiones, cargando, error, recargar, actualizar }}>
      {children}
    </CongresoContext.Provider>
  );
}

// `pedir`: si esta pantalla necesita las sesiones ahora.
// eslint-disable-next-line react-refresh/only-export-components -- hook vive junto a su Provider a propósito
export function useCongreso({ pedir = true } = {}) {
  const ctx = useContext(CongresoContext);
  if (!ctx) throw new Error("useCongreso debe usarse dentro de <CongresoProvider>");
  const { actualizar } = ctx;

  useEffect(() => {
    if (pedir) actualizar();
  }, [pedir, actualizar]);

  return ctx;
}
