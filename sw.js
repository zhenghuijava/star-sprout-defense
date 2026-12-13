'use strict';

const CACHE_PREFIX = 'star-sprout-guard-';
const CACHE_VERSION = 'v1.0.0';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
const CORE_ASSETS = [
  './',
  'index.html',
  'favicon.svg',
  'manifest.webmanifest',
  'assets/icon-180.png',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'css/style.css',
  'css/game.css',
  'js/data.js',
  'js/art-core.js',
  'js/tower-art.js',
  'js/enemy-art.js',
  'js/fx-art.js',
  'js/world-art.js',
  'js/renderer.js',
  'js/title-scene.js',
  'js/audio.js',
  'js/game.js',
  'js/ui.js',
  'js/main.js'
];

function scopedUrl(asset) {
  return new URL(asset, self.registration.scope).href;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS.map(scopedUrl)))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const scopePath = new URL(self.registration.scope).pathname;
  if (url.origin !== self.location.origin || !url.pathname.startsWith(scopePath)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(scopedUrl('index.html'), { ignoreSearch: true }))
        .then((response) => response || caches.match(scopedUrl('./')))
    );
    return;
  }

  const network = fetch(request)
    .then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    })
    .catch(() => null);

  event.waitUntil(network.catch(() => {}));
  event.respondWith(
    caches.match(request, { ignoreSearch: true })
      .then((cached) => cached || network)
      .then((response) => response || Response.error())
  );
});
