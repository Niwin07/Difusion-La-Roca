import { Download, Pause, Play, Volume2 } from "lucide-react";
import { urlDescarga } from "../../api/predicas";
import { useAudioPlayer } from "../../context/AudioPlayerContext";
import { useEsEscritorio } from "../../hooks/useEsEscritorio";
import { textoPredica, tituloCompleto } from "../../utils/textoPredica";
import { EagleMark } from "../icons/EagleMark";
import { Skeleton } from "../ui/Skeleton";
import styles from "./Destacada.module.css";

function Marco({ children }) {
  return (
    <section className={styles.destacada} aria-label="La última prédica">
      <div className={styles.arco} aria-hidden="true" />
      <EagleMark className={styles.aguila} />
      <p className={styles.rotulo}>La última prédica</p>
      {children}
    </section>
  );
}

export function DestacadaCargando() {
  return (
    <Marco>
      <div className={styles.textos} role="status">
        <span className="sr-only">Cargando la última prédica</span>
        <Skeleton width="80%" height="2.25rem" />
        <Skeleton width="55%" height="1.25rem" />
      </div>
      <Skeleton height="64px" radius="32px" />
    </Marco>
  );
}

export function Destacada({ predica }) {
  const { predicaActual, reproduciendo, escuchar } = useAudioPlayer();
  const escritorio = useEsEscritorio();
  const sonando = reproduciendo && predicaActual?.id === predica.id;
  const { titulo, fecha } = textoPredica(predica, { larga: true });

  // En celular tocar de nuevo no pausa: abre el reproductor.
  const Icono = !sonando ? Play : escritorio ? Pause : Volume2;
  const accion = !sonando ? "Escuchar" : escritorio ? "Pausar" : "Está sonando";

  return (
    <Marco>
      <div className={styles.textos}>
        <h1 className={styles.titulo}>{titulo}</h1>
        {fecha && <p>{fecha}</p>}
        <p>{predica.predicador}</p>
      </div>

      <div className={styles.botones}>
        <button type="button" className={styles.escuchar} onClick={() => escuchar(predica)}>
          <Icono size={24} fill={Icono === Volume2 ? "none" : "currentColor"} aria-hidden="true" />
          {accion}
        </button>
        <a
          className={styles.bajar}
          href={urlDescarga(predica.url_audio, tituloCompleto(predica))}
          download
        >
          <Download size={22} aria-hidden="true" />
          Bajar
        </a>
      </div>
    </Marco>
  );
}
