import { Pause, Play, RotateCw, Volume2 } from "lucide-react";
import styles from "./IconoEscucha.module.css";

const ICONOS = {
  reproducir: { Icono: Play, relleno: "currentColor" },
  pausar: { Icono: Pause, relleno: "currentColor" },
  sonando: { Icono: Volume2, relleno: "none" },
  reintentar: { Icono: RotateCw, relleno: "none" },
};

// Los íconos posibles van uno encima del otro y se funden al cambiar.
export function IconoEscucha({ estado, opciones, size = 24 }) {
  return (
    <span className={styles.pila} aria-hidden="true">
      {opciones.map((opcion) => {
        const { Icono, relleno } = ICONOS[opcion];
        return <Icono key={opcion} size={size} fill={relleno} data-visible={opcion === estado || undefined} />;
      })}
    </span>
  );
}
