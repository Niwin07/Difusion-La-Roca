import { useEffect, useLayoutEffect, useRef } from "react";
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
//
// Sigue dibujada un momento después de cerrarse, mientras baja. En ese rato ya
// no existe para el dedo ni para el foco (inert): un toque va directo a lo que
// quedó atrás.
export function PantallaReproductor({ abierta, onVolver, ...reproductor }) {
  const { datos, error, reproduciendo, alternar, saltar } = reproductor;
  const { titulo, fecha } = textoPredica(datos, { larga: true });
  const pantallaRef = useRef(null);
  const volverRef = useRef(null);

  // Primero se dibuja abajo y después se marca abierta, para que suba. Si se
  // cierra o se reabre a mitad de camino, sigue desde donde está.
  useLayoutEffect(() => {
    pantallaRef.current.getBoundingClientRect();
    pantallaRef.current.toggleAttribute("data-abierta", abierta);
  }, [abierta]);

  useEffect(() => {
    if (!abierta) return;
    const pantalla = pantallaRef.current;
    const anterior = document.activeElement;
    volverRef.current?.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      // Al cerrarse, lo de atrás todavía puede estar inerte. Si mientras tanto
      // se tocó otra cosa, el foco queda ahí.
      requestAnimationFrame(() => {
        const actual = document.activeElement;
        if (actual === document.body || pantalla.contains(actual)) anterior?.focus?.({ preventScroll: true });
      });
    };
  }, [abierta]);

  useEffect(() => {
    if (!abierta) return;
    const alPresionar = (e) => e.key === "Escape" && onVolver();
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [abierta, onVolver]);

  return createPortal(
    <div
      ref={pantallaRef}
      className={styles.pantalla}
      data-publico
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-reproductor"
      inert={!abierta}
    >
      <div className={styles.contenido}>
        <button type="button" ref={volverRef} className={styles.volver} onClick={onVolver}>
          <ChevronLeft size={26} strokeWidth={2.6} aria-hidden="true" />
          Volver
        </button>

        <div className={styles.arte} aria-hidden="true">
          <div className={styles.arco}>
            <EagleMark className={styles.aguila} data-flota={reproduciendo || undefined} />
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
