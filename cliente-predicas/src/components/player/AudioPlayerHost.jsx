import { useState } from "react";
import { useAudioPlayer } from "../../context/AudioPlayerContext";
import { useListaPredicas } from "../../context/PredicasContext";
import { textoPredica } from "../../utils/textoPredica";
import { leerUltima } from "../../utils/ultimaPredica";
import { AudioPlayer } from "./AudioPlayer";
import { BarraChica } from "./BarraChica";
import { BotonPrincipal } from "./BotonPrincipal";

// "26 de diciembre, minuto 47"
function dondeQuedo(predica, segundos) {
  const minuto = Math.floor(segundos / 60);
  return `${textoPredica(predica).titulo}, ${minuto > 0 ? `minuto ${minuto}` : "recién empezada"}`;
}

export function AudioPlayerHost() {
  const { predicaActual, cerrar, reproducir, escuchar, ofrecerUltima } = useAudioPlayer();
  const { predicas } = useListaPredicas();
  // Se lee una sola vez, al abrir la app: después manda lo que esté sonando.
  const [ultima] = useState(leerUltima);

  // La lista cargada manda sobre lo guardado: ahí están las correcciones.
  const alDia = (predica) => {
    const enLista = predica.origen === "predicas" && predicas.find((p) => p.id === predica.id);
    return enLista ? { ...predica, ...enLista } : predica;
  };

  if (predicaActual) {
    return (
      <AudioPlayer key={predicaActual.id} predica={predicaActual} datos={alDia(predicaActual)} onClose={cerrar} />
    );
  }

  if (!ultima || !ofrecerUltima) return null;

  const predica = alDia(ultima.predica);
  return (
    <BarraChica
      titulo="Seguí donde dejaste"
      detalle={dondeQuedo(predica, ultima.segundos)}
      onAbrir={() => escuchar(predica)}
      onCerrar={cerrar}
      boton={<BotonPrincipal onClick={() => reproducir(predica)} />}
    />
  );
}
