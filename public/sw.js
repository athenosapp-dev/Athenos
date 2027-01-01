// Aplikacja działa offline po pierwszym uruchomieniu (kafelki map nie są buforowane)
const CACHE = 'athenos-v1'

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      const page = await fetch('./', { cache: 'reload' })
      const html = await page.clone().text()
      const assets = [...html.matchAll(/(?:src|href)="([^"]*assets\/[^"]+)"/g)].map((m) => m[1])
      await cache.put('./', page)
      await cache.addAll([...assets, 'logo.svg', 'manifest.webmanifest', 'icon-192.png'])
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return

  const store = (response) => {
    if (response.ok) {
      const copy = response.clone()
      event.waitUntil(caches.open(CACHE).then((c) => c.put(request.mode === 'navigate' ? './' : request, copy)))
    }
    return response
  }

  if (request.url.includes('/assets/')) {
    // pliki z hashem w nazwie się nie zmieniają
    event.respondWith(caches.match(request).then((hit) => hit ?? fetch(request).then(store)))
  } else {
    event.respondWith(
      fetch(request)
        .then(store)
        .catch(() => caches.match(request.mode === 'navigate' ? './' : request).then((hit) => hit ?? Response.error())),
    )
  }
})
