import { pasosPara } from "../../utils/pasosInstalar";
import { Botones, Interruptor, Renglon } from "./Dibujos";
import styles from "./Pasos.module.css";

function Dibujo({ botones, renglon, icono, interruptor }) {
  if (botones) return <Botones iconos={botones} />;
  if (interruptor) return <Interruptor>{interruptor}</Interruptor>;
  return <Renglon icono={icono}>{renglon}</Renglon>;
}

export function Pasos({ tipo, navegador }) {
  return pasosPara(tipo, navegador).map(({ titulo, pasos }) => (
    <div key={titulo} className={styles.lista}>
      <h3 className={styles.titulo}>{titulo}</h3>
      <ol className={styles.pasos}>
        {pasos.map(({ texto, dibujo, ayuda }) => (
          <li key={texto} className={styles.paso}>
            <p>{texto}</p>
            {dibujo && <Dibujo {...dibujo} />}
            {ayuda && <p className={styles.ayuda}>{ayuda}</p>}
          </li>
        ))}
      </ol>
    </div>
  ));
}
