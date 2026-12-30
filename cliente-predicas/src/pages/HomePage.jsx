import { Link } from "wouter";
import { useListaPredicas } from "../context/PredicasContext";
import { Destacada, DestacadaCargando } from "../components/inicio/Destacada";
import { Predicadores } from "../components/inicio/Predicadores";
import { Anteriores } from "../components/inicio/Anteriores";
import { AvisoNotificaciones } from "../components/inicio/AvisoNotificaciones";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import styles from "./HomePage.module.css";

export default function HomePage() {
  const { predicas, cargando, error, recargar } = useListaPredicas({ actualizarAlEntrar: true });
  const [ultima, ...anteriores] = predicas;
  const sinLista = !ultima;

  return (
    <div className={styles.inicio}>
      <div className={styles.primera}>
        {ultima ? (
          <Destacada predica={ultima} />
        ) : cargando ? (
          <DestacadaCargando />
        ) : error ? (
          <ErrorState
            title="No se pudieron cargar las prédicas"
            description="Revisá tu conexión e intentá de nuevo."
            onRetry={recargar}
          />
        ) : (
          <EmptyState title="Todavía no hay prédicas" description="Cuando subamos la primera, la vas a ver acá." />
        )}
      </div>

      <div className={styles.resto}>
        <Predicadores />

        {(anteriores.length > 0 || (sinLista && cargando)) && (
          <Anteriores predicas={anteriores} cargando={sinLista && cargando} />
        )}

        <div className={styles.pie}>
          <Link href="/buscar" className={styles.verTodas}>
            Ver todas
          </Link>
          <AvisoNotificaciones />
        </div>
      </div>
    </div>
  );
}
