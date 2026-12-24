// Keeps the app working without a connection. Raise V here and in index.html with every release.
const V = 17, C = 'mwl-' + V, F = ['./', `style.css?v=${V}`, `data.js?v=${V}`, `app.js?v=${V}`, 'vendor/inter.woff2', 'manifest.webmanifest', 'icon-192.png'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'no-cache' }))))) });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => clients.claim())));
// A file that carries its version opens from the saved copy at once and is checked again behind it.
// Everything else comes from the network, and from the saved copy when there is none or it takes more than 3 seconds.
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const fixed = u.searchParams.has('v'), net = fetch(r.url, { cache: 'no-cache' }).then(a => { if (a.ok) { const k = a.clone(); caches.open(C).then(c => c.put(r, k)) } return a });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => { const mine = await (await caches.open(C)).match(r, { ignoreSearch: !fixed }); if (!mine) return net; if (fixed) return mine; return Promise.race([net, new Promise(ok => setTimeout(ok, 3000, mine))]).catch(() => mine) })())
});
