import { X } from "lucide-react";
import styles from "./Barra.module.css";

// Barra de abajo en celular, y también la de "Seguí donde dejaste" en
// escritorio. La X y reproducir van en puntas opuestas, para no tocar una por
// la otra.
export function BarraChica({ titulo, detalle, onAbrir, onCerrar, boton, inert }) {
  return (
    <div className={styles.chica} role="region" aria-label="Reproductor" inert={inert}>
      <button type="button" className={styles.cerrar} onClick={onCerrar} aria-label="Cerrar">
        <X size={22} aria-hidden="true" />
      </button>
      <button type="button" className={styles.textos} onClick={onAbrir}>
        <span className={styles.titulo}>{titulo}</span>
        <span className={styles.detalle}>{detalle}</span>
      </button>
      {boton}
    </div>
  );
}
