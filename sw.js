const release = 'be06b4c7e534'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=be06b4c7e534","favicon.svg?v=be06b4c7e534","app.js?v=be06b4c7e534","plan.js?v=be06b4c7e534","saved.js?v=be06b4c7e534","examples.js?v=be06b4c7e534","engine.js?v=be06b4c7e534","studio.js?v=be06b4c7e534","output.js?v=be06b4c7e534","desk.js?v=be06b4c7e534","dictate.js?v=be06b4c7e534","exports.js?v=be06b4c7e534","commands.js?v=be06b4c7e534","guard.js?v=be06b4c7e534","work.js?v=be06b4c7e534","momentum.js?v=be06b4c7e534","orbit.js?v=be06b4c7e534","plan-menu.js?v=be06b4c7e534","style.css?v=be06b4c7e534","engine.css?v=be06b4c7e534","studio.css?v=be06b4c7e534","output.css?v=be06b4c7e534","desk.css?v=be06b4c7e534","navigation.css?v=be06b4c7e534","work.css?v=be06b4c7e534","orbit.css?v=be06b4c7e534","plan-menu.css?v=be06b4c7e534","layout.css?v=be06b4c7e534","composer.css?v=be06b4c7e534","results.css?v=be06b4c7e534","anek-bangla.woff2?v=be06b4c7e534","anek-devanagari.woff2?v=be06b4c7e534","anek-gujarati.woff2?v=be06b4c7e534","anek-gurmukhi.woff2?v=be06b4c7e534","anek-kannada.woff2?v=be06b4c7e534","anek-latin.woff2?v=be06b4c7e534","anek-malayalam.woff2?v=be06b4c7e534","anek-odia.woff2?v=be06b4c7e534","anek-tamil.woff2?v=be06b4c7e534","anek-telugu.woff2?v=be06b4c7e534","unbounded.woff2?v=be06b4c7e534","icon-180.png?v=be06b4c7e534","icon-192.png?v=be06b4c7e534","icon-512.png?v=be06b4c7e534","jakarta.woff2?v=be06b4c7e534","mono.woff2?v=be06b4c7e534","instrument.woff2?v=be06b4c7e534"]).map(file=>new URL(file,shell).href)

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

