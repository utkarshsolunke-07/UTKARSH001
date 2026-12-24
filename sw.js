const CACHE_NAME = 'utkarsh-ultimate-gh-v1';
const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/catalog.js',
  './js/catalog-v2.js',
  './js/catalog-v6.js',
  './js/icons.js',
  './js/about-settings.js',
  './js/audio-fx.js',
  './js/ai-engine.js',
  './js/github.js',
  './js/tools.js',
  './js/monitor.js',
  './js/app.js',
  './js/vfx-3d.js',
  './assets/favicon.svg',
  './assets/hero-archive.webp',
  './assets/gem-emblem.webp',
  './assets/gems-banner.webp',
  './data/tools.json',
  './data/web-resources.json',
  './data/categories.json',
  './data/alternatives.json',
  './data/awesome-lists.json',
  './data/health-status.json',
  './data/live-feed.json',
  './data/providers-status.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/api/')) return;

  // Network-first for data snapshots (works at root / and GitHub Pages /repo/), stale-while-revalidate for shell assets
  if (url.pathname.includes('/data/')) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
