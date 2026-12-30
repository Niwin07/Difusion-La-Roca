import { createContext, useContext, useRef, useState } from "react";

const AudioPlayerContext = createContext(null);

// Estado global de "qué se está reproduciendo ahora" — cualquier pantalla
// (prédicas, congreso) puede disparar reproducción sin prop-drilling, y el
// mini-player persiste al cambiar de sección.
//
// `reproduciendo` refleja lo que hace el <audio> de verdad: lo actualizan sus
// eventos (ver AudioPlayer), no los clics. Así queda bien aunque se pause
// desde los auriculares o la pantalla de bloqueo.
export function AudioPlayerProvider({ children }) {
  const audioRef = useRef(null);
  const [predicaActual, setPredicaActual] = useState(null);
  const [reproduciendo, setReproduciendo] = useState(false);

  // El navegador puede rechazar play() (autoplay bloqueado, pausa inmediata):
  // en ese caso el estado se toma del propio <audio>.
  const iniciar = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.play().catch(() => {
      if (audioRef.current === audio) setReproduciendo(!audio.paused && !audio.error);
    });
  };

  const alternar = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.error) {
      // Reintento: al volver a cargar, AudioPlayer limpia el error, retoma
      // desde el progreso guardado y arranca solo.
      audio.load();
    } else if (audio.paused) {
      iniciar();
    } else {
      audio.pause();
    }
  };

  const reproducir = (predica) => {
    if (predicaActual?.id === predica.id) {
      alternar();
      return;
    }
    setReproduciendo(false);
    setPredicaActual(predica);
  };

  const cerrar = () => {
    setReproduciendo(false);
    setPredicaActual(null);
  };

  return (
    <AudioPlayerContext.Provider
      value={{ audioRef, predicaActual, reproduciendo, setReproduciendo, iniciar, alternar, reproducir, cerrar }}
    >
      {children}
    </AudioPlayerContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- hook vive junto a su Provider a propósito
export function useAudioPlayer() {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) throw new Error("useAudioPlayer debe usarse dentro de <AudioPlayerProvider>");
  return ctx;
}
