import { useEffect, useRef, useState } from "react";
import { useEsEscritorio } from "./useEsEscritorio";

const MARCA = "pantallaReproductor";
export const esPasoDelReproductor = () => Boolean(window.history.state?.[MARCA]);

// Pantalla completa del reproductor atada al historial: abrirla suma un paso,
// así el botón Atrás de Android la cierra en vez de salir de la app. "Volver"
// deshace ese mismo paso, para que no quede un Atrás de más.
export function usePantallaReproductor() {
  const [abierta, setAbierta] = useState(false);
  const cerrando = useRef(false);
  const revisado = useRef(false);
  const escritorio = useEsEscritorio();

  useEffect(() => {
    // Se recargó con la pantalla abierta: el paso sigue en el historial pero
    // ya no hay nada sonando. Se descarta.
    if (!revisado.current && esPasoDelReproductor()) window.history.back();
    revisado.current = true;

    const alNavegar = () => {
      cerrando.current = false;
      setAbierta(esPasoDelReproductor());
    };
    window.addEventListener("popstate", alNavegar);
    return () => window.removeEventListener("popstate", alNavegar);
  }, []);

  // Se llama dentro del toque: Chrome ignora los pasos del historial que se
  // suman sin que la persona haya tocado nada.
  const abrir = () => {
    if (!esPasoDelReproductor()) window.history.pushState({ ...window.history.state, [MARCA]: true }, "");
    setAbierta(true);
  };

  const cerrar = () => {
    if (!esPasoDelReproductor()) {
      setAbierta(false);
    } else if (!cerrando.current) {
      // Dos toques seguidos en "Volver" no pueden retroceder dos veces.
      cerrando.current = true;
      window.history.back();
    }
  };

  // Una tablet que gira y pasa a escritorio ya no tiene pantalla completa.
  useEffect(() => {
    if (escritorio && abierta && esPasoDelReproductor()) window.history.back();
  }, [escritorio, abierta]);

  return { abierta: abierta && !escritorio, abrir, cerrar };
}
