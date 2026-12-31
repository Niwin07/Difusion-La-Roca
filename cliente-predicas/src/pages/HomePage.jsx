import { Link } from "wouter";
import { useListaPredicas } from "../context/PredicasContext";
import { useCompartida } from "../hooks/useCompartida";
import { Destacada, DestacadaCargando } from "../components/inicio/Destacada";
import { Predicadores } from "../components/inicio/Predicadores";
import { Anteriores } from "../components/inicio/Anteriores";
import { AvisoInstalar } from "../components/inicio/AvisoInstalar";
import { AvisoNotificaciones } from "../components/inicio/AvisoNotificaciones";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import grande from "../components/ui/BotonGrande.module.css";
import styles from "./HomePage.module.css";

const SIN_CONEXION = "Revisá tu conexión e intentá de nuevo.";

function LaUltima({ predica, cargando, error, recargar }) {
  if (predica) return <Destacada predica={predica} rotulo="La última prédica" />;
  if (cargando) return <DestacadaCargando rotulo="La última prédica" />;
  if (error) {
    return <ErrorState title="No se pudieron cargar las prédicas" description={SIN_CONEXION} onRetry={recargar} />;
  }
  return <EmptyState title="Todavía no hay prédicas" description="Cuando subamos la primera, la vas a ver acá." />;
}

function Compartida({ predica, error, recargar }) {
  const rotulo = predica?.esTaller ? "Te compartieron este taller" : "Te compartieron esta prédica";
  if (predica) return <Destacada predica={predica} rotulo={rotulo} />;
  if (error) {
    return (
      <ErrorState title="No se pudo cargar la prédica que te enviaron" description={SIN_CONEXION} onRetry={recargar} />
    );
  }
  return <DestacadaCargando rotulo={rotulo} />;
}

export default function HomePage() {
  const lista = useListaPredicas({ actualizarAlEntrar: true });
  const { predicas, cargando } = lista;
  const compartida = useCompartida();

  // Con una compartida arriba, la más nueva pasa a la lista de abajo.
  const abajo = compartida ? predicas.filter((predica) => predica !== compartida.predica) : predicas.slice(1);
  const sinLista = predicas.length === 0;

  return (
    <div className={styles.inicio}>
      <div className={styles.primera}>
        {compartida ? <Compartida {...compartida} /> : <LaUltima {...lista} predica={predicas[0]} />}
      </div>

      <div className={styles.resto}>
        <Predicadores />

        {(abajo.length > 0 || (sinLista && cargando)) && (
          <Anteriores
            titulo={compartida ? "Las más nuevas" : "Prédicas anteriores"}
            predicas={abajo}
            cargando={sinLista && cargando}
          />
        )}

        <div className={styles.pie}>
          <Link href="/buscar" className={grande.contorno}>
            Ver todas
          </Link>
          <AvisoNotificaciones />
          <AvisoInstalar />
        </div>
      </div>
    </div>
  );
}
