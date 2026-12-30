import { usePrimeraVez } from "../../hooks/usePrimeraVez";
import styles from "./ListaFilas.module.css";

// Lista de filas. Con `columnas`, en escritorio van de a dos. La primera vez que
// se ve cada `seccion`, las primeras seis entran escalonadas.
export function ListaFilas({ seccion, columnas = false, children }) {
  const entrando = usePrimeraVez(`filas-${seccion}`);
  return (
    <ul className={[columnas && styles.columnas, entrando && styles.entrando].filter(Boolean).join(" ")}>{children}</ul>
  );
}
