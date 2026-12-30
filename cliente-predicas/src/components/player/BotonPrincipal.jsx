import { IconoEscucha } from "../ui/IconoEscucha";
import styles from "./BotonPrincipal.module.css";

const OPCIONES = ["reproducir", "pausar", "reintentar"];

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
  const estado = error ? "reintentar" : reproduciendo ? "pausar" : "reproducir";
  const etiqueta = error ? "Reintentar" : reproduciendo ? "Pausar" : "Reproducir";

  return (
    <button
      type="button"
      className={[styles.boton, styles[tamano], cargando && styles.cargando].filter(Boolean).join(" ")}
      onClick={onClick}
      aria-label={etiqueta}
      aria-busy={cargando}
    >
      <IconoEscucha estado={estado} opciones={OPCIONES} />
    </button>
  );
}
