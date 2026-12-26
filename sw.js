const release = 'b0e7761f4f7a'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=b0e7761f4f7a","favicon.svg?v=b0e7761f4f7a","app.js?v=b0e7761f4f7a","plan.js?v=b0e7761f4f7a","saved.js?v=b0e7761f4f7a","examples.js?v=b0e7761f4f7a","engine.js?v=b0e7761f4f7a","studio.js?v=b0e7761f4f7a","output.js?v=b0e7761f4f7a","desk.js?v=b0e7761f4f7a","style.css?v=b0e7761f4f7a","engine.css?v=b0e7761f4f7a","studio.css?v=b0e7761f4f7a","output.css?v=b0e7761f4f7a","desk.css?v=b0e7761f4f7a","icon-180.png?v=b0e7761f4f7a","icon-192.png?v=b0e7761f4f7a","icon-512.png?v=b0e7761f4f7a","jakarta.woff2?v=b0e7761f4f7a","mono.woff2?v=b0e7761f4f7a","instrument.woff2?v=b0e7761f4f7a"]).map(file=>new URL(file,shell).href)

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

