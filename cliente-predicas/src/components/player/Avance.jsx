import styles from "./Avance.module.css";

function reloj(segundos) {
  if (!segundos || Number.isNaN(segundos)) return "0:00";
  const m = Math.floor(segundos / 60);
  const s = Math.floor(segundos % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function falta(actual, duracion) {
  const minutos = Math.ceil((duracion - actual) / 60);
  return minutos === 1 ? "Falta 1 min" : `Faltan ${minutos} min`;
}

export function Avance({ actual, duracion, cargando, error, irA, tono = "barra" }) {
  const listo = Number.isFinite(duracion) && duracion > 0;
  const porcentaje = listo ? (actual * 100) / duracion : 0;

  return (
    <div className={[styles.avance, styles[tono]].join(" ")}>
      <input
        type="range"
        min="0"
        max={listo ? duracion : 0}
        step="any"
        value={actual}
        onChange={(e) => irA(parseFloat(e.target.value))}
        className={styles.control}
        style={{ "--avance": `${porcentaje}%` }}
        aria-label="Avance de la prédica"
        aria-valuetext={listo ? `${reloj(actual)}. ${falta(actual, duracion)}` : undefined}
      />
      <div className={styles.tiempos}>
        <span>{reloj(actual)}</span>
        <span role="status">
          {error ? "No se pudo cargar" : cargando ? "Cargando…" : ""}
        </span>
        {listo && !error && !cargando && <span>{falta(actual, duracion)}</span>}
      </div>
    </div>
  );
}
