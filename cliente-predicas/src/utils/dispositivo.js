// En qué dispositivo y navegador está la persona, para mostrarle sus pasos de
// instalación. Solo se usa para elegir textos: si se equivoca, los demás pasos
// están en la misma página.

// Páginas que se abren adentro de otra app. "; wv)" es la marca de Android.
const DENTRO_DE_APP = /Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|GSA\/|; wv\)/;

function leerTipo(ua, tactil) {
  if (/iPhone|iPod/.test(ua)) return "iphone";
  // El iPad dice ser una Mac, pero ninguna Mac tiene pantalla táctil.
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && tactil)) return "ipad";
  // Las tablets Android grandes dicen ser una computadora con Linux.
  if (/Android/.test(ua) || (/Linux/.test(ua) && !/CrOS/.test(ua) && tactil)) return "android";
  return /Macintosh/.test(ua) ? "mac" : "pc";
}

function leerNavegador(ua) {
  if (/Edg(A|iOS)?\//.test(ua)) return "edge";
  if (/SamsungBrowser|OPR\/|OPT\/|Firefox|FxiOS/.test(ua)) return "otro";
  if (/Chrome|CriOS/.test(ua)) return "chrome";
  return /Safari/.test(ua) ? "safari" : "otro";
}

export function leerDispositivo({ userAgent, maxTouchPoints } = navigator) {
  return {
    tipo: leerTipo(userAgent, maxTouchPoints > 1),
    navegador: leerNavegador(userAgent),
    dentroDeApp: DENTRO_DE_APP.test(userAgent),
  };
}
