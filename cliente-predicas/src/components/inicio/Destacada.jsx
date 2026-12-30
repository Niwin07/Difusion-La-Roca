import { Download } from "lucide-react";
import { urlDescarga } from "../../api/predicas";
import { useEscucha } from "../../hooks/useEscucha";
import { textoPredica, tituloCompleto } from "../../utils/textoPredica";
import { EagleMark } from "../icons/EagleMark";
import { IconoEscucha } from "../ui/IconoEscucha";
import { Skeleton } from "../ui/Skeleton";
import styles from "./Destacada.module.css";

function Marco({ rotulo, children }) {
  return (
    <section className={styles.destacada} aria-label={rotulo}>
      <div className={styles.arco} aria-hidden="true" />
      <EagleMark className={styles.aguila} />
      <p className={styles.rotulo}>{rotulo}</p>
      {children}
    </section>
  );
}

export function DestacadaCargando({ rotulo }) {
  return (
    <Marco rotulo={rotulo}>
      <div className={styles.textos} role="status">
        <span className="sr-only">Cargando</span>
        <Skeleton className={styles.brillo} width="80%" height="2.25rem" />
        <Skeleton className={styles.brillo} width="55%" height="1.25rem" />
      </div>
      <Skeleton className={styles.brillo} height="64px" radius="32px" />
    </Marco>
  );
}

// La prédica grande de Inicio: la última, o la de un enlace enviado.
export function Destacada({ predica, rotulo }) {
  const { sonando, escritorio, estado, opciones, tocar } = useEscucha(predica);
  const { titulo, fecha } = textoPredica(predica, { larga: true });
  const accion = !sonando ? "Escuchar" : escritorio ? "Pausar" : "Está sonando";

  return (
    <Marco rotulo={rotulo}>
      <div className={styles.textos}>
        <h1 className={styles.titulo}>{titulo}</h1>
        {fecha && <p>{fecha}</p>}
        <p>{predica.predicador}</p>
      </div>

      <div className={styles.botones}>
        <button type="button" className={styles.escuchar} onClick={tocar}>
          <IconoEscucha estado={estado} opciones={opciones} />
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
