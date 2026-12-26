const release = '4c1bb9e942d0'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=4c1bb9e942d0","favicon.svg?v=4c1bb9e942d0","app.js?v=4c1bb9e942d0","plan.js?v=4c1bb9e942d0","saved.js?v=4c1bb9e942d0","examples.js?v=4c1bb9e942d0","engine.js?v=4c1bb9e942d0","studio.js?v=4c1bb9e942d0","output.js?v=4c1bb9e942d0","style.css?v=4c1bb9e942d0","engine.css?v=4c1bb9e942d0","studio.css?v=4c1bb9e942d0","output.css?v=4c1bb9e942d0","icon-180.png?v=4c1bb9e942d0","icon-192.png?v=4c1bb9e942d0","icon-512.png?v=4c1bb9e942d0","jakarta.woff2?v=4c1bb9e942d0","mono.woff2?v=4c1bb9e942d0","instrument.woff2?v=4c1bb9e942d0"]).map(file=>new URL(file,shell).href)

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

