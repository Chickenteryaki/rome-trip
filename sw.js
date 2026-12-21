// Offline support for Italy 27: the page and its data come from the network when there is signal
// (so updates show up), and from this cache when there isn't. Images and libraries come from the cache first.
const V = 'italy27-v6';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'data/rome.json', 'data/europe.json', 'data/photos.json', 'data/pickup.json',
  'img/relief/eu.webp', 'img/relief/reg-l.webp', 'img/relief/reg-d.webp', 'https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js'];
const EXTRA = ['data/naples.json', 'data/london.json', 'data/a1.json', 'data/bld-rome.json', 'data/bld-nap.json', 'img/relief/rome.webp', 'img/relief/nap2.webp', 'img/relief/vez.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(() => caches.open(V)).then(c => Promise.all([
      ...EXTRA.map(u => c.add(u).catch(() => {})),
      // small photo thumbnails, so the place cards still have pictures offline
      fetch('data/photos.json').then(r => r.json()).then(j => Promise.all(Object.values(j).map(p => p && p.t ? c.add(p.t).catch(() => {}) : null))).catch(() => {})
    ])));
});
const timeout = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('slow')), ms); p.then(v => { clearTimeout(t); res(v) }, e => { clearTimeout(t); rej(e) }) });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname === 'api.open-meteo.com') return;
  // the group's plans are live: never answer them from the cache
  if (/\.(firebaseio\.com|firebasedatabase\.app)$/.test(u.hostname)) return;
  const fresh = r.mode === 'navigate' || (u.origin === location.origin && /\.(json|html|webmanifest)$|\/$/.test(u.pathname));
  if (fresh) {
    e.respondWith(timeout(fetch(r), 4000).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)) } return res })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(V).then(x => x.put(r, c)) }
    return res;
  })));
});
