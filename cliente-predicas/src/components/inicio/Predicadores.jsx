import { Link } from "wouter";
import { PREDICADORES_OFICIALES, datosPredicador } from "../../predicadores";
import { ArcoPredicador } from "../predicas/ArcoPredicador";
import styles from "./Predicadores.module.css";

export function Predicadores() {
  return (
    <section aria-labelledby="titulo-predicadores">
      <h2 id="titulo-predicadores" className={styles.titulo}>
        ¿A quién querés escuchar?
      </h2>
      <ul className={styles.lista}>
        {PREDICADORES_OFICIALES.map((predicador) => (
          <li key={predicador}>
            <Link href={`/buscar?predicador=${encodeURIComponent(predicador)}`} className={styles.predicador}>
              <ArcoPredicador predicador={predicador} tamano="grande" />
              {datosPredicador(predicador).nombre}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
