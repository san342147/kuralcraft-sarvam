const release = '52cb559e216d'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=52cb559e216d","favicon.svg?v=52cb559e216d","app.js?v=52cb559e216d","plan.js?v=52cb559e216d","saved.js?v=52cb559e216d","examples.js?v=52cb559e216d","engine.js?v=52cb559e216d","studio.js?v=52cb559e216d","output.js?v=52cb559e216d","desk.js?v=52cb559e216d","dictate.js?v=52cb559e216d","exports.js?v=52cb559e216d","style.css?v=52cb559e216d","engine.css?v=52cb559e216d","studio.css?v=52cb559e216d","output.css?v=52cb559e216d","desk.css?v=52cb559e216d","icon-180.png?v=52cb559e216d","icon-192.png?v=52cb559e216d","icon-512.png?v=52cb559e216d","jakarta.woff2?v=52cb559e216d","mono.woff2?v=52cb559e216d","instrument.woff2?v=52cb559e216d"]).map(file=>new URL(file,shell).href)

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

