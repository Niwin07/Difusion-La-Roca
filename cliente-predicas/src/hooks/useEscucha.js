import { useAudioPlayer } from "../context/AudioPlayerContext";
import { useEsEscritorio } from "./useEsEscritorio";

// Qué muestra y qué hace el botón de escuchar de una prédica. En celular tocar
// una que ya suena no la pausa: abre el reproductor.
export function useEscucha(predica) {
  const { predicaActual, reproduciendo, escuchar } = useAudioPlayer();
  const escritorio = useEsEscritorio();
  const sonando = reproduciendo && predicaActual?.id === predica.id;
  const activo = escritorio ? "pausar" : "sonando";

  return {
    sonando,
    escritorio,
    estado: sonando ? activo : "reproducir",
    opciones: ["reproducir", activo],
    tocar: () => escuchar(predica),
  };
}
