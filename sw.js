const release = 'dc120b7bd016'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=dc120b7bd016","favicon.svg?v=dc120b7bd016","finish.js?v=dc120b7bd016","progress.js?v=dc120b7bd016","entry.js?v=dc120b7bd016","app.js?v=dc120b7bd016","plan.js?v=dc120b7bd016","saved.js?v=dc120b7bd016","examples.js?v=dc120b7bd016","engine.js?v=dc120b7bd016","studio.js?v=dc120b7bd016","output.js?v=dc120b7bd016","desk.js?v=dc120b7bd016","dictate.js?v=dc120b7bd016","exports.js?v=dc120b7bd016","commands.js?v=dc120b7bd016","guard.js?v=dc120b7bd016","work.js?v=dc120b7bd016","momentum.js?v=dc120b7bd016","orbit.js?v=dc120b7bd016","plan-menu.js?v=dc120b7bd016","style.css?v=dc120b7bd016","engine.css?v=dc120b7bd016","studio.css?v=dc120b7bd016","output.css?v=dc120b7bd016","desk.css?v=dc120b7bd016","navigation.css?v=dc120b7bd016","work.css?v=dc120b7bd016","orbit.css?v=dc120b7bd016","plan-menu.css?v=dc120b7bd016","layout.css?v=dc120b7bd016","composer.css?v=dc120b7bd016","results.css?v=dc120b7bd016","welcome.css?v=dc120b7bd016","finish.css?v=dc120b7bd016","polish.css?v=dc120b7bd016","desk-art.webp?v=dc120b7bd016","anek-bangla.woff2?v=dc120b7bd016","anek-devanagari.woff2?v=dc120b7bd016","anek-gujarati.woff2?v=dc120b7bd016","anek-gurmukhi.woff2?v=dc120b7bd016","anek-kannada.woff2?v=dc120b7bd016","anek-latin.woff2?v=dc120b7bd016","anek-malayalam.woff2?v=dc120b7bd016","anek-odia.woff2?v=dc120b7bd016","anek-tamil.woff2?v=dc120b7bd016","anek-telugu.woff2?v=dc120b7bd016","unbounded.woff2?v=dc120b7bd016","icon-180.png?v=dc120b7bd016","icon-192.png?v=dc120b7bd016","icon-512.png?v=dc120b7bd016","jakarta.woff2?v=dc120b7bd016","mono.woff2?v=dc120b7bd016","instrument.woff2?v=dc120b7bd016"]).map(file=>new URL(file,shell).href)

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

