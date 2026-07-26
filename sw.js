const CACHE_NAME = 'orbitlabs-phase7-render-recovery-v3';
const LOCAL_ASSETS = [
  './',
  './index.html',
  './styles.css?v=7.2.0',
  './src/app.js?v=7.2.0',
  './README.md',
];
const THREE_URL = 'https://unpkg.com/three@0.166.1/build/three.module.js';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(LOCAL_ASSETS);
        try { await cache.add(THREE_URL); } catch { /* first offline launch can retry later */ }
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);
  const isThree = event.request.url === THREE_URL;
  const isLocal = requestUrl.origin === self.location.origin;
  if (!isLocal && !isThree) return;

  // Phase 7.2 uses network-first delivery for local code so a repaired app.js can
  // never be trapped behind an older cache-first service worker.
  if (isLocal) {
    event.respondWith(
      fetch(event.request, { cache: 'no-store' })
        .then((response) => {
          if (response?.ok) caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone()));
          return response;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
      if (response && (response.ok || response.type === 'opaque')) {
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone()));
      }
      return response;
    }))
  );
});
