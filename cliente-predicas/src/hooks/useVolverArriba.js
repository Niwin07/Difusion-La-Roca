import { useEffect } from "react";
import { esPasoDelReproductor } from "./usePantallaReproductor";

// Al ir a otra sección, o tocar de nuevo la actual, se arranca desde arriba. Al
// ir atrás el navegador devuelve a donde se estaba, y abrir el reproductor no
// mueve la página.
export function useVolverArriba() {
  useEffect(() => {
    const alAvanzar = () => {
      if (!esPasoDelReproductor()) window.scrollTo(0, 0);
    };
    window.addEventListener("pushState", alAvanzar);
    return () => window.removeEventListener("pushState", alAvanzar);
  }, []);
}
