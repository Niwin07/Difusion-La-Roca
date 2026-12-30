import { datosPredicador } from "../../predicadores";
import styles from "./ArcoPredicador.module.css";

// Iniciales sobre el color de cada predicador. Es decorativo: el nombre
// siempre está escrito al lado o debajo.
export function ArcoPredicador({ predicador, tamano = "chico" }) {
  const { iniciales, color } = datosPredicador(predicador);
  return (
    <span className={[styles.arco, styles[tamano]].join(" ")} style={{ background: color }} aria-hidden="true">
      {iniciales}
    </span>
  );
}
