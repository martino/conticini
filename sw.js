// Fa funzionare il gioco senza rete: i file vengono copiati sul dispositivo.
// Quando c'è rete la copia si aggiorna da sola e vale dall'apertura seguente.
const CACHE = 'conticini';
const FILE = [
  './', 'index.html', 'style.css', 'manifest.webmanifest',
  'js/config.js', 'js/motore.js', 'js/archivio.js', 'js/cavalli.js', 'js/ranch.js', 'js/vita.js',
  'js/suoni.js', 'js/app.js',
  'icone/icona-180.png', 'icone/icona-192.png', 'icone/icona-512.png',
];

// Prima si scarica tutto, poi si scrive: mai metà file vecchi e metà nuovi.
async function scarica() {
  const risposte = await Promise.all(FILE.map((f) => fetch(f, { cache: 'no-cache' })));
  if (risposte.some((r) => !r.ok)) throw new Error('Download incompleto');
  const cache = await caches.open(CACHE);
  await Promise.all(FILE.map((f, i) => cache.put(f, risposte[i])));
}

self.addEventListener('install', (e) => e.waitUntil(scarica().then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('message', (e) => {
  if (e.data === 'aggiorna') e.waitUntil(scarica().catch(() => { /* offline: va bene la copia che c'è */ }));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE)
      .then((c) => c.match(e.request, { ignoreSearch: true }))
      .then((r) => r ?? fetch(e.request)),
  );
});
