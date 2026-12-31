import { ChevronDown } from "lucide-react";
import { instalar, useInstalacion } from "../hooks/useInstalacion";
import { useToast } from "../context/ToastContext";
import { leerDispositivo } from "../utils/dispositivo";
import { tienePasos } from "../utils/pasosInstalar";
import { Pasos } from "../components/instalar/Pasos";
import { IconoApp } from "../components/instalar/Dibujos";
import grande from "../components/ui/BotonGrande.module.css";
import seccion from "../components/ui/TituloSeccion.module.css";
import styles from "./InstalarPage.module.css";

const DISPOSITIVOS = [
  { nombre: "Android", tipos: ["android"] },
  { nombre: "iPhone y iPad", tipos: ["iphone", "ipad"] },
  { nombre: "Mac", tipos: ["mac"] },
  { nombre: "PC", tipos: ["pc"] },
];
const NOMBRES = { android: "Android", iphone: "iPhone", ipad: "iPad", mac: "Mac", pc: "PC" };

// Dónde hay que abrirla cuando el navegador que se está usando no tiene pasos.
const SUGERIDOS = {
  android: { nombre: "Chrome", navegador: "chrome" },
  iphone: { nombre: "Safari", navegador: "safari" },
  ipad: { nombre: "Safari", navegador: "safari" },
  mac: { nombre: "Safari", navegador: "safari" },
  pc: { nombre: "Chrome o Edge" },
};

function CopiarEnlace({ navegador }) {
  const showToast = useToast();
  const enlace = `${window.location.origin}/instalar`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlace);
      showToast(`Enlace copiado. Pegalo en ${navegador}.`, "success");
    } catch {
      showToast(`No se pudo copiar. Escribí la dirección en ${navegador}.`, "error");
    }
  };

  return (
    <div className={styles.copiar}>
      <button type="button" className={grande.contorno} onClick={copiar}>
        Copiar el enlace
      </button>
      <p className={styles.enlace}>{enlace}</p>
    </div>
  );
}

function EnOtraApp({ sugerido }) {
  return (
    <div className={styles.cartel}>
      <h3>Primero, abrí esta página en {sugerido}</h3>
      <p>
        Ahora la estás viendo adentro de otra aplicación, y desde ahí no se puede instalar. Tocá los tres puntos o el
        botón de compartir, y elegí abrir en el navegador.
      </p>
      <p>Si no lo encontrás, copiá el enlace y pegalo en {sugerido}.</p>
      <CopiarEnlace navegador={sugerido} />
    </div>
  );
}

function EnOtroNavegador({ sugerido }) {
  return (
    <div className={styles.cartel}>
      <h3>Abrí esta página en {sugerido}</h3>
      <p>Es donde mejor funciona la instalación. Copiá el enlace, pegalo ahí y seguí estos pasos.</p>
      <CopiarEnlace navegador={sugerido} />
    </div>
  );
}

const AvisosIphone = () => (
  <p className={styles.nota}>
    En iPhone y iPad, los avisos de prédicas nuevas solo llegan si la app está instalada. Después de instalarla, abrila
    desde su ícono y activá los avisos.
  </p>
);

const Instalada = ({ children }) => (
  <div className={styles.instalada} role="status">
    <IconoApp />
    <p>{children}</p>
  </div>
);

function EsteDispositivo({ tipo, navegador, dentroDeApp }) {
  const { oferta, abiertaComoApp, recienInstalada } = useInstalacion();
  const sugerido = SUGERIDOS[tipo];
  const seguirAca = !dentroDeApp && tienePasos(tipo, navegador);
  const deApple = tipo === "iphone" || tipo === "ipad";

  if (abiertaComoApp) return <Instalada>Ya la tenés instalada. La estás usando ahora.</Instalada>;
  if (recienInstalada) return <Instalada>¡Listo! Buscá La Roca entre tus aplicaciones.</Instalada>;

  return (
    <section aria-labelledby="titulo-este" className={styles.este}>
      <h2 id="titulo-este" className={styles.titulo}>
        En tu {NOMBRES[tipo]}
      </h2>
      {oferta ? (
        <>
          <p className={styles.texto}>Tocá el botón y después confirmá.</p>
          <button type="button" className={[grande.lleno, styles.instalar].join(" ")} onClick={instalar}>
            Instalar
          </button>
        </>
      ) : (
        <>
          {dentroDeApp && <EnOtraApp sugerido={sugerido.nombre} />}
          {!dentroDeApp && !seguirAca && <EnOtroNavegador sugerido={sugerido.nombre} />}
          <Pasos tipo={tipo} navegador={seguirAca ? navegador : sugerido.navegador} />
          {deApple && <AvisosIphone />}
        </>
      )}
      <p className={styles.nota}>¿Ya la instalaste? Buscá el ícono de La Roca en tu pantalla.</p>
    </section>
  );
}

export default function InstalarPage() {
  const dispositivo = leerDispositivo();
  const otros = DISPOSITIVOS.filter(({ tipos }) => !tipos.includes(dispositivo.tipo));

  return (
    <div className={styles.pagina}>
      <h1 className={seccion.titulo}>Instalá la app</h1>
      <p className={styles.bajada}>Vas a tener La Roca con su propio ícono, como cualquier otra aplicación.</p>

      <EsteDispositivo {...dispositivo} />

      <section aria-labelledby="titulo-otros">
        <h2 id="titulo-otros" className={styles.titulo}>
          ¿Es otro dispositivo?
        </h2>
        {otros.map(({ nombre, tipos }) => (
          <details key={nombre} className={styles.otro}>
            <summary>
              {nombre}
              <ChevronDown size={26} aria-hidden="true" />
            </summary>
            <div className={styles.contenido}>
              {tipos.map((tipo) => (
                <div key={tipo} className={styles.tipo}>
                  {tipos.length > 1 && <h3 className={styles.subtitulo}>En {NOMBRES[tipo]}</h3>}
                  <Pasos tipo={tipo} />
                </div>
              ))}
              {tipos.includes("iphone") && <AvisosIphone />}
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}
