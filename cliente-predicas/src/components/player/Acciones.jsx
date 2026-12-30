import { useState } from "react";
import { Download, Heart, Share2 } from "lucide-react";
import styles from "./Acciones.module.css";

export function Acciones({ guardada, guardar, enviar, enlaceBajar, className = "" }) {
  // El corazón late solo cuando se guarda, no al abrir una ya guardada.
  const [late, setLate] = useState(false);
  const alGuardar = () => {
    setLate(!guardada);
    guardar();
  };

  return (
    <div className={[styles.acciones, className].join(" ")}>
      <button type="button" className={styles.accion} onClick={alGuardar} aria-pressed={guardada}>
        <Heart size={22} fill={guardada ? "currentColor" : "none"} className={late ? styles.late : undefined} aria-hidden="true" />
        {guardada ? "Guardada" : "Guardar"}
      </button>
      <button type="button" className={styles.accion} onClick={enviar}>
        <Share2 size={22} aria-hidden="true" />
        Enviar
      </button>
      <a className={styles.accion} href={enlaceBajar} download>
        <Download size={22} aria-hidden="true" />
        Bajar
      </a>
    </div>
  );
}
