import { useEffect, useMemo, useState } from "react";
import { BASE_URL } from "../../api/client";
import { getDriveId, urlDescarga } from "../../api/predicas";
import { useAudioPlayer } from "../../context/AudioPlayerContext";
import { useEsEscritorio } from "../../hooks/useEsEscritorio";
import { useFavorites } from "../../hooks/useFavorites";
import { usePresencia } from "../../hooks/usePresencia";
import { useShare } from "../../hooks/useShare";
import { enlaceDe } from "../../utils/enlace";
import { textoPredica, tituloCompleto } from "../../utils/textoPredica";
import { guardarUltima } from "../../utils/ultimaPredica";
import { BarraChica } from "./BarraChica";
import { BarraEscritorio } from "./BarraEscritorio";
import { BotonPrincipal } from "./BotonPrincipal";
import { PantallaReproductor } from "./PantallaReproductor";

// Lo que tarda en bajar la pantalla completa (--mov en tokens.css).
const BAJADA_MS = 280;

// Guarda por dónde va la prédica, leyendo la posición real del <audio>. Al
// llegar al final el navegador avisa primero "pause" y después "ended": por
// eso, si ya terminó, borra el progreso en vez de guardar el final.
function guardarProgreso(id, audio) {
  if (!audio) return;
  try {
    if (audio.ended) {
      localStorage.removeItem(`progress_${id}`);
    } else if (audio.currentTime > 0) {
      localStorage.setItem(`progress_${id}`, audio.currentTime.toString());
    }
  } catch {
    // localStorage lleno o bloqueado (modo privado) — se sigue sin guardar.
  }
}

// Se monta con key={predica.id} desde el host (ver AudioPlayerHost) — así
// cada mensaje arranca con estado 100% limpio sin tener que resetear nada
// a mano. `datos` es la misma prédica con lo último que dice la lista (por si
// se corrigió el título): sirve para mostrar, no para el audio.
export function AudioPlayer({ predica, datos, onClose }) {
  const {
    audioRef,
    reproduciendo,
    setReproduciendo,
    iniciarAlCargar,
    alternar,
    pantallaAbierta,
    abrirPantalla,
    cerrarPantalla,
  } = useAudioPlayer();
  const escritorio = useEsEscritorio();
  const pantallaVisible = usePresencia(pantallaAbierta, BAJADA_MS);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  const audioUrl = useMemo(() => {
    const id = getDriveId(predica.url_audio);
    return id ? `${BASE_URL}/api/audio/${id}` : predica.url_audio;
  }, [predica.url_audio]);

  useEffect(() => {
    if (!reproduciendo) return;
    const interval = setInterval(() => guardarProgreso(predica.id, audioRef.current), 5000);
    return () => clearInterval(interval);
  }, [reproduciendo, predica.id, audioRef]);

  // Guardar al irse de la página y al desmontar (cerrar el reproductor,
  // cambiar de prédica o pasar a /admin). El elemento se captura acá porque
  // al desmontar la ref ya está vacía.
  useEffect(() => {
    const audio = audioRef.current;
    const guardar = () => guardarProgreso(predica.id, audio);
    window.addEventListener("pagehide", guardar);
    return () => {
      window.removeEventListener("pagehide", guardar);
      guardar();
    };
  }, [predica.id, audioRef]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume, audioRef]);

  // También corre en un reintento (audio.load() tras un error).
  const onLoadStart = () => {
    setError(false);
    setLoading(true);
  };

  const onLoadedMetadata = () => {
    setLoading(false);
    if (!audioRef.current) return;
    setDuration(audioRef.current.duration);

    const savedProgress = parseFloat(localStorage.getItem(`progress_${predica.id}`));
    if (!Number.isNaN(savedProgress) && savedProgress > 0) {
      audioRef.current.currentTime = savedProgress;
      setCurrentTime(savedProgress);
    }

    iniciarAlCargar();
  };

  const onTimeUpdate = () => {
    if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
  };

  const onPlay = () => {
    setReproduciendo(true);
    guardarUltima({ ...datos, id: predica.id, origen: predica.origen, url_audio: predica.url_audio });
  };

  const onPause = () => {
    setReproduciendo(false);
    guardarProgreso(predica.id, audioRef.current);
  };

  // Si el audio se cae, el navegador no avisa con "pause".
  const onError = () => {
    setReproduciendo(false);
    guardarProgreso(predica.id, audioRef.current);
    setError(true);
    setLoading(false);
  };

  const onEnded = () => {
    setCurrentTime(0);
    localStorage.removeItem(`progress_${predica.id}`);
  };

  const irA = (segundos) => {
    setCurrentTime(segundos);
    if (audioRef.current) audioRef.current.currentTime = segundos;
  };

  // Atrás y Avanzar, sin pasarse del inicio ni del final. Sin la duración
  // todavía no se puede saltar. Si ya terminó, la barra muestra 0:00: se
  // cuenta desde ahí.
  const saltar = (segundos) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    const desde = audio.ended ? 0 : audio.currentTime;
    irA(Math.min(audio.duration, Math.max(0, desde + segundos)));
  };

  const [favoritos, toggleFavorito] = useFavorites(
    predica.origen === "congreso" ? "favoritosCongreso" : "favoritos",
  );
  const compartir = useShare();
  const nombre = tituloCompleto(datos);

  const reproductor = {
    datos,
    cargando: loading && !error,
    error,
    reproduciendo,
    alternar,
    actual: currentTime,
    duracion: duration,
    irA,
    saltar,
    guardada: favoritos.includes(predica.id),
    guardar: () => toggleFavorito(predica.id),
    enviar: () => compartir({ titulo: nombre, predicador: datos.predicador, url: enlaceDe(predica) }),
    enlaceBajar: urlDescarga(predica.url_audio, nombre),
  };

  // El <audio> va primero y siempre: abrir o cerrar la pantalla completa solo
  // cambia lo que se dibuja alrededor.
  return (
    <>
      <audio
        ref={audioRef}
        src={audioUrl}
        onLoadStart={onLoadStart}
        onLoadedMetadata={onLoadedMetadata}
        onPlay={onPlay}
        onPause={onPause}
        onTimeUpdate={onTimeUpdate}
        onEnded={onEnded}
        onError={onError}
      />
      {pantallaVisible && <PantallaReproductor {...reproductor} abierta={pantallaAbierta} onVolver={cerrarPantalla} />}
      {escritorio ? (
        <BarraEscritorio {...reproductor} volumen={volume} onVolumen={setVolume} onCerrar={onClose} />
      ) : (
        <BarraChica
          titulo={error ? "No se pudo cargar el audio" : textoPredica(datos).titulo}
          detalle={error ? "Tocá el botón para reintentar" : datos.predicador}
          onAbrir={abrirPantalla}
          onCerrar={onClose}
          inert={pantallaAbierta}
          boton={<BotonPrincipal {...reproductor} onClick={alternar} />}
        />
      )}
    </>
  );
}
