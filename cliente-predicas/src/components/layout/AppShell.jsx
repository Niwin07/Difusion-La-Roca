import { useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { BottomNav } from "./BottomNav";
import { Header } from "./Header";
import { ToastViewport } from "../ui/ToastViewport";
import { AudioPlayerHost } from "../player/AudioPlayerHost";
import { useAudioPlayer } from "../../context/AudioPlayerContext";
import { useToast } from "../../context/ToastContext";
import { useInstalacion } from "../../hooks/useInstalacion";
import { useVolverArriba } from "../../hooks/useVolverArriba";
import styles from "./AppShell.module.css";

export function AppShell({ children }) {
  const { pantallaAbierta } = useAudioPlayer();
  const [location] = useLocation();
  const { abiertaComoApp, recienInstalada } = useInstalacion();
  const showToast = useToast();
  useVolverArriba();
  const abajoRef = useRef(null);

  // Los avisos flotan justo encima de lo que haya abajo, y eso cambia de alto
  // con la barra del reproductor y con el tamaño de la letra. La pantalla
  // completa sube desde esa misma altura; como se dibuja fuera de acá, el dato
  // va en la raíz.
  useEffect(() => {
    const raiz = document.documentElement;
    const observador = new ResizeObserver(() => {
      raiz.style.setProperty("--alto-abajo", `${abajoRef.current?.offsetHeight ?? 0}px`);
    });
    observador.observe(abajoRef.current);
    return () => {
      observador.disconnect();
      raiz.style.removeProperty("--alto-abajo");
    };
  }, []);

  // En /instalar ya lo dice la página.
  useEffect(() => {
    if (recienInstalada && window.location.pathname !== "/instalar") {
      showToast("¡Listo! Buscá La Roca entre tus aplicaciones.", "success", 7000);
    }
  }, [recienInstalada, showToast]);

  return (
    <div className={styles.shell} data-publico>
      <div className={styles.pagina} inert={pantallaAbierta}>
        <Header />
        <main className={styles.main}>
          <div key={location} className={styles.seccion}>
            {children}
          </div>
        </main>
        <footer className={styles.footer}>
          {!abiertaComoApp && !recienInstalada && location !== "/instalar" && (
            <Link href="/instalar" className={styles.instalar}>
              Instalar la app
            </Link>
          )}
          <p>© {new Date().getFullYear()} Ministerio Profético La Roca</p>
        </footer>
      </div>
      <div className={styles.abajo} ref={abajoRef}>
        <AudioPlayerHost />
        <BottomNav inert={pantallaAbierta} />
      </div>
      <ToastViewport arriba={pantallaAbierta} />
    </div>
  );
}
