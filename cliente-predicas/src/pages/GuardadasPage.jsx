import { useState } from "react";
import { Link } from "wouter";
import { useCongreso } from "../context/CongresoContext";
import { useListaPredicas } from "../context/PredicasContext";
import { useFavorites } from "../hooks/useFavorites";
import { textoPredica } from "../utils/textoPredica";
import { FilaPredica, FilasCargando } from "../components/predicas/FilaPredica";
import { ListaFilas } from "../components/predicas/ListaFilas";
import { Button } from "../components/ui/Button";
import { ErrorState } from "../components/ui/ErrorState";
import grande from "../components/ui/BotonGrande.module.css";
import seccion from "../components/ui/TituloSeccion.module.css";
import styles from "./GuardadasPage.module.css";

// Una de las dos listas (prédicas o congreso) con lo que se guardó de ella. Lo
// que se quita sigue a la vista hasta salir de la pantalla, para poder deshacer.
function useGuardadas(clave, lista, { cargando, error, recargar }) {
  const [ids, toggle, reponer] = useFavorites(clave);
  const [quitadas, setQuitadas] = useState({});

  const usada = ids.length > 0;
  const sinLista = lista.length === 0;
  const filas = lista
    .filter(({ id }) => ids.includes(id) || id in quitadas)
    .map((predica) => {
      const quitada = !ids.includes(predica.id);
      return {
        predica,
        quitada,
        alternar: () => {
          if (quitada) {
            reponer(predica.id, quitadas[predica.id]);
          } else {
            setQuitadas((previas) => ({ ...previas, [predica.id]: ids.indexOf(predica.id) }));
            toggle(predica.id);
          }
        },
      };
    });

  return {
    usada,
    filas,
    cargando: usada && sinLista && cargando,
    error: usada && sinLista && !cargando && Boolean(error),
    perdidas: cargando || error ? 0 : ids.filter((id) => !lista.some((predica) => predica.id === id)).length,
    recargar,
  };
}

function Fila({ predica, quitada, alternar }) {
  const { titulo } = textoPredica(predica);
  return (
    <li className={styles.fila}>
      <div className={styles.predica} role={quitada ? "status" : undefined}>
        {quitada ? <p className={styles.quitada}>Quitaste {titulo}</p> : <FilaPredica predica={predica} sinCirculo />}
      </div>
      <button
        type="button"
        className={styles.quitar}
        onClick={alternar}
        aria-label={quitada ? undefined : `Quitar ${titulo}`}
      >
        {quitada ? "Deshacer" : "Quitar"}
      </button>
    </li>
  );
}

function SinNada({ children }) {
  return (
    <div className={styles.vacio}>
      <p>{children}</p>
      <Link href="/" className={grande.lleno}>
        Ver prédicas
      </Link>
    </div>
  );
}

const textoPerdidas = (cuantas) =>
  cuantas === 1
    ? "Una de las que guardaste ya no está disponible."
    : `${cuantas} de las que guardaste ya no están disponibles.`;

export default function GuardadasPage() {
  // Cada lista se pide solo si hay algo guardado de ella.
  const [idsPredicas] = useFavorites("favoritos");
  const [idsCongreso] = useFavorites("favoritosCongreso");
  const listaPredicas = useListaPredicas({ actualizarAlEntrar: idsPredicas.length > 0 });
  const listaCongreso = useCongreso({ pedir: idsCongreso.length > 0 });
  const predicas = useGuardadas("favoritos", listaPredicas.predicas, listaPredicas);
  const congreso = useGuardadas("favoritosCongreso", listaCongreso.sesiones, listaCongreso);

  const partes = [predicas, congreso];
  const usadas = partes.filter(({ usada }) => usada);
  const caidas = partes.filter(({ error }) => error);
  const filas = partes.flatMap((parte) => parte.filas);
  const perdidas = predicas.perdidas + congreso.perdidas;
  const cargando = partes.some((parte) => parte.cargando);
  const reintentar = () => caidas.forEach(({ recargar }) => recargar());

  return (
    <>
      <h1 className={seccion.titulo}>Guardadas</h1>

      {usadas.length === 0 && filas.length === 0 ? (
        <SinNada>
          Todavía no guardaste ninguna. Mientras escuchás, tocá “Guardar” y la vas a encontrar acá.
        </SinNada>
      ) : caidas.length > 0 && caidas.length === usadas.length ? (
        <div className={styles.error}>
          <ErrorState
            title="No se pudieron cargar tus guardadas"
            description="Siguen guardadas en este dispositivo. Revisá tu conexión e intentá de nuevo."
            onRetry={reintentar}
          />
        </div>
      ) : (
        <>
          <p className={styles.bajada}>Las prédicas que marcaste para volver a escuchar.</p>

          {caidas.length > 0 && (
            <div className={styles.aviso} role="alert">
              <p>
                {predicas.error
                  ? "Ahora no pudimos traer las prédicas que guardaste. Las del congreso están acá."
                  : "Ahora no pudimos traer las del congreso que guardaste. Las demás están acá."}
              </p>
              <Button variant="secondary" onClick={reintentar}>
                Reintentar
              </Button>
            </div>
          )}

          {filas.length > 0 && (
            <ListaFilas seccion="guardadas" columnas>
              {filas.map((fila) => (
                <Fila key={`${fila.predica.origen ?? "predicas"}-${fila.predica.id}`} {...fila} />
              ))}
            </ListaFilas>
          )}
          {cargando && (
            <ul role="status" aria-label="Cargando">
              <FilasCargando cuantas={3} />
            </ul>
          )}

          {perdidas > 0 &&
            (filas.length === 0 && !cargando && caidas.length === 0 ? (
              <SinNada>{textoPerdidas(perdidas)}</SinNada>
            ) : (
              <p className={styles.perdidas}>{textoPerdidas(perdidas)}</p>
            ))}
        </>
      )}
    </>
  );
}
