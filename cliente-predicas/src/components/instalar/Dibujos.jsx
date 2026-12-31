import { EagleMark } from "../icons/EagleMark";
import styles from "./Dibujos.module.css";

// Dibujos de lo que hay que tocar. Son decorativos: el paso escrito al lado dice
// lo mismo.
const TRAZOS = {
  compartir: ["M12 15V3", "M8 7l4-4 4 4", "M8 10H6v11h12V10h-2"],
  agregar: ["M4 4h16v16H4z", "M12 8v8", "M8 12h8"],
  puntos: ["M5 12h.01", "M12 12h.01", "M19 12h.01"],
  puntosParados: ["M12 5h.01", "M12 12h.01", "M12 19h.01"],
};

function Trazo({ nombre }) {
  return (
    <svg viewBox="0 0 24 24" className={styles.trazo} data-puntos={nombre.startsWith("puntos") || undefined}>
      {TRAZOS[nombre].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

// Uno o más botones redondos, en el orden en que se tocan.
export function Botones({ iconos }) {
  return (
    <span className={styles.botones} aria-hidden="true">
      {iconos.map((icono, i) => (
        <span key={icono} className={styles.grupo}>
          {i > 0 && <span className={styles.flecha}>→</span>}
          <span className={styles.redondo}>
            <Trazo nombre={icono} />
          </span>
        </span>
      ))}
    </span>
  );
}

// Un renglón de un menú, con su ícono a la derecha como en iPhone.
export function Renglon({ children, icono }) {
  return (
    <span className={styles.renglon} aria-hidden="true">
      {children}
      {icono && <Trazo nombre={icono} />}
    </span>
  );
}

export function Interruptor({ children }) {
  return (
    <span className={styles.renglon} aria-hidden="true">
      {children}
      <span className={styles.interruptor} />
    </span>
  );
}

export function IconoApp() {
  return (
    <span className={styles.app} aria-hidden="true">
      <EagleMark />
    </span>
  );
}
