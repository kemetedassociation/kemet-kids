// Service worker Kemet Kids : l'application s'ouvre même sans réseau.
// VERSION et PRECACHE sont remplacés à la construction par scripts/sw.mjs.
const VERSION = 'my7l9eu6'
const PRECACHE = ["/_headers","/kemet-kids/apercus/p03.jpg","/kemet-kids/apercus/p04.jpg","/kemet-kids/apercus/p05.jpg","/kemet-kids/apercus/p06.jpg","/kemet-kids/apercus/p07.jpg","/kemet-kids/apercus/p08.jpg","/kemet-kids/apercus/p09.jpg","/kemet-kids/apercus/p10.jpg","/kemet-kids/apercus/p11.jpg","/kemet-kids/apercus/p12.jpg","/kemet-kids/apercus/p13.jpg","/kemet-kids/apercus/p14.jpg","/kemet-kids/apercus/p15.jpg","/kemet-kids/apercus/p16.jpg","/kemet-kids/apple-touch-icon.png","/kemet-kids/assets/index-DHEN2MCM.css","/kemet-kids/assets/index-Dcie6eOj.js","/kemet-kids/coloriages/p01-mini.png","/kemet-kids/coloriages/p01.png","/kemet-kids/coloriages/p02-mini.png","/kemet-kids/coloriages/p02.png","/kemet-kids/couverture.jpg","/kemet-kids/favicon.png","/kemet-kids/icone-192.png","/kemet-kids/icone-512.png","/kemet-kids/img/cheikh-anta-diop.jpg","/kemet-kids/img/crayons.jpg","/kemet-kids/img/enfants.jpg","/kemet-kids/img/globe.jpg","/kemet-kids/img/livre-ouvert.jpg","/kemet-kids/img/mansa-moussa.jpg","/kemet-kids/img/nefertiti.jpg","/kemet-kids/img/nelson-mandela.jpg","/kemet-kids/img/reine-nzinga.jpg","/kemet-kids/img/thomas-sankara.jpg","/kemet-kids/img/wangari-maathai.jpg","/kemet-kids/img/yaa-asantewaa.jpg","/kemet-kids/index.html","/kemet-kids/logo.png","/kemet-kids/manifest.webmanifest"]
const CACHE = 'kk-' + VERSION

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((cles) => Promise.all(cles.filter((k) => k.startsWith('kk-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  // comptes, paiements, contenus protégés : toujours le réseau
  if (url.hostname.endsWith('supabase.co') || url.hostname.endsWith('stripe.com')) return

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/kemet-kids/index.html')))
    return
  }
  const memeSite = url.origin === location.origin
  const polices = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com'
  if (!memeSite && !polices) return
  // fichiers statiques : réponse immédiate depuis le cache, mise à jour en arrière-plan
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const enCache = await c.match(req, { ignoreSearch: url.pathname.startsWith('/kemet-kids/audio/') })
      const reseau = fetch(req)
        .then((r) => {
          if (r.ok && (r.type === 'basic' || r.type === 'cors')) c.put(req, r.clone())
          return r
        })
        .catch(() => enCache)
      return enCache || reseau
    }),
  )
})
