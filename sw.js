const release = '5c0376850246'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=5c0376850246","favicon.svg?v=5c0376850246","app.js?v=5c0376850246","plan.js?v=5c0376850246","saved.js?v=5c0376850246","examples.js?v=5c0376850246","engine.js?v=5c0376850246","studio.js?v=5c0376850246","output.js?v=5c0376850246","desk.js?v=5c0376850246","dictate.js?v=5c0376850246","exports.js?v=5c0376850246","commands.js?v=5c0376850246","guard.js?v=5c0376850246","style.css?v=5c0376850246","engine.css?v=5c0376850246","studio.css?v=5c0376850246","output.css?v=5c0376850246","desk.css?v=5c0376850246","navigation.css?v=5c0376850246","anek-bangla.woff2?v=5c0376850246","anek-devanagari.woff2?v=5c0376850246","anek-gujarati.woff2?v=5c0376850246","anek-gurmukhi.woff2?v=5c0376850246","anek-kannada.woff2?v=5c0376850246","anek-latin.woff2?v=5c0376850246","anek-malayalam.woff2?v=5c0376850246","anek-odia.woff2?v=5c0376850246","anek-tamil.woff2?v=5c0376850246","anek-telugu.woff2?v=5c0376850246","unbounded.woff2?v=5c0376850246","icon-180.png?v=5c0376850246","icon-192.png?v=5c0376850246","icon-512.png?v=5c0376850246","jakarta.woff2?v=5c0376850246","mono.woff2?v=5c0376850246","instrument.woff2?v=5c0376850246"]).map(file=>new URL(file,shell).href)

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

