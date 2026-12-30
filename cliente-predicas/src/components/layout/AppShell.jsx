import { useEffect, useRef } from "react";
import { BottomNav } from "./BottomNav";
import { Header } from "./Header";
import { ToastViewport } from "../ui/ToastViewport";
import { AudioPlayerHost } from "../player/AudioPlayerHost";
import { useAudioPlayer } from "../../context/AudioPlayerContext";
import { useVolverArriba } from "../../hooks/useVolverArriba";
import styles from "./AppShell.module.css";

export function AppShell({ children }) {
  const { pantallaAbierta } = useAudioPlayer();
  useVolverArriba();
  const shellRef = useRef(null);
  const abajoRef = useRef(null);

  // Los avisos flotan justo encima de lo que haya abajo, y eso cambia de alto
  // con la barra del reproductor y con el tamaño de la letra.
  useEffect(() => {
    const observador = new ResizeObserver(() => {
      shellRef.current?.style.setProperty("--alto-abajo", `${abajoRef.current?.offsetHeight ?? 0}px`);
    });
    observador.observe(abajoRef.current);
    return () => observador.disconnect();
  }, []);

  return (
    <div className={styles.shell} ref={shellRef} data-publico>
      <div className={styles.pagina} inert={pantallaAbierta}>
        <Header />
        <main className={styles.main}>{children}</main>
        <footer className={styles.footer}>© {new Date().getFullYear()} Ministerio Profético La Roca</footer>
      </div>
      <div className={styles.abajo} ref={abajoRef}>
        <AudioPlayerHost />
        <BottomNav inert={pantallaAbierta} />
      </div>
      <ToastViewport arriba={pantallaAbierta} />
    </div>
  );
}
