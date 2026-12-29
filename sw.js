const release = '963e3bee6cfa'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=963e3bee6cfa","favicon.svg?v=963e3bee6cfa","finish.js?v=963e3bee6cfa","progress.js?v=963e3bee6cfa","entry.js?v=963e3bee6cfa","app.js?v=963e3bee6cfa","plan.js?v=963e3bee6cfa","saved.js?v=963e3bee6cfa","examples.js?v=963e3bee6cfa","engine.js?v=963e3bee6cfa","studio.js?v=963e3bee6cfa","output.js?v=963e3bee6cfa","desk.js?v=963e3bee6cfa","dictate.js?v=963e3bee6cfa","exports.js?v=963e3bee6cfa","commands.js?v=963e3bee6cfa","guard.js?v=963e3bee6cfa","work.js?v=963e3bee6cfa","momentum.js?v=963e3bee6cfa","orbit.js?v=963e3bee6cfa","plan-menu.js?v=963e3bee6cfa","style.css?v=963e3bee6cfa","engine.css?v=963e3bee6cfa","studio.css?v=963e3bee6cfa","output.css?v=963e3bee6cfa","desk.css?v=963e3bee6cfa","navigation.css?v=963e3bee6cfa","work.css?v=963e3bee6cfa","orbit.css?v=963e3bee6cfa","plan-menu.css?v=963e3bee6cfa","layout.css?v=963e3bee6cfa","composer.css?v=963e3bee6cfa","results.css?v=963e3bee6cfa","welcome.css?v=963e3bee6cfa","finish.css?v=963e3bee6cfa","polish.css?v=963e3bee6cfa","desk-art.webp?v=963e3bee6cfa","anek-bangla.woff2?v=963e3bee6cfa","anek-devanagari.woff2?v=963e3bee6cfa","anek-gujarati.woff2?v=963e3bee6cfa","anek-gurmukhi.woff2?v=963e3bee6cfa","anek-kannada.woff2?v=963e3bee6cfa","anek-latin.woff2?v=963e3bee6cfa","anek-malayalam.woff2?v=963e3bee6cfa","anek-odia.woff2?v=963e3bee6cfa","anek-tamil.woff2?v=963e3bee6cfa","anek-telugu.woff2?v=963e3bee6cfa","unbounded.woff2?v=963e3bee6cfa","icon-180.png?v=963e3bee6cfa","icon-192.png?v=963e3bee6cfa","icon-512.png?v=963e3bee6cfa","jakarta.woff2?v=963e3bee6cfa","mono.woff2?v=963e3bee6cfa","instrument.woff2?v=963e3bee6cfa"]).map(file=>new URL(file,shell).href)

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

