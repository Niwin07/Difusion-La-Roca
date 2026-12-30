import { useEffect, useState } from "react";
import { llegoPorAtras } from "../utils/navegacion";

const vistas = new Set();
const DURA_MS = 400;

// true durante la entrada de algo que se anima una sola vez desde que se abrió
// la app, y nunca al volver atrás. Después pasa a false, así lo que se sume más
// tarde ("Ver más", otro filtro) aparece quieto.
export function usePrimeraVez(nombre) {
  const [primera, setPrimera] = useState(() => !vistas.has(nombre) && !llegoPorAtras());

  useEffect(() => {
    vistas.add(nombre);
    const fin = setTimeout(() => setPrimera(false), DURA_MS);
    return () => clearTimeout(fin);
  }, [nombre]);

  return primera;
}
