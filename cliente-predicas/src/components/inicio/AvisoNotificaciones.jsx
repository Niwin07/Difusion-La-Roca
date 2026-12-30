import { usePushPermission } from "../../hooks/usePushPermission";
import { useEsEscritorio } from "../../hooks/useEsEscritorio";
import styles from "./AvisoNotificaciones.module.css";

// Solo para quien todavía no eligió: si ya aceptó o dijo que no, no insiste.
export function AvisoNotificaciones() {
  const { permiso, activando, activar } = usePushPermission();
  const escritorio = useEsEscritorio();

  if (!("Notification" in window) || permiso !== "default") return null;

  return (
    <div className={styles.aviso}>
      <p className={styles.pregunta}>¿Te avisamos cuando haya una prédica nueva?</p>
      <button type="button" className={styles.boton} onClick={activar} disabled={activando}>
        {activando ? "Un momento…" : escritorio ? "Avisame de las nuevas" : "Sí, avisame"}
      </button>
    </div>
  );
}
