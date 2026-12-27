const release = '1c70386298b4'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=1c70386298b4","favicon.svg?v=1c70386298b4","app.js?v=1c70386298b4","plan.js?v=1c70386298b4","saved.js?v=1c70386298b4","examples.js?v=1c70386298b4","engine.js?v=1c70386298b4","studio.js?v=1c70386298b4","output.js?v=1c70386298b4","desk.js?v=1c70386298b4","dictate.js?v=1c70386298b4","exports.js?v=1c70386298b4","commands.js?v=1c70386298b4","guard.js?v=1c70386298b4","work.js?v=1c70386298b4","style.css?v=1c70386298b4","engine.css?v=1c70386298b4","studio.css?v=1c70386298b4","output.css?v=1c70386298b4","desk.css?v=1c70386298b4","navigation.css?v=1c70386298b4","work.css?v=1c70386298b4","anek-bangla.woff2?v=1c70386298b4","anek-devanagari.woff2?v=1c70386298b4","anek-gujarati.woff2?v=1c70386298b4","anek-gurmukhi.woff2?v=1c70386298b4","anek-kannada.woff2?v=1c70386298b4","anek-latin.woff2?v=1c70386298b4","anek-malayalam.woff2?v=1c70386298b4","anek-odia.woff2?v=1c70386298b4","anek-tamil.woff2?v=1c70386298b4","anek-telugu.woff2?v=1c70386298b4","unbounded.woff2?v=1c70386298b4","icon-180.png?v=1c70386298b4","icon-192.png?v=1c70386298b4","icon-512.png?v=1c70386298b4","jakarta.woff2?v=1c70386298b4","mono.woff2?v=1c70386298b4","instrument.woff2?v=1c70386298b4"]).map(file=>new URL(file,shell).href)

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

