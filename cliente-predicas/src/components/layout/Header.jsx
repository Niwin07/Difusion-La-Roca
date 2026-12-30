import { Link, useLocation } from "wouter";
import { Sun, Moon } from "lucide-react";
import { EagleMark } from "../icons/EagleMark";
import { IconButton } from "../ui/IconButton";
import { useTheme } from "../../context/ThemeContext";
import { SECCIONES } from "./secciones";
import styles from "./Header.module.css";

export function Header() {
  const [location] = useLocation();
  const { tema, toggleTema } = useTheme();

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

      <div className={styles.actions}>
        <IconButton
          aria-label={tema === "light" ? "Activar tema oscuro" : "Activar tema claro"}
          onClick={toggleTema}
        >
          {tema === "light" ? <Moon size={17} /> : <Sun size={17} />}
        </IconButton>
      </div>
    </header>
  );
}
