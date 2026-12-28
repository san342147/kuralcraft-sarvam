const release = 'a1b07801df4f'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=a1b07801df4f","favicon.svg?v=a1b07801df4f","entry.js?v=a1b07801df4f","app.js?v=a1b07801df4f","plan.js?v=a1b07801df4f","saved.js?v=a1b07801df4f","examples.js?v=a1b07801df4f","engine.js?v=a1b07801df4f","studio.js?v=a1b07801df4f","output.js?v=a1b07801df4f","desk.js?v=a1b07801df4f","dictate.js?v=a1b07801df4f","exports.js?v=a1b07801df4f","commands.js?v=a1b07801df4f","guard.js?v=a1b07801df4f","work.js?v=a1b07801df4f","momentum.js?v=a1b07801df4f","orbit.js?v=a1b07801df4f","plan-menu.js?v=a1b07801df4f","style.css?v=a1b07801df4f","engine.css?v=a1b07801df4f","studio.css?v=a1b07801df4f","output.css?v=a1b07801df4f","desk.css?v=a1b07801df4f","navigation.css?v=a1b07801df4f","work.css?v=a1b07801df4f","orbit.css?v=a1b07801df4f","plan-menu.css?v=a1b07801df4f","layout.css?v=a1b07801df4f","composer.css?v=a1b07801df4f","results.css?v=a1b07801df4f","welcome.css?v=a1b07801df4f","study.webp?v=a1b07801df4f","anek-bangla.woff2?v=a1b07801df4f","anek-devanagari.woff2?v=a1b07801df4f","anek-gujarati.woff2?v=a1b07801df4f","anek-gurmukhi.woff2?v=a1b07801df4f","anek-kannada.woff2?v=a1b07801df4f","anek-latin.woff2?v=a1b07801df4f","anek-malayalam.woff2?v=a1b07801df4f","anek-odia.woff2?v=a1b07801df4f","anek-tamil.woff2?v=a1b07801df4f","anek-telugu.woff2?v=a1b07801df4f","unbounded.woff2?v=a1b07801df4f","icon-180.png?v=a1b07801df4f","icon-192.png?v=a1b07801df4f","icon-512.png?v=a1b07801df4f","jakarta.woff2?v=a1b07801df4f","mono.woff2?v=a1b07801df4f","instrument.woff2?v=a1b07801df4f"]).map(file=>new URL(file,shell).href)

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

