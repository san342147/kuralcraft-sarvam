const release = '4631c48e3e4f'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=4631c48e3e4f","favicon.svg?v=4631c48e3e4f","app.js?v=4631c48e3e4f","plan.js?v=4631c48e3e4f","saved.js?v=4631c48e3e4f","examples.js?v=4631c48e3e4f","engine.js?v=4631c48e3e4f","studio.js?v=4631c48e3e4f","output.js?v=4631c48e3e4f","desk.js?v=4631c48e3e4f","style.css?v=4631c48e3e4f","engine.css?v=4631c48e3e4f","studio.css?v=4631c48e3e4f","output.css?v=4631c48e3e4f","desk.css?v=4631c48e3e4f","icon-180.png?v=4631c48e3e4f","icon-192.png?v=4631c48e3e4f","icon-512.png?v=4631c48e3e4f","jakarta.woff2?v=4631c48e3e4f","mono.woff2?v=4631c48e3e4f","instrument.woff2?v=4631c48e3e4f"]).map(file=>new URL(file,shell).href)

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

