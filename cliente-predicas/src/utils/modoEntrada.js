const TECLAS_SOLAS = ["Shift", "Control", "Alt", "Meta", "CapsLock"];

function escribeTexto(elemento) {
  return elemento.matches?.("textarea, input:not([type=range]):not([type=checkbox]):not([type=radio])");
}

// Anota en <html data-entrada> si lo último fue un toque o el teclado, para
// mostrar el contorno de foco solo con teclado (ver base.css). El navegador lo
// adivina bien casi siempre, pero no cuando la app mueve el foco sola.
export function seguirModoEntrada() {
  const anotar = (modo) => {
    const { dataset } = document.documentElement;
    if (dataset.entrada !== modo) dataset.entrada = modo;
  };
  window.addEventListener("pointerdown", () => anotar("toque"), { capture: true, passive: true });
  window.addEventListener(
    "keydown",
    (e) => {
      // Escribir en un campo no es navegar con teclado: en el celular también
      // pasa por acá.
      if (TECLAS_SOLAS.includes(e.key) || (e.key !== "Tab" && escribeTexto(e.target))) return;
      anotar("teclado");
    },
    { capture: true },
  );
}
