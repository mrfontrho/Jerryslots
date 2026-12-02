/* Jerry Has Bills service worker (generated at build time from src/sw-template.js). */
const VERSION = '__VERSION__';
const CACHE = `jerry-has-bills-${VERSION}`;
const PRECACHE = __PRECACHE__;

// Install: download the whole game so it plays offline, then take over right away.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

// Activate: drop older versions and control open pages (the page reloads itself when idle).
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('jerry-has-bills-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Fetch: everything comes from the cache first (instant, works offline), then the network.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.url.endsWith('/sw.js') || req.url.includes('version.json')) return;
  // When Jerry Met Sandy lives under sandy/ with its own service worker.
  if (new URL(req.url).pathname.includes('/sandy/')) return;
  if (req.mode === 'navigate') {
    event.respondWith(caches.match('./', { cacheName: CACHE }).then((hit) => hit || fetch(req)));
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })),
  );
});
