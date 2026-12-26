const release = '3585afb6f21e'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=3585afb6f21e","favicon.svg?v=3585afb6f21e","app.js?v=3585afb6f21e","plan.js?v=3585afb6f21e","saved.js?v=3585afb6f21e","examples.js?v=3585afb6f21e","engine.js?v=3585afb6f21e","studio.js?v=3585afb6f21e","output.js?v=3585afb6f21e","desk.js?v=3585afb6f21e","style.css?v=3585afb6f21e","engine.css?v=3585afb6f21e","studio.css?v=3585afb6f21e","output.css?v=3585afb6f21e","desk.css?v=3585afb6f21e","icon-180.png?v=3585afb6f21e","icon-192.png?v=3585afb6f21e","icon-512.png?v=3585afb6f21e","jakarta.woff2?v=3585afb6f21e","mono.woff2?v=3585afb6f21e","instrument.woff2?v=3585afb6f21e"]).map(file=>new URL(file,shell).href)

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

