import { usePredicas } from "../hooks/usePredicas";
import { useFavorites } from "../hooks/useFavorites";
import { useShare } from "../hooks/useShare";
import { useAudioPlayer } from "../context/AudioPlayerContext";
import { urlDescarga } from "../api/predicas";
import { formatearFecha } from "../utils/formatFecha";
import { textoPredica, tituloCompleto } from "../utils/textoPredica";
import { PredicaFilters } from "../components/predicas/PredicaFilters";
import { MessageGrid } from "../components/predicas/MessageGrid";
import { MessageCard } from "../components/predicas/MessageCard";
import { MessageCardSkeleton } from "../components/predicas/MessageCardSkeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { Button } from "../components/ui/Button";
import { Pagination } from "../components/ui/Pagination";
import styles from "./BuscarPage.module.css";

export default function BuscarPage() {
  const {
    cargando,
    error,
    listas,
    filtros,
    setBusqueda,
    setPredicador,
    setAnio,
    setFiltroFecha,
    limpiarFiltros,
    predicasVisibles,
    totalFiltradas,
    pagina,
    setPagina,
    totalPaginas,
    itemsPorPagina,
    recargar,
  } = usePredicas();

  const [favoritos, toggleFavorito] = useFavorites("favoritos");
  const { predicaActual, reproduciendo, escucharOPausar } = useAudioPlayer();
  const compartir = useShare();

  const handleFiltro = (parcial) => {
    if ("busqueda" in parcial) setBusqueda(parcial.busqueda);
    if ("predicador" in parcial) setPredicador(parcial.predicador);
    if ("anio" in parcial) setAnio(parcial.anio);
    if ("filtroFecha" in parcial) setFiltroFecha(parcial.filtroFecha);
  };

  const cambiarPagina = (n) => {
    setPagina(n);
    document.getElementById("resultados-predicas")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <h1 className={styles.title}>Buscar</h1>

      <PredicaFilters
        filtros={filtros}
        onChange={handleFiltro}
        listas={listas}
        onRefresh={recargar}
        refrescando={cargando}
      />

      <div id="resultados-predicas">
        {cargando ? (
          <MessageGrid>
            {Array.from({ length: itemsPorPagina }).map((_, i) => (
              <MessageCardSkeleton key={i} />
            ))}
          </MessageGrid>
        ) : error ? (
          <ErrorState
            title="No se pudo cargar la biblioteca"
            description="Revisá tu conexión e intentá de nuevo."
            onRetry={recargar}
          />
        ) : predicasVisibles.length === 0 ? (
          <EmptyState
            title="No encontramos mensajes con esos filtros"
            description="Probá con otra búsqueda o limpiá los filtros para ver todo el catálogo."
            action={
              <Button variant="primary" onClick={limpiarFiltros}>
                Limpiar filtros
              </Button>
            }
          />
        ) : (
          <>
            <div className={styles.resultsHead}>
              <span className={styles.resultsCount}>
                {totalFiltradas} mensaje{totalFiltradas !== 1 ? "s" : ""}
              </span>
            </div>

            <MessageGrid>
              {predicasVisibles.map((predica, i) => (
                <MessageCard
                  key={predica.id}
                  style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
                  title={textoPredica(predica).titulo}
                  predicador={predica.predicador}
                  dateLabel={formatearFecha(predica.fecha)}
                  tipo={predica.esTaller ? "taller" : "predica"}
                  isPlaying={reproduciendo && predicaActual?.id === predica.id}
                  isFavorite={favoritos.includes(predica.id)}
                  onToggleFavorite={() => toggleFavorito(predica.id)}
                  onShare={() => 
                    compartir({
                      titulo: tituloCompleto(predica),
                      predicador: predica.predicador,
                      url: predica.url_audio,
                    })
                  }
                  downloadHref={urlDescarga(predica.url_audio, tituloCompleto(predica))}
                  onPlay={() => escucharOPausar(predica)}
                />
              ))}
            </MessageGrid>

            <Pagination
              page={pagina}
              totalPages={totalPaginas}
              onChange={cambiarPagina}
              totalItems={totalFiltradas}
              itemsPerPage={itemsPorPagina}
            />
          </>
        )}
      </div>
    </>
  );
}
