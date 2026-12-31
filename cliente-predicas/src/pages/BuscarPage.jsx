import { Search } from "lucide-react";
import { useListaPredicas } from "../context/PredicasContext";
import { useFiltrosBuscar } from "../hooks/useFiltrosBuscar";
import { PREDICADORES_DESTACADOS, deQuien } from "../predicadores";
import { OTROS, TODOS, buscarDestacado, filtrarPredicas } from "../utils/buscar";
import { FilaPredica, FilasCargando } from "../components/predicas/FilaPredica";
import { ListaFilas } from "../components/predicas/ListaFilas";
import { ErrorState } from "../components/ui/ErrorState";
import grande from "../components/ui/BotonGrande.module.css";
import seccion from "../components/ui/TituloSeccion.module.css";
import styles from "./BuscarPage.module.css";

const BOTONES = [
  { valor: TODOS, texto: TODOS },
  ...PREDICADORES_DESTACADOS.map(({ oficial, nombre }) => ({ valor: oficial, texto: nombre })),
  { valor: OTROS, texto: OTROS },
];

function tituloLista(predicador) {
  if (predicador === TODOS) return "Las más nuevas";
  if (predicador === OTROS) return "Otras prédicas";
  return `Prédicas ${deQuien(buscarDestacado(predicador).nombre)}`;
}

export default function BuscarPage() {
  const { predicas, cargando, error, recargar } = useListaPredicas({ actualizarAlEntrar: true });
  const { texto, setTexto, predicador, setPredicador, cuantas, verMas } = useFiltrosBuscar();

  const halladas = filtrarPredicas(predicas, { texto, predicador });
  const visibles = halladas.slice(0, cuantas);
  const sinLista = predicas.length === 0;

  // Enter guarda el teclado del teléfono: la lista ya está filtrada.
  const alEnviar = (e) => {
    e.preventDefault();
    document.activeElement?.blur();
  };

  return (
    <>
      <h1 className={seccion.titulo}>Buscar</h1>

      <form role="search" className={styles.buscador} onSubmit={alEnviar}>
        <label htmlFor="texto-buscar" className="sr-only">
          Buscar por nombre o fecha
        </label>
        <Search size={24} strokeWidth={2.4} aria-hidden="true" />
        <input
          id="texto-buscar"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Nombre o fecha"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
      </form>

      <div role="group" aria-label="Elegir predicador" className={styles.predicadores}>
        {BOTONES.map(({ valor, texto: etiqueta }) => (
          <button
            key={valor}
            type="button"
            className={styles.predicador}
            aria-pressed={valor === predicador}
            onClick={() => setPredicador(valor)}
          >
            {etiqueta}
          </button>
        ))}
      </div>

      {sinLista && error ? (
        <ErrorState
          title="No se pudieron cargar las prédicas"
          description="Revisá tu conexión e intentá de nuevo."
          onRetry={recargar}
        />
      ) : (
        <section aria-labelledby="titulo-resultados">
          <h2 id="titulo-resultados" className={styles.titulo}>
            {tituloLista(predicador)}
          </h2>
          <p role="status" className="sr-only">
            {sinLista && cargando ? "Cargando" : `${halladas.length} ${halladas.length === 1 ? "prédica" : "prédicas"}`}
          </p>

          {sinLista && cargando ? (
            <ul>
              <FilasCargando cuantas={6} />
            </ul>
          ) : halladas.length === 0 ? (
            <p className={styles.vacio}>No encontramos ninguna. Probá con otro nombre o con un mes.</p>
          ) : (
            <ListaFilas seccion="buscar" columnas>
              {visibles.map((predica) => (
                <li key={predica.id}>
                  <FilaPredica predica={predica} />
                </li>
              ))}
            </ListaFilas>
          )}

          {halladas.length > visibles.length && (
            <button type="button" className={[grande.contorno, styles.verMas].join(" ")} onClick={verMas}>
              Ver más
            </button>
          )}
        </section>
      )}
    </>
  );
}
