const release = '13471251c233'
const cacheName = 'suvadu-app-' + release
const shell = new URL('./', self.location.href).href
const assets = (["manifest.webmanifest?v=13471251c233","favicon.svg?v=13471251c233","app.js?v=13471251c233","plan.js?v=13471251c233","saved.js?v=13471251c233","examples.js?v=13471251c233","engine.js?v=13471251c233","studio.js?v=13471251c233","output.js?v=13471251c233","desk.js?v=13471251c233","dictate.js?v=13471251c233","exports.js?v=13471251c233","commands.js?v=13471251c233","guard.js?v=13471251c233","work.js?v=13471251c233","style.css?v=13471251c233","engine.css?v=13471251c233","studio.css?v=13471251c233","output.css?v=13471251c233","desk.css?v=13471251c233","navigation.css?v=13471251c233","work.css?v=13471251c233","anek-bangla.woff2?v=13471251c233","anek-devanagari.woff2?v=13471251c233","anek-gujarati.woff2?v=13471251c233","anek-gurmukhi.woff2?v=13471251c233","anek-kannada.woff2?v=13471251c233","anek-latin.woff2?v=13471251c233","anek-malayalam.woff2?v=13471251c233","anek-odia.woff2?v=13471251c233","anek-tamil.woff2?v=13471251c233","anek-telugu.woff2?v=13471251c233","unbounded.woff2?v=13471251c233","icon-180.png?v=13471251c233","icon-192.png?v=13471251c233","icon-512.png?v=13471251c233","jakarta.woff2?v=13471251c233","mono.woff2?v=13471251c233","instrument.woff2?v=13471251c233"]).map(file=>new URL(file,shell).href)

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

