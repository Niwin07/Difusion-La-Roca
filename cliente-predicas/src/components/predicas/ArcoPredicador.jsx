import { datosPredicador } from "../../predicadores";
import styles from "./ArcoPredicador.module.css";

// Iniciales sobre el color de cada predicador. Es decorativo: el nombre
// siempre está escrito al lado.
export function ArcoPredicador({ predicador }) {
  const { iniciales, color } = datosPredicador(predicador);
  return (
    <span className={styles.arco} style={{ background: color }} aria-hidden="true">
      {iniciales}
    </span>
  );
}
