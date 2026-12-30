import { useSearchParams } from "wouter";
import { useCongreso } from "../context/CongresoContext";
import { useEsEscritorio } from "../hooks/useEsEscritorio";
import { usePrimeraVez } from "../hooks/usePrimeraVez";
import { DIAS_CONGRESO } from "../utils/congreso";
import { Escena } from "../components/congreso/Escena";
import { FilaSesion } from "../components/congreso/FilaSesion";
import { FilasCargando } from "../components/predicas/FilaPredica";
import { ListaFilas } from "../components/predicas/ListaFilas";
import { ErrorState } from "../components/ui/ErrorState";
import styles from "./CongresoPage.module.css";

function Titulo() {
  return (
    <div className={styles.nombre}>
      <p>Congreso 2026</p>
      <h1>
        Saliendo <br />
        de la Tumba
      </h1>
    </div>
  );
}

function Sesiones({ dia }) {
  const { sesiones, cargando } = useCongreso({ pedir: false });
  if (cargando && sesiones.length === 0) {
    return (
      <ul role="status" aria-label="Cargando">
        <FilasCargando cuantas={3} />
      </ul>
    );
  }
  const delDia = sesiones.filter((sesion) => sesion.dia === dia);
  if (delDia.length === 0) return <p className={styles.vacio}>Todavía no hay nada cargado para este día.</p>;
  return (
    <ListaFilas seccion="congreso">
      {delDia.map((sesion) => (
        <li key={sesion.id}>
          <FilaSesion sesion={sesion} />
        </li>
      ))}
    </ListaFilas>
  );
}

// Celular: un día por vez, elegido con los botones. Va en la dirección
// (/congreso?dia=viernes) para que Atrás y recargar lo conserven.
function CongresoCelular({ aviso }) {
  const [parametros, setParametros] = useSearchParams();
  const pedido = parametros.get("dia");
  const dia = DIAS_CONGRESO.some(({ clave }) => clave === pedido) ? pedido : DIAS_CONGRESO[0].clave;

  return (
    <>
      <div className={styles.portada}>
        <Escena dia={dia} />
        <Titulo />
      </div>
      <div className={styles.contenido}>
        <div role="group" aria-label="Elegir día" className={styles.dias}>
          {DIAS_CONGRESO.map(({ clave, nombre }) => (
            <button
              key={clave}
              type="button"
              className={styles.dia}
              aria-pressed={clave === dia}
              onClick={() => clave !== dia && setParametros({ dia: clave }, { replace: true })}
            >
              {nombre}
            </button>
          ))}
        </div>
        {aviso ?? <Sesiones dia={dia} />}
      </div>
    </>
  );
}

// Escritorio: los tres días juntos. Las escenas se animan una sola vez, al
// entrar por primera vez.
function CongresoEscritorio({ aviso }) {
  const primera = usePrimeraVez("escenas");
  return (
    <div className={styles.escritorio}>
      <div className={styles.portada}>
        {DIAS_CONGRESO.map(({ clave }) => (
          <div key={clave} className={styles.columna}>
            <Escena dia={clave} columna desdeCerrada={primera} />
          </div>
        ))}
        <Titulo />
      </div>
      {aviso ?? (
        <div className={styles.columnas}>
          {DIAS_CONGRESO.map(({ clave, nombre }) => (
            <section key={clave} aria-labelledby={`dia-${clave}`}>
              <h2 id={`dia-${clave}`} className={styles.tituloDia}>
                {nombre}
              </h2>
              <Sesiones dia={clave} />
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CongresoPage() {
  const { sesiones, error, recargar } = useCongreso();
  const Vista = useEsEscritorio() ? CongresoEscritorio : CongresoCelular;
  const aviso = error && sesiones.length === 0 && (
    <ErrorState title="No se pudo cargar el congreso" description={error} onRetry={recargar} />
  );
  return <Vista aviso={aviso || undefined} />;
}
