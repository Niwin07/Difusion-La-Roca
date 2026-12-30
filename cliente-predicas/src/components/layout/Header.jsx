import { Link, useLocation } from "wouter";
import { EagleMark } from "../icons/EagleMark";
import { SECCIONES } from "./secciones";
import styles from "./Header.module.css";

export function Header() {
  const [location] = useLocation();

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.brand}>
        <EagleMark className={styles.brandIcon} />
        La Roca
      </Link>

      <nav className={styles.nav} aria-label="Secciones">
        {SECCIONES.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={styles.navBtn}
            aria-current={location === href ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
