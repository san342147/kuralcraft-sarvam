const release = 'b39d28d55516'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=b39d28d55516","favicon.svg?v=b39d28d55516","finish.js?v=b39d28d55516","progress.js?v=b39d28d55516","entry.js?v=b39d28d55516","app.js?v=b39d28d55516","plan.js?v=b39d28d55516","saved.js?v=b39d28d55516","examples.js?v=b39d28d55516","engine.js?v=b39d28d55516","studio.js?v=b39d28d55516","output.js?v=b39d28d55516","desk.js?v=b39d28d55516","dictate.js?v=b39d28d55516","exports.js?v=b39d28d55516","commands.js?v=b39d28d55516","guard.js?v=b39d28d55516","work.js?v=b39d28d55516","momentum.js?v=b39d28d55516","orbit.js?v=b39d28d55516","plan-menu.js?v=b39d28d55516","style.css?v=b39d28d55516","engine.css?v=b39d28d55516","studio.css?v=b39d28d55516","output.css?v=b39d28d55516","desk.css?v=b39d28d55516","navigation.css?v=b39d28d55516","work.css?v=b39d28d55516","orbit.css?v=b39d28d55516","plan-menu.css?v=b39d28d55516","layout.css?v=b39d28d55516","composer.css?v=b39d28d55516","results.css?v=b39d28d55516","welcome.css?v=b39d28d55516","finish.css?v=b39d28d55516","polish.css?v=b39d28d55516","desk-art.webp?v=b39d28d55516","anek-bangla.woff2?v=b39d28d55516","anek-devanagari.woff2?v=b39d28d55516","anek-gujarati.woff2?v=b39d28d55516","anek-gurmukhi.woff2?v=b39d28d55516","anek-kannada.woff2?v=b39d28d55516","anek-latin.woff2?v=b39d28d55516","anek-malayalam.woff2?v=b39d28d55516","anek-odia.woff2?v=b39d28d55516","anek-tamil.woff2?v=b39d28d55516","anek-telugu.woff2?v=b39d28d55516","unbounded.woff2?v=b39d28d55516","icon-180.png?v=b39d28d55516","icon-192.png?v=b39d28d55516","icon-512.png?v=b39d28d55516","jakarta.woff2?v=b39d28d55516","mono.woff2?v=b39d28d55516","instrument.woff2?v=b39d28d55516"]).map(file=>new URL(file,shell).href)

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

