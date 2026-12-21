// Newest version when online, saved copy when offline.
const C = 'mwl-11', F = ['./', 'style.css', 'data.js', 'poster.js', 'city.js', 'app.js', 'vendor/three.min.js', 'vendor/display.woff2', 'vendor/text.woff2', 'manifest.webmanifest', 'icon-192.png'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))) });
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)) } return r }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
