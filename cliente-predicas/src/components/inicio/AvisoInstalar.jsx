import { X } from "lucide-react";
import { Link } from "wouter";
import { cerrarAviso, useInstalacion } from "../../hooks/useInstalacion";
import { leerDispositivo } from "../../utils/dispositivo";
import styles from "./AvisoInstalar.module.css";

const DONDE = { android: "celular", iphone: "celular", ipad: "iPad", mac: "computadora", pc: "computadora" };

// Un solo aviso de instalar por vez. En iPhone y iPad sin instalar no hay avisos
// de prédicas nuevas: ahí ocupa el lugar de "Sí, avisame" y dice eso.
export function AvisoInstalar() {
  const { abiertaComoApp, recienInstalada, cerrado } = useInstalacion();
  const { tipo } = leerDispositivo();

  if (abiertaComoApp || recienInstalada || cerrado) return null;

  const sinAvisos = (tipo === "iphone" || tipo === "ipad") && !("Notification" in window);

  return (
    <div className={styles.aviso}>
      <Link href="/instalar" className={styles.enlace}>
        {sinAvisos ? "Instalá la app para recibir avisos" : `Instalá la app en tu ${DONDE[tipo]}`}
      </Link>
      <button type="button" className={styles.cerrar} onClick={cerrarAviso} aria-label="Cerrar este aviso">
        <X size={24} aria-hidden="true" />
      </button>
    </div>
  );
}
