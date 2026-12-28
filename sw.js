// Keeps the app working without a connection. Raise V here and in index.html with every release, or phones keep the version they have.
const V = 24, C = 'mwl-' + V, F = ['./', `style.css?v=${V}`, `data.js?v=${V}`, `dice.js?v=${V}`, `app.js?v=${V}`, 'vendor/inter.woff2', 'manifest.webmanifest', 'icon-192.png'];
const same = async a => a.ok && (await a.clone().text()).includes('?v=' + V); // the page of this version, not of the one before or after it
addEventListener('install', e => {
  skipWaiting(); e.waitUntil((async () => {
    const got = await Promise.all(F.map(async u => [u, await fetch(new Request(u, { cache: 'no-cache' }))])); if (!await same(got[0][1]) || got.some(([, a]) => !a.ok)) throw new Error('This version is not all there yet');
    const c = await caches.open(C); await Promise.all(got.map(([u, a]) => c.put(u, a)))
  })())
});
// only this app's own copies: other apps on the same address keep theirs
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mwl-') && n !== C).map(n => caches.delete(n)))).then(() => clients.claim())));
// All files of a version are saved together, so the app opens from its saved copy at once, on a slow line or when the site is down too. Each file is checked again behind it.
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const page = r.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname), key = page ? './' : r;
  const net = fetch(r.url, { cache: 'no-cache' }).then(async a => { if (page ? await same(a) : a.ok) await (await caches.open(C)).put(key, a.clone()); return a });
  e.waitUntil(net.catch(() => {})); e.respondWith(caches.open(C).then(c => c.match(key, { ignoreVary: true })).then(mine => mine || net))
});
