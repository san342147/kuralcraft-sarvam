const release = 'c83cfb699491'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=c83cfb699491","favicon.svg?v=c83cfb699491","app.js?v=c83cfb699491","plan.js?v=c83cfb699491","saved.js?v=c83cfb699491","examples.js?v=c83cfb699491","engine.js?v=c83cfb699491","studio.js?v=c83cfb699491","output.js?v=c83cfb699491","desk.js?v=c83cfb699491","style.css?v=c83cfb699491","engine.css?v=c83cfb699491","studio.css?v=c83cfb699491","output.css?v=c83cfb699491","desk.css?v=c83cfb699491","icon-180.png?v=c83cfb699491","icon-192.png?v=c83cfb699491","icon-512.png?v=c83cfb699491","jakarta.woff2?v=c83cfb699491","mono.woff2?v=c83cfb699491","instrument.woff2?v=c83cfb699491"]).map(file=>new URL(file,shell).href)

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([shell, ...assets])))
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('suvadu-app-') && key !== cacheName).map(key => caches.delete(key))))
  )
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  if (event.request.mode === 'navigate' && event.request.url.startsWith(shell)) {
    event.respondWith(fetch(event.request).catch(async () => await caches.match(shell) ?? Response.error()))
  } else if (assets.includes(event.request.url)) {
    event.respondWith(caches.match(event.request).then(cached => cached ?? fetch(event.request)))
  }
})

