import { useEffect, useState } from "react";
import { EagleMark } from "../icons/EagleMark";
import styles from "./Escena.module.css";

const ROCA = {
  // Con las laderas largas, para que en una tablet no se vea dónde termina.
  celular: "M-800 400V392C-300 392-25 375 0 300C40 180 110 128 195 128S350 180 390 300C415 375 690 392 1190 392V400z",
  columna: "M-60 400V300C0 180 110 128 195 128S390 180 450 300v100z",
};

// La tumba de "Saliendo de la Tumba": cerrada el jueves, entreabierta el
// viernes, abierta y con el águila afuera el sábado. Cada estado está en
// Escena.module.css. Es un dibujo: los lectores de pantalla lo saltean.
//
// `desdeCerrada`: arranca como el jueves y pasa a su día una sola vez.
export function Escena({ dia, columna = false, desdeCerrada = false }) {
  const [lista, setLista] = useState(!desdeCerrada);

  useEffect(() => {
    if (lista) return;
    // Dos cuadros: el navegador tiene que haber dibujado la tumba cerrada.
    let cuadro = requestAnimationFrame(() => {
      cuadro = requestAnimationFrame(() => setLista(true));
    });
    return () => cancelAnimationFrame(cuadro);
  }, [lista]);

  return (
    <div
      className={[styles.escena, columna && styles.columna].filter(Boolean).join(" ")}
      data-dia={lista ? dia : "jueves"}
      aria-hidden="true"
    >
      <svg viewBox={columna ? "0 100 390 300" : "0 0 390 400"} preserveAspectRatio="xMidYMax meet" focusable="false">
        <path className={styles.roca} d={columna ? ROCA.columna : ROCA.celular} />
        <path className={styles.hueco} d="M112 376V246a83 83 0 0 1 166 0v130z" />
        <path className={styles.luz} d="M112 376h166l74 24H38z" />
        <g transform="translate(195 266)">
          <g className={styles.piedra}>
            <g transform="translate(-195 -266)">
              <circle cx="195" cy="266" r="110" fill="#5c6b67" />
              <path d="M95 220a110 110 0 0 0 58 148a126 126 0 0 1-58-148z" fill="#4e5c58" />
              <path d="M246 170l-26 32 14 30-38 24 6 40-26 30" className={styles.grieta} strokeWidth="6" />
              <path d="M196 256l-34-10" className={styles.grieta} strokeWidth="5" />
            </g>
          </g>
        </g>
      </svg>
      <div className={styles.vuelo}>
        <EagleMark className={styles.aguila} />
      </div>
    </div>
  );
}
