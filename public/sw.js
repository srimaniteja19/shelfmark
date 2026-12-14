// Shelfmark service worker: fast repeat loads and offline reading of what you've already opened.
// Signed-in pages are cached per device and wiped on sign-out (the page posts 'sm:clear').
const V = 'v1', STATIC = 'sm-static-' + V, PAGES = 'sm-pages-' + V, DATA = 'sm-data-' + V;
const PRE = ['/offline.html', '/icons/icon-192.png', '/favicon.svg'];
const MAX_PAGES = 60;

self.addEventListener('install', e => { e.waitUntil(caches.open(STATIC).then(c => c.addAll(PRE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sm-') && !k.endsWith(V)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data === 'sm:clear') e.waitUntil(Promise.all([caches.delete(PAGES), caches.delete(DATA)]));
});

async function trim(name, max) {
  const c = await caches.open(name), ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}
async function cacheFirst(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) (await caches.open(STATIC)).put(req, res.clone());
  return res;
}
async function staleWhileRevalidate(req, name) {
  const c = await caches.open(name), hit = await c.match(req);
  const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
  return hit || net;
}
async function page(req) {
  try {
    const res = await fetch(req);
    // only keep real pages, never the sign-in redirect
    if (res.ok && !res.redirected) { const c = await caches.open(PAGES); await c.put(req, res.clone()); trim(PAGES, MAX_PAGES); }
    return res;
  } catch {
    return (await caches.match(req, { ignoreSearch: true })) || caches.match('/offline.html');
  }
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/')) return;                       // always live
  if (req.mode === 'navigate') return e.respondWith(page(req));
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/') || /\.(woff2?|svg|png)$/.test(url.pathname)) return e.respondWith(cacheFirst(req));
  if (url.pathname.startsWith('/lectures/') || url.pathname === '/search-index.json') return e.respondWith(staleWhileRevalidate(req, DATA));
});
