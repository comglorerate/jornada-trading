// Service Worker — Jornada de Trading
// Estrategia: los assets propios salen solo de la caché de esta versión, enteros o ninguno; passthrough para resto
// (Firebase). Cualquier cambio aquí debe subir CACHE_VERSION para
// invalidar el caché de versiones anteriores.

const CACHE_VERSION = 'v30';
const CACHE_NAME = `jornada-trading-${CACHE_VERSION}`;

// Assets propios que queremos disponibles offline
const APP_SHELL = [
  './',
  './index.html',
  './app.js',
  './styles.css',
  './manifest.json',
  './icon.svg',
  './icon-maskable.svg',
  './firebase-init.js',
  './pendientes.js',
  './cierre.js',
  './bybit-motor.js',
  './bybit-jornada.js',
  './bybit-comprobar.js',
  './bybit-sync.js',
  './bybit.js',
  './suite/tokens.css',
  './suite/suite.css',
  './suite/iconos.js',
  './suite/graficos.js',
  './suite/suite.js',
  './suite/fonts/Barlow-400.woff2',
  './suite/fonts/Barlow-500.woff2',
  './suite/fonts/Barlow-600.woff2'
];

// INSTALL: pre-cachea el app shell. Se pide a la red, no a la caché del navegador, que puede guardar unos minutos archivos de
// la versión anterior y dejar una mezcla. Si falta alguno no se instala: sigue la versión anterior, entera.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())
  );
});

// ACTIVATE: limpia las cachés antiguas de Jornada (y solo las de Jornada)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('jornada-trading-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// FETCH: estrategia segura por origen
self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Solo gestionamos GET; POST/PUT/PATCH/DELETE pasan directo a la red.
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Recursos cross-origin (Firebase):
  // pasan directo a la red — no queremos servir versiones cacheadas estáticas.
  if (url.origin !== self.location.origin) return;

  // Mismo origen: cache-first con fallback a red. Lo guardado no se renueva archivo a archivo: si la versión siguiente no llega a
  // instalarse, quedaría una mezcla de las dos. Lo nuevo entra todo junto, al subir CACHE_VERSION.
  event.respondWith(
    caches.open(CACHE_NAME).then((propia) => propia.match(req, { ignoreSearch: req.mode === 'navigate' })).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((response) => {
        if (response && response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return response;
      }).catch(() => {
        // Sin red: para navegación, devolver el HTML cacheado como fallback.
        if (req.mode === 'navigate') {
          return caches.open(CACHE_NAME).then((propia) => propia.match('./index.html'));
        }
      });
    })
  );
});

// Permite que el cliente fuerce skipWaiting tras un update
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
