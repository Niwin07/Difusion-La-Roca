import { Link, useLocation } from "wouter";
import { SECCIONES } from "./secciones";
import styles from "./BottomNav.module.css";

export function BottomNav({ inert }) {
  const [location] = useLocation();
  const actual = SECCIONES.findIndex(({ href }) => href === location);

  return (
    <nav className={styles.nav} aria-label="Secciones" inert={inert}>
      <div className={styles.items}>
        {actual >= 0 && (
          <span className={styles.indicador} style={{ transform: `translateX(${actual * 100}%)` }} aria-hidden="true" />
        )}
        {SECCIONES.map((seccion, i) => {
          const Icono = seccion.icon;
          return (
            <Link
              key={seccion.href}
              href={seccion.href}
              className={styles.item}
              aria-current={i === actual ? "page" : undefined}
            >
              <Icono size={26} aria-hidden="true" />
              {seccion.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
