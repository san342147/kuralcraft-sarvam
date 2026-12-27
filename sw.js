const release = '622ec8826237'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=622ec8826237","favicon.svg?v=622ec8826237","app.js?v=622ec8826237","plan.js?v=622ec8826237","saved.js?v=622ec8826237","examples.js?v=622ec8826237","engine.js?v=622ec8826237","studio.js?v=622ec8826237","output.js?v=622ec8826237","desk.js?v=622ec8826237","dictate.js?v=622ec8826237","exports.js?v=622ec8826237","commands.js?v=622ec8826237","guard.js?v=622ec8826237","work.js?v=622ec8826237","style.css?v=622ec8826237","engine.css?v=622ec8826237","studio.css?v=622ec8826237","output.css?v=622ec8826237","desk.css?v=622ec8826237","navigation.css?v=622ec8826237","work.css?v=622ec8826237","anek-bangla.woff2?v=622ec8826237","anek-devanagari.woff2?v=622ec8826237","anek-gujarati.woff2?v=622ec8826237","anek-gurmukhi.woff2?v=622ec8826237","anek-kannada.woff2?v=622ec8826237","anek-latin.woff2?v=622ec8826237","anek-malayalam.woff2?v=622ec8826237","anek-odia.woff2?v=622ec8826237","anek-tamil.woff2?v=622ec8826237","anek-telugu.woff2?v=622ec8826237","unbounded.woff2?v=622ec8826237","icon-180.png?v=622ec8826237","icon-192.png?v=622ec8826237","icon-512.png?v=622ec8826237","jakarta.woff2?v=622ec8826237","mono.woff2?v=622ec8826237","instrument.woff2?v=622ec8826237"]).map(file=>new URL(file,shell).href)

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

