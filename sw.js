const release = '1cd85167bee3'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=1cd85167bee3","favicon.svg?v=1cd85167bee3","progress.js?v=1cd85167bee3","entry.js?v=1cd85167bee3","app.js?v=1cd85167bee3","plan.js?v=1cd85167bee3","saved.js?v=1cd85167bee3","examples.js?v=1cd85167bee3","engine.js?v=1cd85167bee3","studio.js?v=1cd85167bee3","output.js?v=1cd85167bee3","desk.js?v=1cd85167bee3","dictate.js?v=1cd85167bee3","exports.js?v=1cd85167bee3","commands.js?v=1cd85167bee3","guard.js?v=1cd85167bee3","work.js?v=1cd85167bee3","momentum.js?v=1cd85167bee3","orbit.js?v=1cd85167bee3","plan-menu.js?v=1cd85167bee3","style.css?v=1cd85167bee3","engine.css?v=1cd85167bee3","studio.css?v=1cd85167bee3","output.css?v=1cd85167bee3","desk.css?v=1cd85167bee3","navigation.css?v=1cd85167bee3","work.css?v=1cd85167bee3","orbit.css?v=1cd85167bee3","plan-menu.css?v=1cd85167bee3","layout.css?v=1cd85167bee3","composer.css?v=1cd85167bee3","results.css?v=1cd85167bee3","welcome.css?v=1cd85167bee3","desk-art.webp?v=1cd85167bee3","anek-bangla.woff2?v=1cd85167bee3","anek-devanagari.woff2?v=1cd85167bee3","anek-gujarati.woff2?v=1cd85167bee3","anek-gurmukhi.woff2?v=1cd85167bee3","anek-kannada.woff2?v=1cd85167bee3","anek-latin.woff2?v=1cd85167bee3","anek-malayalam.woff2?v=1cd85167bee3","anek-odia.woff2?v=1cd85167bee3","anek-tamil.woff2?v=1cd85167bee3","anek-telugu.woff2?v=1cd85167bee3","unbounded.woff2?v=1cd85167bee3","icon-180.png?v=1cd85167bee3","icon-192.png?v=1cd85167bee3","icon-512.png?v=1cd85167bee3","jakarta.woff2?v=1cd85167bee3","mono.woff2?v=1cd85167bee3","instrument.woff2?v=1cd85167bee3"]).map(file=>new URL(file,shell).href)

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

