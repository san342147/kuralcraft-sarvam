const release = '91f9e014981b'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=91f9e014981b","favicon.svg?v=91f9e014981b","app.js?v=91f9e014981b","plan.js?v=91f9e014981b","saved.js?v=91f9e014981b","examples.js?v=91f9e014981b","engine.js?v=91f9e014981b","studio.js?v=91f9e014981b","output.js?v=91f9e014981b","desk.js?v=91f9e014981b","dictate.js?v=91f9e014981b","exports.js?v=91f9e014981b","style.css?v=91f9e014981b","engine.css?v=91f9e014981b","studio.css?v=91f9e014981b","output.css?v=91f9e014981b","desk.css?v=91f9e014981b","icon-180.png?v=91f9e014981b","icon-192.png?v=91f9e014981b","icon-512.png?v=91f9e014981b","jakarta.woff2?v=91f9e014981b","mono.woff2?v=91f9e014981b","instrument.woff2?v=91f9e014981b"]).map(file=>new URL(file,shell).href)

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

