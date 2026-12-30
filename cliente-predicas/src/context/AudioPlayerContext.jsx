import { createContext, useContext, useRef, useState } from "react";
import { esEscritorio } from "../hooks/useEsEscritorio";
import { usePantallaReproductor } from "../hooks/usePantallaReproductor";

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
  // Al cerrar la barra con la X no se vuelve a ofrecer "Seguí donde dejaste"
  // hasta la próxima vez que se abra la app.
  const [ofrecerUltima, setOfrecerUltima] = useState(true);
  // Se puede tocar reproducir y pausar antes de que carguen los datos: si lo
  // último fue una pausa, la carga no tiene que hacerla sonar.
  const pausaPedida = useRef(false);
  const { abierta: pantallaAbierta, abrir: abrirPantalla, cerrar: cerrarPantalla } = usePantallaReproductor();

  // El navegador puede rechazar play() (autoplay bloqueado, pausa inmediata):
  // en ese caso el estado se toma del propio <audio>.
  const iniciar = () => {
    const audio = audioRef.current;
    if (!audio) return;
    pausaPedida.current = false;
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
      pausaPedida.current = false;
      audio.load();
    } else if (audio.paused) {
      iniciar();
    } else {
      pausaPedida.current = true;
      audio.pause();
    }
  };

  // Lo llama AudioPlayer cuando ya están los datos del audio.
  const iniciarAlCargar = () => {
    if (!pausaPedida.current) iniciar();
  };

  const reproducir = (predica) => {
    if (predicaActual?.id === predica.id) {
      alternar();
      return;
    }
    pausaPedida.current = false;
    setReproduciendo(false);
    setPredicaActual({ origen: "predicas", ...predica });
  };

  // Inicio y la barra chica. En celular suena y abre la pantalla completa; si
  // esa prédica ya está sonando, la abre sin pausarla. En escritorio alterna.
  const escuchar = (predica) => {
    const audio = audioRef.current;
    const yaSuena = predicaActual?.id === predica.id && audio && !audio.paused && !audio.error;
    if (esEscritorio()) {
      reproducir(predica);
      return;
    }
    if (!yaSuena) reproducir(predica);
    abrirPantalla();
  };

  // Tarjetas de Buscar y Congreso: si está sonando muestran el ícono de pausa,
  // así que tocarlas pausa. Si no, igual que en Inicio.
  const escucharOPausar = (predica) => {
    if (reproduciendo && predicaActual?.id === predica.id) {
      alternar();
    } else {
      escuchar(predica);
    }
  };

  const cerrar = () => {
    setReproduciendo(false);
    setPredicaActual(null);
    setOfrecerUltima(false);
  };

  return (
    <AudioPlayerContext.Provider
      value={{
        audioRef,
        predicaActual,
        reproduciendo,
        setReproduciendo,
        iniciarAlCargar,
        alternar,
        reproducir,
        escuchar,
        escucharOPausar,
        cerrar,
        ofrecerUltima,
        pantallaAbierta,
        abrirPantalla,
        cerrarPantalla,
      }}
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
