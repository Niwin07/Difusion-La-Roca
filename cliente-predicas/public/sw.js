// public/sw.js
const CACHE_NAME = 'la-roca-v3';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icono-aguila-192.png',
  '/insignia-avisos-96.png'
];

// Lo único de /api/ que se maneja acá. El resto (audio, descargas, admin,
// ping) va directo a la red y nunca se guarda.
const LISTAS_PUBLICAS = ['/api/predicas', '/api/congreso'];

// 1. Instalación: Cacheamos lo básico y no esperamos a que se cierre la app
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
});

// 2. Activación: Limpiamos cachés viejas y tomamos el control sin recargar
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((nombres) => Promise.all(
        nombres.filter((nombre) => nombre !== CACHE_NAME).map((nombre) => caches.delete(nombre))
      ))
      .then(() => self.clients.claim())
  );
});

// Si no se puede guardar (sin espacio, por ejemplo), la respuesta sale igual.
function guardarCopia(clave, response) {
  const copia = response.clone();
  return caches.open(CACHE_NAME)
    .then((cache) => cache.put(clave, copia))
    .catch(() => {});
}

function buscarCopia(clave) {
  return caches.open(CACHE_NAME)
    .then((cache) => cache.match(clave))
    .catch(() => undefined);
}

function esDeTipo(response, tipo) {
  return (response.headers.get('content-type') || '').includes(tipo);
}

// Red primero; si no hay conexión o el servidor falla (5xx), la última lista
// guardada. La clave es la ruta sola, sin parámetros.
async function responderLista(event, ruta) {
  let response;
  try {
    response = await fetch(event.request);
  } catch (error) {
    const copia = await buscarCopia(ruta);
    if (copia) return copia;
    throw error;
  }

  if (response.status >= 500) {
    return (await buscarCopia(ruta)) || response;
  }
  // Solo JSON: que la página de login de un wifi no pise una lista buena.
  if (response.status === 200 && esDeTipo(response, 'application/json')) {
    event.waitUntil(guardarCopia(ruta, response));
  }
  return response;
}

// Páginas, JS, CSS e íconos: red primero, y la copia si no hay conexión.
async function responderArchivo(event) {
  const { request } = event;
  const esNavegacion = request.mode === 'navigate';

  try {
    const response = await fetch(request);
    if (response.status === 200 && response.type === 'basic') {
      event.waitUntil(guardarCopia(request, response));
      // Todas las páginas son el mismo index.html: se mantiene al día para
      // poder abrir sin conexión una dirección que nunca se visitó.
      if (esNavegacion && esDeTipo(response, 'text/html')) {
        event.waitUntil(guardarCopia('/index.html', response));
      }
    }
    return response;
  } catch (error) {
    const copia = (await buscarCopia(request)) || (esNavegacion && (await buscarCopia('/index.html')));
    if (copia) return copia;
    throw error;
  }
}

// 3. Interceptamos solo GET del mismo origen. Salir sin respondWith deja que
// el navegador haga el pedido directo.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (LISTAS_PUBLICAS.includes(url.pathname)) {
    event.respondWith(responderLista(event, url.pathname));
  } else if (!url.pathname.startsWith('/api/')) {
    event.respondWith(responderArchivo(event));
  }
});

// === 🔔 ESCUCHAR NOTIFICACIONES PUSH ===
self.addEventListener('push', function(event) {
  if (event.data) {
    const data = event.data.json();
    
    const options = {
      body: data.body,
      icon: data.icon || '/icono-aguila-192.png',
      badge: data.badge || '/insignia-avisos-96.png',
      vibrate: [100, 50, 100], // Hace que el celu vibre
      data: {
        url: data.url || '/'
      }
    };

    // Mostramos la notificación en el celu/PC
    event.waitUntil(
      self.registration.showNotification(data.title, options)
    );
  }
});

// === 🖱️ CUANDO TOCAN LA NOTIFICACIÓN ===
self.addEventListener('notificationclick', function(event) {
  event.notification.close(); // Cerramos el cartelito
  
  // Abrimos la app
  event.waitUntil(
    clients.openWindow(event.notification.data.url)
  );
});