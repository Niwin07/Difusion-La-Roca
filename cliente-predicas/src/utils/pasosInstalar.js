// Cómo se instala la app en cada dispositivo. Los pasos salen de la ayuda de
// Apple, Google y Microsoft, leída el 31/12/2026:
//   iPhone    support.apple.com/es-lamr/guide/iphone/iph42ab2f3a7/ios
//   iPad      support.apple.com/es-lamr/guide/ipad/ipad8f1f7a29/ipados
//   Mac       support.apple.com/es-lamr/104996
//   Chrome    support.google.com/chrome/answer/9658361
//   Edge      support.microsoft.com, "Instalar, administrar o desinstalar aplicaciones"
const AGREGAR_IPHONE = [
  {
    texto: "Bajá por la lista y tocá “Agregar a Inicio”.",
    dibujo: { renglon: "Agregar a Inicio", icono: "agregar" },
    ayuda: "Si no aparece, tocá “Editar acciones”, al final de la lista, y agregala.",
  },
  {
    texto: "Dejá prendido “Abrir como app web” y tocá “Agregar”.",
    dibujo: { interruptor: "Abrir como app web" },
  },
];

const IPHONE_SAFARI = [
  {
    texto: "Tocá los tres puntos y después “Compartir”.",
    dibujo: { botones: ["puntos", "compartir"] },
    ayuda: "En algunos iPhone, el botón de compartir ya está a la vista. Tocalo directo.",
  },
  ...AGREGAR_IPHONE,
];

// Google da los mismos pasos para iPhone y iPad.
const APPLE_CHROME = [
  {
    texto: "Tocá “Compartir”, a la derecha de la dirección.",
    dibujo: { botones: ["compartir"] },
  },
  {
    texto: "Tocá “Agregar a la pantalla principal”.",
    dibujo: { renglon: "Agregar a la pantalla principal", icono: "agregar" },
  },
  { texto: "Tocá “Agregar”." },
];

const IPAD_SAFARI = [
  { texto: "Tocá “Compartir”.", dibujo: { botones: ["compartir"] } },
  {
    texto: "Tocá “Ver más” y después “Agregar a Inicio”.",
    dibujo: { renglon: "Agregar a Inicio", icono: "agregar" },
  },
  AGREGAR_IPHONE[1],
];

const ANDROID_CHROME = [
  {
    texto: "Tocá los tres puntos, a la derecha de la dirección.",
    dibujo: { botones: ["puntosParados"] },
  },
  {
    texto: "Tocá “Instalar y crear acceso directo”.",
    dibujo: { renglon: "Instalar y crear acceso directo" },
    ayuda: "En algunos teléfonos dice “Agregar a la pantalla principal”.",
  },
  { texto: "Tocá “Instalar”." },
];

const MAC_SAFARI = [
  { texto: "Arriba de todo, hacé clic en “Archivo”." },
  { texto: "Elegí “Agregar al Dock”.", dibujo: { renglon: "Agregar al Dock" } },
  { texto: "Hacé clic en “Agregar”." },
];

const COMPUTADORA_CHROME = [
  { texto: "Hacé clic en los tres puntos, arriba a la derecha.", dibujo: { botones: ["puntosParados"] } },
  { texto: "Elegí “Transmitir, guardar y compartir”." },
  { texto: "Elegí “Instalar página como app”.", dibujo: { renglon: "Instalar página como app" } },
];

const COMPUTADORA_EDGE = [
  { texto: "Hacé clic en los tres puntos, arriba a la derecha.", dibujo: { botones: ["puntos"] } },
  { texto: "Elegí “Más herramientas” y después “Aplicaciones”." },
  {
    texto: "Elegí “Instala este sitio como una aplicación”.",
    dibujo: { renglon: "Instala este sitio como una aplicación" },
  },
];

const EN_CHROME = { titulo: "Con Chrome", pasos: COMPUTADORA_CHROME };
const EN_EDGE = { titulo: "Con Edge", pasos: COMPUTADORA_EDGE };

// Por dispositivo y navegador.
const LISTAS = {
  android: { chrome: { titulo: "Con Chrome", pasos: ANDROID_CHROME } },
  iphone: {
    safari: { titulo: "Con Safari", pasos: IPHONE_SAFARI },
    chrome: { titulo: "Con Chrome", pasos: APPLE_CHROME },
  },
  ipad: {
    safari: { titulo: "Con Safari", pasos: IPAD_SAFARI },
    chrome: { titulo: "Con Chrome", pasos: APPLE_CHROME },
  },
  mac: { safari: { titulo: "Con Safari", pasos: MAC_SAFARI }, chrome: EN_CHROME, edge: EN_EDGE },
  pc: { chrome: EN_CHROME, edge: EN_EDGE },
};

export const tienePasos = (tipo, navegador) => navegador in LISTAS[tipo];

// Los del navegador que se está usando; si no se sabe cuál, todos.
export const pasosPara = (tipo, navegador) =>
  tienePasos(tipo, navegador) ? [LISTAS[tipo][navegador]] : Object.values(LISTAS[tipo]);
