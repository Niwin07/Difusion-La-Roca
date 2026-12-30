import { useEsEscritorio } from "../../hooks/useEsEscritorio";
import { FilaPredica, FilasCargando } from "../predicas/FilaPredica";
import { ListaFilas } from "../predicas/ListaFilas";
import styles from "./Anteriores.module.css";

const EN_CELULAR = 3;
const EN_ESCRITORIO = 7;

export function Anteriores({ titulo = "Prédicas anteriores", predicas, cargando }) {
  const cuantas = useEsEscritorio() ? EN_ESCRITORIO : EN_CELULAR;

  return (
    <section aria-labelledby="titulo-anteriores">
      <h2 id="titulo-anteriores" className={styles.titulo}>
        {titulo}
      </h2>
      {cargando ? (
        <ul>
          <FilasCargando cuantas={cuantas} />
        </ul>
      ) : (
        <ListaFilas seccion="inicio">
          {predicas.slice(0, cuantas).map((predica) => (
            <li key={predica.id}>
              <FilaPredica predica={predica} />
            </li>
          ))}
        </ListaFilas>
      )}
    </section>
  );
}
