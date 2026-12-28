const release = 'd7dbab07e672'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=d7dbab07e672","favicon.svg?v=d7dbab07e672","entry.js?v=d7dbab07e672","app.js?v=d7dbab07e672","plan.js?v=d7dbab07e672","saved.js?v=d7dbab07e672","examples.js?v=d7dbab07e672","engine.js?v=d7dbab07e672","studio.js?v=d7dbab07e672","output.js?v=d7dbab07e672","desk.js?v=d7dbab07e672","dictate.js?v=d7dbab07e672","exports.js?v=d7dbab07e672","commands.js?v=d7dbab07e672","guard.js?v=d7dbab07e672","work.js?v=d7dbab07e672","momentum.js?v=d7dbab07e672","orbit.js?v=d7dbab07e672","plan-menu.js?v=d7dbab07e672","style.css?v=d7dbab07e672","engine.css?v=d7dbab07e672","studio.css?v=d7dbab07e672","output.css?v=d7dbab07e672","desk.css?v=d7dbab07e672","navigation.css?v=d7dbab07e672","work.css?v=d7dbab07e672","orbit.css?v=d7dbab07e672","plan-menu.css?v=d7dbab07e672","layout.css?v=d7dbab07e672","composer.css?v=d7dbab07e672","results.css?v=d7dbab07e672","welcome.css?v=d7dbab07e672","desk-art.webp?v=d7dbab07e672","anek-bangla.woff2?v=d7dbab07e672","anek-devanagari.woff2?v=d7dbab07e672","anek-gujarati.woff2?v=d7dbab07e672","anek-gurmukhi.woff2?v=d7dbab07e672","anek-kannada.woff2?v=d7dbab07e672","anek-latin.woff2?v=d7dbab07e672","anek-malayalam.woff2?v=d7dbab07e672","anek-odia.woff2?v=d7dbab07e672","anek-tamil.woff2?v=d7dbab07e672","anek-telugu.woff2?v=d7dbab07e672","unbounded.woff2?v=d7dbab07e672","icon-180.png?v=d7dbab07e672","icon-192.png?v=d7dbab07e672","icon-512.png?v=d7dbab07e672","jakarta.woff2?v=d7dbab07e672","mono.woff2?v=d7dbab07e672","instrument.woff2?v=d7dbab07e672"]).map(file=>new URL(file,shell).href)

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

