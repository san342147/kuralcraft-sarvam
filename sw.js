const release = '9d200afaef70'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=9d200afaef70","favicon.svg?v=9d200afaef70","finish.js?v=9d200afaef70","progress.js?v=9d200afaef70","entry.js?v=9d200afaef70","app.js?v=9d200afaef70","plan.js?v=9d200afaef70","saved.js?v=9d200afaef70","examples.js?v=9d200afaef70","engine.js?v=9d200afaef70","studio.js?v=9d200afaef70","output.js?v=9d200afaef70","desk.js?v=9d200afaef70","dictate.js?v=9d200afaef70","exports.js?v=9d200afaef70","commands.js?v=9d200afaef70","guard.js?v=9d200afaef70","work.js?v=9d200afaef70","momentum.js?v=9d200afaef70","orbit.js?v=9d200afaef70","plan-menu.js?v=9d200afaef70","style.css?v=9d200afaef70","engine.css?v=9d200afaef70","studio.css?v=9d200afaef70","output.css?v=9d200afaef70","desk.css?v=9d200afaef70","navigation.css?v=9d200afaef70","work.css?v=9d200afaef70","orbit.css?v=9d200afaef70","plan-menu.css?v=9d200afaef70","layout.css?v=9d200afaef70","composer.css?v=9d200afaef70","results.css?v=9d200afaef70","welcome.css?v=9d200afaef70","finish.css?v=9d200afaef70","polish.css?v=9d200afaef70","desk-art.webp?v=9d200afaef70","anek-bangla.woff2?v=9d200afaef70","anek-devanagari.woff2?v=9d200afaef70","anek-gujarati.woff2?v=9d200afaef70","anek-gurmukhi.woff2?v=9d200afaef70","anek-kannada.woff2?v=9d200afaef70","anek-latin.woff2?v=9d200afaef70","anek-malayalam.woff2?v=9d200afaef70","anek-odia.woff2?v=9d200afaef70","anek-tamil.woff2?v=9d200afaef70","anek-telugu.woff2?v=9d200afaef70","unbounded.woff2?v=9d200afaef70","icon-180.png?v=9d200afaef70","icon-192.png?v=9d200afaef70","icon-512.png?v=9d200afaef70","jakarta.woff2?v=9d200afaef70","mono.woff2?v=9d200afaef70","instrument.woff2?v=9d200afaef70"]).map(file=>new URL(file,shell).href)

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

