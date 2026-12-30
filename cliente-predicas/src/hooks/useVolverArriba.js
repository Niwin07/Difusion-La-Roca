import { useEffect, useRef } from "react";
import { useLocation } from "wouter";

// Al entrar a otra sección se arranca desde arriba ("Ver todas" está al final
// del Inicio). Al ir atrás, el navegador devuelve a donde se estaba.
export function useVolverArriba() {
  const [location] = useLocation();
  const anterior = useRef(location);
  const vieneDeAtras = useRef(false);

  useEffect(() => {
    // En captura, para enterarse antes de que el router cambie de pantalla.
    // Cerrar la pantalla completa también es un "atrás", pero sin cambio de
    // sección.
    const alVolver = () => {
      vieneDeAtras.current = window.location.pathname !== anterior.current;
    };
    window.addEventListener("popstate", alVolver, { capture: true });
    return () => window.removeEventListener("popstate", alVolver, { capture: true });
  }, []);

  useEffect(() => {
    if (anterior.current === location) return;
    anterior.current = location;
    if (!vieneDeAtras.current) window.scrollTo(0, 0);
    vieneDeAtras.current = false;
  }, [location]);
}
