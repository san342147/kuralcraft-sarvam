const release = 'f9b14a04af13'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=f9b14a04af13","favicon.svg?v=f9b14a04af13","app.js?v=f9b14a04af13","plan.js?v=f9b14a04af13","saved.js?v=f9b14a04af13","examples.js?v=f9b14a04af13","engine.js?v=f9b14a04af13","studio.js?v=f9b14a04af13","output.js?v=f9b14a04af13","desk.js?v=f9b14a04af13","dictate.js?v=f9b14a04af13","exports.js?v=f9b14a04af13","commands.js?v=f9b14a04af13","guard.js?v=f9b14a04af13","style.css?v=f9b14a04af13","engine.css?v=f9b14a04af13","studio.css?v=f9b14a04af13","output.css?v=f9b14a04af13","desk.css?v=f9b14a04af13","navigation.css?v=f9b14a04af13","anek-bangla.woff2?v=f9b14a04af13","anek-devanagari.woff2?v=f9b14a04af13","anek-gujarati.woff2?v=f9b14a04af13","anek-gurmukhi.woff2?v=f9b14a04af13","anek-kannada.woff2?v=f9b14a04af13","anek-latin.woff2?v=f9b14a04af13","anek-malayalam.woff2?v=f9b14a04af13","anek-odia.woff2?v=f9b14a04af13","anek-tamil.woff2?v=f9b14a04af13","anek-telugu.woff2?v=f9b14a04af13","unbounded.woff2?v=f9b14a04af13","icon-180.png?v=f9b14a04af13","icon-192.png?v=f9b14a04af13","icon-512.png?v=f9b14a04af13","jakarta.woff2?v=f9b14a04af13","mono.woff2?v=f9b14a04af13","instrument.woff2?v=f9b14a04af13"]).map(file=>new URL(file,shell).href)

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

