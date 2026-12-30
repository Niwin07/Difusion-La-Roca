import { useEscucha } from "../../hooks/useEscucha";
import { textoPredica } from "../../utils/textoPredica";
import { IconoEscucha } from "../ui/IconoEscucha";
import styles from "./FilaSesion.module.css";

export function FilaSesion({ sesion }) {
  const { sonando, estado, opciones, tocar } = useEscucha(sesion);

  return (
    <button type="button" className={styles.fila} onClick={tocar}>
      <span className={styles.textos}>
        <span className={sesion.esTaller ? styles.taller : styles.predica}>
          {sesion.esTaller ? "Taller" : "Prédica"}
          <span className="sr-only">. </span>
        </span>
        <span className={styles.titulo}>{textoPredica(sesion).titulo}</span>
        <span className={styles.quien}>
          {sesion.predicador}
          {sonando && <span className="sr-only">. Está sonando</span>}
        </span>
      </span>
      <span className={styles.circulo}>
        <IconoEscucha estado={estado} opciones={opciones} size={20} />
      </span>
    </button>
  );
}
