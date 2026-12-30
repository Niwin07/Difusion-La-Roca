import { Volume2, X } from "lucide-react";
import { textoPredica } from "../../utils/textoPredica";
import { Acciones } from "./Acciones";
import { Avance } from "./Avance";
import { BotonPrincipal } from "./BotonPrincipal";
import styles from "./Barra.module.css";

export function BarraEscritorio({ volumen, onVolumen, onCerrar, ...reproductor }) {
  const { datos, error, alternar, saltar } = reproductor;

  return (
    <div className={styles.escritorio} role="region" aria-label="Reproductor">
      <div className={styles.identidad}>
        <span className={styles.titulo}>{error ? "No se pudo cargar el audio" : textoPredica(datos).titulo}</span>
        <span className={styles.detalle}>{datos.predicador}</span>
      </div>

      <div className={styles.controles}>
        <button type="button" className={styles.salto} onClick={() => saltar(-15)}>
          Atrás 15 s
        </button>
        <BotonPrincipal {...reproductor} tamano="mediano" onClick={alternar} />
        <button type="button" className={styles.salto} onClick={() => saltar(15)}>
          Avanzar 15 s
        </button>
      </div>

      <div className={styles.progreso}>
        <Avance {...reproductor} />
      </div>

      <Acciones {...reproductor} className={styles.acciones} />

      <div className={styles.volumen}>
        <Volume2 size={22} aria-hidden="true" />
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volumen}
          onChange={(e) => onVolumen(parseFloat(e.target.value))}
          aria-label="Volumen"
        />
      </div>

      <button type="button" className={styles.cerrar} onClick={onCerrar} aria-label="Cerrar">
        <X size={22} aria-hidden="true" />
      </button>
    </div>
  );
}
