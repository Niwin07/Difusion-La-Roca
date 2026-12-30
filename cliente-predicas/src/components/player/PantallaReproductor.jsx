import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft } from "lucide-react";
import { textoPredica } from "../../utils/textoPredica";
import { EagleMark } from "../icons/EagleMark";
import { Acciones } from "./Acciones";
import { Avance } from "./Avance";
import { BotonPrincipal } from "./BotonPrincipal";
import styles from "./PantallaReproductor.module.css";

// Pantalla completa del celular. Es solo la vista: el <audio> vive en
// AudioPlayer y sigue igual al abrirla y cerrarla.
export function PantallaReproductor({ onVolver, ...reproductor }) {
  const { datos, error, alternar, saltar } = reproductor;
  const { titulo, fecha } = textoPredica(datos, { larga: true });
  const volverRef = useRef(null);

  useEffect(() => {
    const anterior = document.activeElement;
    volverRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      // Cuando se desmonta, lo de atrás todavía puede estar inerte.
      requestAnimationFrame(() => anterior?.focus?.({ preventScroll: true }));
    };
  }, []);

  useEffect(() => {
    const alPresionar = (e) => e.key === "Escape" && onVolver();
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [onVolver]);

  return createPortal(
    <div className={styles.pantalla} data-publico role="dialog" aria-modal="true" aria-labelledby="titulo-reproductor">
      <div className={styles.contenido}>
        <button type="button" ref={volverRef} className={styles.volver} onClick={onVolver}>
          <ChevronLeft size={26} strokeWidth={2.6} aria-hidden="true" />
          Volver
        </button>

        <div className={styles.arte} aria-hidden="true">
          <div className={styles.arco}>
            <EagleMark className={styles.aguila} />
          </div>
        </div>

        <div className={styles.textos}>
          <h1 id="titulo-reproductor" className={styles.titulo}>
            {titulo}
          </h1>
          {fecha && <p>{fecha}</p>}
          <p>{datos.predicador}</p>
        </div>

        <div className={styles.progreso}>
          <Avance {...reproductor} tono="pantalla" />
        </div>

        {error && <p className={styles.error}>No se pudo cargar el audio. Tocá el botón blanco para reintentar.</p>}

        <div className={styles.controles}>
          <button type="button" className={styles.salto} onClick={() => saltar(-15)}>
            Atrás <span>15 s</span>
          </button>
          <BotonPrincipal {...reproductor} tamano="grande" onClick={alternar} />
          <button type="button" className={styles.salto} onClick={() => saltar(15)}>
            Avanzar <span>15 s</span>
          </button>
        </div>

        <Acciones {...reproductor} className={styles.acciones} />
      </div>
    </div>,
    document.body,
  );
}
