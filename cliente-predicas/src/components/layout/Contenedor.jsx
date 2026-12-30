import styles from "./Contenedor.module.css";

// Ancho y márgenes de Buscar, Congreso y las páginas sueltas.
export function Contenedor({ children }) {
  return <div className={styles.contenedor}>{children}</div>;
}
