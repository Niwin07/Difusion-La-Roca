import { Pause, Play, Volume2 } from "lucide-react";
import { useAudioPlayer } from "../../context/AudioPlayerContext";
import { useEsEscritorio } from "../../hooks/useEsEscritorio";
import { textoPredica } from "../../utils/textoPredica";
import { ArcoPredicador } from "../predicas/ArcoPredicador";
import { Skeleton } from "../ui/Skeleton";
import styles from "./Anteriores.module.css";

const EN_CELULAR = 3;
const EN_ESCRITORIO = 7;

export function Anteriores({ predicas, cargando }) {
  const { predicaActual, reproduciendo, escuchar } = useAudioPlayer();
  const escritorio = useEsEscritorio();
  const cuantas = escritorio ? EN_ESCRITORIO : EN_CELULAR;

  return (
    <section aria-labelledby="titulo-anteriores">
      <h2 id="titulo-anteriores" className={styles.titulo}>
        Prédicas anteriores
      </h2>
      <ul>
        {cargando &&
          Array.from({ length: cuantas }, (_, i) => (
            <li key={i} className={styles.fila}>
              <Skeleton width="46px" height="54px" radius="23px 23px 9px 9px" />
              <span className={styles.textos}>
                <Skeleton width="60%" height="1.2rem" />
              </span>
            </li>
          ))}

        {predicas.slice(0, cuantas).map((predica) => {
          const { titulo, fecha } = textoPredica(predica);
          const sonando = reproduciendo && predicaActual?.id === predica.id;
          const Icono = !sonando ? Play : escritorio ? Pause : Volume2;
          return (
            <li key={predica.id}>
              <button type="button" className={styles.fila} onClick={() => escuchar(predica)}>
                <ArcoPredicador predicador={predica.predicador} />
                <span className={styles.textos}>
                  <span className={styles.principal}>{titulo}</span>
                  <span className={styles.detalle}>
                    {[fecha, predica.predicador].filter(Boolean).join(", ")}
                    {sonando && <span className="sr-only">. Está sonando</span>}
                  </span>
                </span>
                <span className={styles.circulo}>
                  <Icono size={18} fill={Icono === Volume2 ? "none" : "currentColor"} aria-hidden="true" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
