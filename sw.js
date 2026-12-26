const release = '011873c3ab9c'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=011873c3ab9c","favicon.svg?v=011873c3ab9c","app.js?v=011873c3ab9c","plan.js?v=011873c3ab9c","saved.js?v=011873c3ab9c","examples.js?v=011873c3ab9c","engine.js?v=011873c3ab9c","studio.js?v=011873c3ab9c","output.js?v=011873c3ab9c","style.css?v=011873c3ab9c","engine.css?v=011873c3ab9c","studio.css?v=011873c3ab9c","output.css?v=011873c3ab9c","icon-180.png?v=011873c3ab9c","icon-192.png?v=011873c3ab9c","icon-512.png?v=011873c3ab9c","jakarta.woff2?v=011873c3ab9c","mono.woff2?v=011873c3ab9c"]).map(file=>new URL(file,shell).href)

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

