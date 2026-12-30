import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useAudioPlayer } from "../../context/AudioPlayerContext";
import { useListaPredicas } from "../../context/PredicasContext";
import { pedidoEnDireccion } from "../../utils/enlace";
import { textoPredica } from "../../utils/textoPredica";
import { leerUltima } from "../../utils/ultimaPredica";
import { AudioPlayer } from "./AudioPlayer";
import { BarraChica } from "./BarraChica";
import { BotonPrincipal } from "./BotonPrincipal";
import styles from "./Barra.module.css";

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
  // Con una prédica compartida a la vista, ofrecer otra confunde.
  const [location] = useLocation();
  const pedido = pedidoEnDireccion(useSearch());
  const viendoCompartida = location === "/" && pedido;

  // La lista cargada manda sobre lo guardado: ahí están las correcciones.
  const alDia = (predica) => {
    const enLista = predica.origen === "predicas" && predicas.find((p) => p.id === predica.id);
    return enLista ? { ...predica, ...enLista } : predica;
  };

  const ofrecida = !predicaActual && ultima && ofrecerUltima && !viendoCompartida && alDia(ultima.predica);
  if (!predicaActual && !ofrecida) return null;

  // El envoltorio entra desde abajo cuando aparece la barra, y se queda aunque
  // cambie lo que suena.
  return (
    <div className={styles.entrada}>
      {predicaActual ? (
        <AudioPlayer key={predicaActual.id} predica={predicaActual} datos={alDia(predicaActual)} onClose={cerrar} />
      ) : (
        <BarraChica
          titulo="Seguí donde dejaste"
          detalle={dondeQuedo(ofrecida, ultima.segundos)}
          onAbrir={() => escuchar(ofrecida)}
          onCerrar={cerrar}
          boton={<BotonPrincipal onClick={() => reproducir(ofrecida)} />}
        />
      )}
    </div>
  );
}
