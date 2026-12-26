const release = '0199539ef15e'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=0199539ef15e","favicon.svg?v=0199539ef15e","app.js?v=0199539ef15e","plan.js?v=0199539ef15e","saved.js?v=0199539ef15e","examples.js?v=0199539ef15e","engine.js?v=0199539ef15e","studio.js?v=0199539ef15e","output.js?v=0199539ef15e","style.css?v=0199539ef15e","engine.css?v=0199539ef15e","studio.css?v=0199539ef15e","output.css?v=0199539ef15e","icon-180.png?v=0199539ef15e","icon-192.png?v=0199539ef15e","icon-512.png?v=0199539ef15e","jakarta.woff2?v=0199539ef15e","mono.woff2?v=0199539ef15e","instrument.woff2?v=0199539ef15e"]).map(file=>new URL(file,shell).href)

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

