const release = '445baa083b5f'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=445baa083b5f","favicon.svg?v=445baa083b5f","app.js?v=445baa083b5f","plan.js?v=445baa083b5f","saved.js?v=445baa083b5f","examples.js?v=445baa083b5f","engine.js?v=445baa083b5f","studio.js?v=445baa083b5f","output.js?v=445baa083b5f","style.css?v=445baa083b5f","engine.css?v=445baa083b5f","studio.css?v=445baa083b5f","output.css?v=445baa083b5f","icon-180.png?v=445baa083b5f","icon-192.png?v=445baa083b5f","icon-512.png?v=445baa083b5f","jakarta.woff2?v=445baa083b5f","mono.woff2?v=445baa083b5f"]).map(file=>new URL(file,shell).href)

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

