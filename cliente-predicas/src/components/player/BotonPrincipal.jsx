import { Pause, Play, RotateCw } from "lucide-react";
import styles from "./BotonPrincipal.module.css";

// Reproducir, pausar o reintentar. Nunca se deshabilita ni se reemplaza
// mientras carga: en iPhone el audio puede necesitar un segundo toque para
// arrancar, y ese toque tiene que poder darse acá. La carga se muestra como un
// anillo alrededor.
export function BotonPrincipal({
  tamano = "chico",
  cargando = false,
  error = false,
  reproduciendo = false,
  onClick,
}) {
  const Icono = error ? RotateCw : reproduciendo ? Pause : Play;
  const etiqueta = error ? "Reintentar" : reproduciendo ? "Pausar" : "Reproducir";

  return (
    <button
      type="button"
      className={[styles.boton, styles[tamano], cargando && styles.cargando].filter(Boolean).join(" ")}
      onClick={onClick}
      aria-label={etiqueta}
      aria-busy={cargando}
    >
      <Icono aria-hidden="true" fill={error ? "none" : "currentColor"} />
    </button>
  );
}
