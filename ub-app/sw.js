/* Ultimate Body Blueprint service worker. Local preview only.
   - HTML navigations: network first (so a new build is always picked up when online), cache only as offline fallback.
   - Hashed build assets: cache first (immutable filenames).
   - New builds replace the whole cache; old caches are deleted. The page offers a reload when a new worker takes over. */
const BUILD = 'c7298ba19734';
const CACHE = 'ubb-' + BUILD;
const PRECACHE = ["./app.html","art/body-all.webp","art/body-heart.webp","art/body-lungs.webp","art/body-lymph.webp","art/body-muscles.webp","art/body-nerves.webp","art/body-skeleton.webp","assets/Body-BTEs38_m.js","assets/Explore-DE5Kb7-O.js","assets/OrbitControls-CQgnwAkz.js","assets/body3d-iGSU6KeM.js","assets/dotbody-BYRupYAd.js","assets/index-ClyAe-eh.css","assets/index-Cpl76j3Y.js","body/body.bin","body/body.json","brand-shield-final-portrait.png","brand-shield-final.png","brand-shield.png","fonts/archivo-latin.woff2","fonts/fonts.css","fonts/inter-latin.woff2","icon-192.png","icon-512.png","icon.svg","manifest.webmanifest","muscles/assisted-pullup-thumb.webp","muscles/assisted-pullup.webp","muscles/back-ext-thumb.webp","muscles/back-ext.webp","muscles/bench-press-thumb.webp","muscles/bench-press.webp","muscles/bent-row-thumb.webp","muscles/bent-row.webp","muscles/calf-raise-thumb.webp","muscles/calf-raise.webp","muscles/crunch-thumb.webp","muscles/crunch.webp","muscles/db-bench-thumb.webp","muscles/db-bench.webp","muscles/db-curl-thumb.webp","muscles/db-curl.webp","muscles/db-tri-ext-thumb.webp","muscles/db-tri-ext.webp","muscles/deadlift-thumb.webp","muscles/deadlift.webp","muscles/farmers-carry-thumb.webp","muscles/farmers-carry.webp","muscles/goblet-squat-thumb.webp","muscles/goblet-squat.webp","muscles/hip-thrust-thumb.webp","muscles/hip-thrust.webp","muscles/incline-pushup-thumb.webp","muscles/incline-pushup.webp","muscles/lat-pulldown-thumb.webp","muscles/lat-pulldown.webp","muscles/lateral-raise-thumb.webp","muscles/lateral-raise.webp","muscles/leg-press-thumb.webp","muscles/leg-press.webp","muscles/lunge-thumb.webp","muscles/lunge.webp","muscles/overhead-press-thumb.webp","muscles/overhead-press.webp","muscles/plank-thumb.webp","muscles/plank.webp","muscles/pressdown-thumb.webp","muscles/pressdown.webp","muscles/pullup-thumb.webp","muscles/pullup.webp","muscles/pushup-thumb.webp","muscles/pushup.webp","muscles/rdl-thumb.webp","muscles/rdl.webp","muscles/seated-row-thumb.webp","muscles/seated-row.webp","muscles/squat-thumb.webp","muscles/squat.webp","preview.html"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(Array.isArray(PRECACHE) ? PRECACHE : [])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('ubb-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'build-id') e.source && e.source.postMessage({ buildId: BUILD }); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // video (the shield fly-in): let the browser fetch it itself; iPhones need real ranged responses to play it
  if (req.headers.has('range') || url.pathname.endsWith('.mp4')) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req, { cache: 'no-store' }).then(res => {
      if (res.ok && url.pathname.endsWith('app.html')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./app.html', copy)); }
      return res;
    }).catch(() => caches.match('./app.html').then(r => r || new Response('Offline and not cached yet.', { status: 503 }))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok && !url.pathname.endsWith('sw.js')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
