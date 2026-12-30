import { useEscucha } from "../../hooks/useEscucha";
import { textoPredica } from "../../utils/textoPredica";
import { IconoEscucha } from "../ui/IconoEscucha";
import { Skeleton } from "../ui/Skeleton";
import { ArcoPredicador } from "./ArcoPredicador";
import styles from "./FilaPredica.module.css";

// Una prédica en una lista: toda la fila es el botón de escuchar.
// `sinCirculo` es para cuando al lado va otro botón.
export function FilaPredica({ predica, sinCirculo = false }) {
  const { sonando, estado, opciones, tocar } = useEscucha(predica);
  const { titulo, fecha } = textoPredica(predica);

  return (
    <button type="button" className={styles.fila} onClick={tocar}>
      <span className={styles.arco}>
        <ArcoPredicador predicador={predica.predicador} />
      </span>
      <span className={styles.textos}>
        <span className={styles.principal}>{titulo}</span>
        <span className={styles.detalle}>
          {[fecha, predica.predicador].filter(Boolean).join(", ")}
          {sonando && <span className="sr-only">. Está sonando</span>}
        </span>
      </span>
      {!sinCirculo && (
        <span className={styles.circulo}>
          <IconoEscucha estado={estado} opciones={opciones} size={18} />
        </span>
      )}
    </button>
  );
}

export function FilasCargando({ cuantas }) {
  return Array.from({ length: cuantas }, (_, i) => (
    <li key={i} className={styles.fila}>
      <Skeleton width="46px" height="54px" radius="23px 23px 9px 9px" />
      <span className={styles.textos}>
        <Skeleton width="60%" height="1.2rem" />
      </span>
    </li>
  ));
}
