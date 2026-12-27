const release = 'd1d26da1baff'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=d1d26da1baff","favicon.svg?v=d1d26da1baff","app.js?v=d1d26da1baff","plan.js?v=d1d26da1baff","saved.js?v=d1d26da1baff","examples.js?v=d1d26da1baff","engine.js?v=d1d26da1baff","studio.js?v=d1d26da1baff","output.js?v=d1d26da1baff","desk.js?v=d1d26da1baff","dictate.js?v=d1d26da1baff","exports.js?v=d1d26da1baff","commands.js?v=d1d26da1baff","guard.js?v=d1d26da1baff","work.js?v=d1d26da1baff","momentum.js?v=d1d26da1baff","orbit.js?v=d1d26da1baff","style.css?v=d1d26da1baff","engine.css?v=d1d26da1baff","studio.css?v=d1d26da1baff","output.css?v=d1d26da1baff","desk.css?v=d1d26da1baff","navigation.css?v=d1d26da1baff","work.css?v=d1d26da1baff","orbit.css?v=d1d26da1baff","anek-bangla.woff2?v=d1d26da1baff","anek-devanagari.woff2?v=d1d26da1baff","anek-gujarati.woff2?v=d1d26da1baff","anek-gurmukhi.woff2?v=d1d26da1baff","anek-kannada.woff2?v=d1d26da1baff","anek-latin.woff2?v=d1d26da1baff","anek-malayalam.woff2?v=d1d26da1baff","anek-odia.woff2?v=d1d26da1baff","anek-tamil.woff2?v=d1d26da1baff","anek-telugu.woff2?v=d1d26da1baff","unbounded.woff2?v=d1d26da1baff","icon-180.png?v=d1d26da1baff","icon-192.png?v=d1d26da1baff","icon-512.png?v=d1d26da1baff","jakarta.woff2?v=d1d26da1baff","mono.woff2?v=d1d26da1baff","instrument.woff2?v=d1d26da1baff"]).map(file=>new URL(file,shell).href)

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([shell, ...assets.filter(url=>!url.includes('/anek-')||url.includes('anek-latin'))])).then(()=>self.skipWaiting()))
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('suvadu-app-') && key !== cacheName).map(key => caches.delete(key)))).then(()=>self.clients.claim())
  )
})

self.addEventListener('fetch', event => {
  if(event.request.method==='POST' && event.request.url===shell+'share'){
    event.respondWith((async()=>{
      const form=await event.request.formData()
      const text=['title','text','url'].map(k=>form.get(k)).filter(Boolean).join('\n').slice(0,3000)
      return Response.redirect(shell+'#share='+encodeURIComponent(text),303)
    })())
    return
  }
  if (event.request.method !== 'GET') return
  if (event.request.mode === 'navigate' && event.request.url.startsWith(shell)) {
    event.respondWith(fetch(event.request).catch(async () => await caches.match(shell) ?? Response.error()))
  } else if (assets.includes(event.request.url)) {
    event.respondWith(fetch(event.request).catch(async()=>await caches.match(event.request) ?? Response.error()))
  }
})

