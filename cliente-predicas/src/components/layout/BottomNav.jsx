import { useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { SECCIONES } from "./secciones";
import styles from "./BottomNav.module.css";

export function BottomNav({ inert }) {
  const [location] = useLocation();
  const actual = SECCIONES.findIndex(({ href }) => href === location);
  const itemsRef = useRef(null);

  // Si con la letra agrandada algún nombre no entra, pasa a dos filas de dos.
  // Se mide porque hay teléfonos que agrandan solo el texto, y eso no se puede
  // preguntar desde el CSS.
  useEffect(() => {
    const items = itemsRef.current;
    const observador = new ResizeObserver(() => {
      items.removeAttribute("data-dos-filas");
      const noEntra = [...items.querySelectorAll("a")].some((item) => item.scrollWidth > item.clientWidth);
      items.toggleAttribute("data-dos-filas", noEntra);
    });
    observador.observe(items);
    return () => observador.disconnect();
  }, []);

  return (
    <nav className={styles.nav} aria-label="Secciones" inert={inert}>
      <div className={styles.items} ref={itemsRef}>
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
