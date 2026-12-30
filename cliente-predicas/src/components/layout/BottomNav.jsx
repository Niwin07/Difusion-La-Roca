import { Link, useLocation } from "wouter";
import { SECCIONES } from "./secciones";
import styles from "./BottomNav.module.css";

export function BottomNav({ inert }) {
  const [location] = useLocation();

  return (
    <nav className={styles.nav} aria-label="Secciones" inert={inert}>
      {SECCIONES.map((seccion) => {
        const Icono = seccion.icon;
        return (
          <Link
            key={seccion.href}
            href={seccion.href}
            className={styles.item}
            aria-current={location === seccion.href ? "page" : undefined}
          >
            <Icono size={26} aria-hidden="true" />
            {seccion.label}
          </Link>
        );
      })}
    </nav>
  );
}
