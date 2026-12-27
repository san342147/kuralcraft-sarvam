const release = '2fb9e3233cdf'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=2fb9e3233cdf","favicon.svg?v=2fb9e3233cdf","app.js?v=2fb9e3233cdf","plan.js?v=2fb9e3233cdf","saved.js?v=2fb9e3233cdf","examples.js?v=2fb9e3233cdf","engine.js?v=2fb9e3233cdf","studio.js?v=2fb9e3233cdf","output.js?v=2fb9e3233cdf","desk.js?v=2fb9e3233cdf","dictate.js?v=2fb9e3233cdf","exports.js?v=2fb9e3233cdf","commands.js?v=2fb9e3233cdf","guard.js?v=2fb9e3233cdf","work.js?v=2fb9e3233cdf","momentum.js?v=2fb9e3233cdf","orbit.js?v=2fb9e3233cdf","plan-menu.js?v=2fb9e3233cdf","style.css?v=2fb9e3233cdf","engine.css?v=2fb9e3233cdf","studio.css?v=2fb9e3233cdf","output.css?v=2fb9e3233cdf","desk.css?v=2fb9e3233cdf","navigation.css?v=2fb9e3233cdf","work.css?v=2fb9e3233cdf","orbit.css?v=2fb9e3233cdf","plan-menu.css?v=2fb9e3233cdf","layout.css?v=2fb9e3233cdf","composer.css?v=2fb9e3233cdf","results.css?v=2fb9e3233cdf","anek-bangla.woff2?v=2fb9e3233cdf","anek-devanagari.woff2?v=2fb9e3233cdf","anek-gujarati.woff2?v=2fb9e3233cdf","anek-gurmukhi.woff2?v=2fb9e3233cdf","anek-kannada.woff2?v=2fb9e3233cdf","anek-latin.woff2?v=2fb9e3233cdf","anek-malayalam.woff2?v=2fb9e3233cdf","anek-odia.woff2?v=2fb9e3233cdf","anek-tamil.woff2?v=2fb9e3233cdf","anek-telugu.woff2?v=2fb9e3233cdf","unbounded.woff2?v=2fb9e3233cdf","icon-180.png?v=2fb9e3233cdf","icon-192.png?v=2fb9e3233cdf","icon-512.png?v=2fb9e3233cdf","jakarta.woff2?v=2fb9e3233cdf","mono.woff2?v=2fb9e3233cdf","instrument.woff2?v=2fb9e3233cdf"]).map(file=>new URL(file,shell).href)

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

