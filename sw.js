const release = '34b406b195b2'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=34b406b195b2","favicon.svg?v=34b406b195b2","progress.js?v=34b406b195b2","entry.js?v=34b406b195b2","app.js?v=34b406b195b2","plan.js?v=34b406b195b2","saved.js?v=34b406b195b2","examples.js?v=34b406b195b2","engine.js?v=34b406b195b2","studio.js?v=34b406b195b2","output.js?v=34b406b195b2","desk.js?v=34b406b195b2","dictate.js?v=34b406b195b2","exports.js?v=34b406b195b2","commands.js?v=34b406b195b2","guard.js?v=34b406b195b2","work.js?v=34b406b195b2","momentum.js?v=34b406b195b2","orbit.js?v=34b406b195b2","plan-menu.js?v=34b406b195b2","style.css?v=34b406b195b2","engine.css?v=34b406b195b2","studio.css?v=34b406b195b2","output.css?v=34b406b195b2","desk.css?v=34b406b195b2","navigation.css?v=34b406b195b2","work.css?v=34b406b195b2","orbit.css?v=34b406b195b2","plan-menu.css?v=34b406b195b2","layout.css?v=34b406b195b2","composer.css?v=34b406b195b2","results.css?v=34b406b195b2","welcome.css?v=34b406b195b2","desk-art.webp?v=34b406b195b2","anek-bangla.woff2?v=34b406b195b2","anek-devanagari.woff2?v=34b406b195b2","anek-gujarati.woff2?v=34b406b195b2","anek-gurmukhi.woff2?v=34b406b195b2","anek-kannada.woff2?v=34b406b195b2","anek-latin.woff2?v=34b406b195b2","anek-malayalam.woff2?v=34b406b195b2","anek-odia.woff2?v=34b406b195b2","anek-tamil.woff2?v=34b406b195b2","anek-telugu.woff2?v=34b406b195b2","unbounded.woff2?v=34b406b195b2","icon-180.png?v=34b406b195b2","icon-192.png?v=34b406b195b2","icon-512.png?v=34b406b195b2","jakarta.woff2?v=34b406b195b2","mono.woff2?v=34b406b195b2","instrument.woff2?v=34b406b195b2"]).map(file=>new URL(file,shell).href)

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

