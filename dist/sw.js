const SHELL_CACHE = 'kopi-shell-v3';
const AUDIO_CACHE = 'kopi-audio-v1';
const CORE_URLS = [
  './',
  './index.html',
  './alphabet.html',
  './words.html',
  './scenes.html',
  './cafe.html',
  './study.html',
  './scene.html',
  './games.html',
  './number-games.html',
  './site.css?v=variantA3',
  './arcade/lobby.css?v=variantA3',
  './number-games.css?v=variantA3',
  './speaking.css?v=variantA2',
  './scene.css?v=variantA2',
  './enhance.js?v=variantA2',
  './number-games.js?v=variantA3',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(cache => cache.addAll(CORE_URLS).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== SHELL_CACHE && k !== AUDIO_CACHE).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for audio clips so replayed clips work instantly offline.
  if (url.pathname.includes('/audio/')) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async cache => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      })
    );
    return;
  }

  // Network-first for HTML/CSS/JS so updates apply immediately while retaining offline support.
  event.respondWith(
    fetch(req).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(SHELL_CACHE).then(cache => cache.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req))
  );
});
