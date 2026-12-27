const release = '570e14b8994b'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=570e14b8994b","favicon.svg?v=570e14b8994b","app.js?v=570e14b8994b","plan.js?v=570e14b8994b","saved.js?v=570e14b8994b","examples.js?v=570e14b8994b","engine.js?v=570e14b8994b","studio.js?v=570e14b8994b","output.js?v=570e14b8994b","desk.js?v=570e14b8994b","dictate.js?v=570e14b8994b","exports.js?v=570e14b8994b","commands.js?v=570e14b8994b","guard.js?v=570e14b8994b","style.css?v=570e14b8994b","engine.css?v=570e14b8994b","studio.css?v=570e14b8994b","output.css?v=570e14b8994b","desk.css?v=570e14b8994b","navigation.css?v=570e14b8994b","anek-bangla.woff2?v=570e14b8994b","anek-devanagari.woff2?v=570e14b8994b","anek-gujarati.woff2?v=570e14b8994b","anek-gurmukhi.woff2?v=570e14b8994b","anek-kannada.woff2?v=570e14b8994b","anek-latin.woff2?v=570e14b8994b","anek-malayalam.woff2?v=570e14b8994b","anek-odia.woff2?v=570e14b8994b","anek-tamil.woff2?v=570e14b8994b","anek-telugu.woff2?v=570e14b8994b","unbounded.woff2?v=570e14b8994b","icon-180.png?v=570e14b8994b","icon-192.png?v=570e14b8994b","icon-512.png?v=570e14b8994b","jakarta.woff2?v=570e14b8994b","mono.woff2?v=570e14b8994b","instrument.woff2?v=570e14b8994b"]).map(file=>new URL(file,shell).href)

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

