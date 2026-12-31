import { X } from "lucide-react";
import { Link } from "wouter";
import { cerrarAviso, useInstalacion } from "../../hooks/useInstalacion";
import { leerDispositivo } from "../../utils/dispositivo";
import styles from "./AvisoInstalar.module.css";

// En iPhone y iPad los avisos de prédicas nuevas necesitan la app instalada: sin
// eso, esto ocupa el lugar de "Sí, avisame". Para los demás alcanza con el botón
// del encabezado.
export function AvisoInstalar() {
  const { abiertaComoApp, recienInstalada, cerrado } = useInstalacion();
  const { tipo } = leerDispositivo();

  const sinAvisos = (tipo === "iphone" || tipo === "ipad") && !("Notification" in window);
  if (!sinAvisos || abiertaComoApp || recienInstalada || cerrado) return null;

  return (
    <div className={styles.aviso}>
      <Link href="/instalar" className={styles.enlace}>
        Instalá la app para recibir avisos
      </Link>
      <button type="button" className={styles.cerrar} onClick={cerrarAviso} aria-label="Cerrar este aviso">
        <X size={24} aria-hidden="true" />
      </button>
    </div>
  );
}
