import { Link } from "wouter";
import { PREDICADORES_DESTACADOS } from "../../predicadores";
import { ArcoPredicador } from "../predicas/ArcoPredicador";
import styles from "./Predicadores.module.css";

export function Predicadores() {
  return (
    <section aria-labelledby="titulo-predicadores">
      <h2 id="titulo-predicadores" className={styles.titulo}>
        ¿A quién querés escuchar?
      </h2>
      <ul className={styles.lista}>
        {PREDICADORES_DESTACADOS.map(({ oficial, nombre }) => (
          <li key={oficial}>
            <Link href={`/buscar?predicador=${encodeURIComponent(oficial)}`} className={styles.predicador}>
              <ArcoPredicador predicador={oficial} />
              {nombre}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
