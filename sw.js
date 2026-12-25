// Offline play. Fresh files win when online; the saved copy steps in when the
// network is slow or missing.
const CACHE = 'whipem-v1';
const FILES = ['./', 'manifest.webmanifest', 'js/main.js', 'js/sim.js', 'js/art.js', 'js/audio.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('whipem-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = () => cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(r => {
      if (r.ok && !r.redirected) cache.put(e.request.url.split('?')[0], r.clone());
      return r;
    });
    fresh.catch(() => {});
    const slow = new Promise(res => setTimeout(res, 2500));
    try {
      return (await Promise.race([fresh, slow])) || (await saved()) || (await fresh);
    } catch {
      return (await saved()) || Response.error();
    }
  })());
});
