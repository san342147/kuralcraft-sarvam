const release = '32dd92216467'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=32dd92216467","favicon.svg?v=32dd92216467","app.js?v=32dd92216467","plan.js?v=32dd92216467","saved.js?v=32dd92216467","examples.js?v=32dd92216467","engine.js?v=32dd92216467","studio.js?v=32dd92216467","output.js?v=32dd92216467","style.css?v=32dd92216467","engine.css?v=32dd92216467","studio.css?v=32dd92216467","output.css?v=32dd92216467","icon-180.png?v=32dd92216467","icon-192.png?v=32dd92216467","icon-512.png?v=32dd92216467","jakarta.woff2?v=32dd92216467","mono.woff2?v=32dd92216467","instrument.woff2?v=32dd92216467"]).map(file=>new URL(file,shell).href)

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

