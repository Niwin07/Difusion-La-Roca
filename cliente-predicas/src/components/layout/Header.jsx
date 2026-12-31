import { MonitorSmartphone } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useInstalacion } from "../../hooks/useInstalacion";
import { EagleMark } from "../icons/EagleMark";
import { BuscadorEncabezado } from "./BuscadorEncabezado";
import { SECCIONES } from "./secciones";
import styles from "./Header.module.css";

export function Header() {
  const [location] = useLocation();
  const { abiertaComoApp, recienInstalada } = useInstalacion();

  return (
    <header className={[styles.header, location !== "/" && styles.soloEscritorio].filter(Boolean).join(" ")}>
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

      {!abiertaComoApp && !recienInstalada && location !== "/instalar" && (
        <Link href="/instalar" className={styles.instalar}>
          <MonitorSmartphone size={22} strokeWidth={2.4} aria-hidden="true" />
          Instalar
        </Link>
      )}

      {location !== "/buscar" && <BuscadorEncabezado />}
    </header>
  );
}
