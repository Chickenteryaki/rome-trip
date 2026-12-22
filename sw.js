// Offline support for Italy 27: the page and its data come from the network when there is signal
// (so updates show up), and from this cache when there isn't. Images and libraries come from the cache first.
const V = 'italy27-v7';
const CORE = ['./', 'manifest.webmanifest', 'data/rome.json', 'data/europe.json', 'data/photos.json', 'data/pickup.json', 'data/heights.json',
  'img/relief/eu.webp', 'img/relief/reg-l.webp', 'img/relief/reg-d.webp', 'https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js'];
const EXTRA = ['data/naples.json', 'data/london.json', 'data/a1.json', 'data/bld-rome.json', 'data/bld-nap.json', 'img/relief/rome.webp', 'img/relief/nap2.webp', 'img/relief/vez.webp',
  'img/trevi.webp', 'img/colosseum.webp', 'img/lungomare.webp', 'img/stpeters.webp', 'img/pincio.webp', 'img/vesuvius.webp'];

self.addEventListener('install', e => {
  // ask the site for each file, so a new version never saves an old copy the browser still had
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
// what the last version had saved moves across first, so an update on weak signal never loses the Naples map or the photos
const move = async () => {
  const c = await caches.open(V), have = new Set((await c.keys()).map(r => r.url));
  for (const k of await caches.keys()) {
    if (k === V || !/^(italy27|roma27|rome27)/.test(k)) continue;
    const o = await caches.open(k);
    await Promise.all((await o.keys()).filter(r => !have.has(r.url) && !/\.html$/.test(r.url)).map(r => o.match(r).then(m => m && c.put(r, m)).catch(() => {})));
    await caches.delete(k);
  }
};
self.addEventListener('activate', e => { e.waitUntil(move().catch(() => {}).then(() => self.clients.claim()).then(() => { extras() })) });
// the rest is saved once the page is up, so nothing waits for these. Whatever is already saved is skipped
const extras = () => caches.open(V).then(async c => {
  const have = new Set((await c.keys()).map(r => r.url)), add = u => have.has(new URL(u, location).href) ? 0 : c.add(u).catch(() => {});
  await Promise.all(EXTRA.map(add));
  // small photo thumbnails, so the place cards still have pictures offline
  await fetch('data/photos.json').then(r => r.json()).then(j => Promise.all(Object.values(j).map(p => p && p.t ? add(p.t) : 0))).catch(() => {});
});
self.addEventListener('message', e => { if (e.data === 'extras') e.waitUntil(extras()) });

const wait = ms => new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms));
let OFF = 0; // when the network last let us down: for a little while after that the saved data is used straight away
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname === 'api.open-meteo.com') return;
  // the group's plans are live: never answer them from the cache
  if (/\.(firebaseio\.com|firebasedatabase\.app)$/.test(u.hostname)) return;
  const page = r.mode === 'navigate', fresh = page || (u.origin === location.origin && /\.(json|html|webmanifest)$|\/$/.test(u.pathname));
  if (fresh) {
    const saved = caches.match(r, { ignoreSearch: true }).then(m => m || (page ? caches.match('./') : undefined));
    const keep = res => e.waitUntil(caches.open(V).then(c => c.put(r, res)).catch(() => {}));
    // with a saved copy to fall back on, wait for the whole answer and not just its first line: on one bar the rest can take a minute.
    // A slow answer is still saved when it arrives, ready for next time. Map data hardly ever changes, so it gets less time than the page
    const net = fetch(r).then(async res => {
      if (res.status >= 500) throw new Error(res.status);
      if (!res.ok) return res;
      if (!await saved) { keep(res.clone()); return res }
      const b = await res.blob(), copy = () => new Response(b, { headers: { 'content-type': res.headers.get('content-type') || '' } });
      keep(copy()); return copy();
    });
    e.waitUntil(net.catch(() => {}));
    e.respondWith(saved.then(m => !m ? net : !page && Date.now() - OFF < 20000 ? m
      : Promise.race([net, wait(page ? 2000 : 900)]).catch(() => { OFF = Date.now(); return m })));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(V).then(x => x.put(r, c)).catch(() => {}) }
    return res;
  })));
});
