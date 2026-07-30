/**
 * Hebrew Python Lens — Service Worker
 * 
 * Caching strategy:
 * - App shell (HTML): Network-first with cache fallback
 * - Static assets (JS, CSS, fonts): Cache-first (immutable)
 * - Monaco Editor: Cache-first (large asset, versioned)
 * - Everything else: Network-only
 */

const CACHE_NAME = 'hpl-v1'
const STATIC_ASSETS = [
  '/',
  '/index.html',
]

// Install: pre-cache app shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(STATIC_ASSETS)
    })
  )
  // Activate immediately without waiting for page reload
  self.skipWaiting()
})

// Activate: clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      )
    })
  )
  // Take control of all pages immediately
  self.clients.claim()
})

// Fetch: network-first for HTML, cache-first for assets
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)

  // Only handle same-origin requests
  if (url.origin !== self.location.origin) return

  // Static assets (JS, CSS, fonts): cache-first
  if (
    url.pathname.startsWith('/assets/') ||
    url.pathname.endsWith('.woff2') ||
    url.pathname.endsWith('.woff') ||
    url.pathname.endsWith('.ttf') ||
    url.pathname.endsWith('.css')
  ) {
    event.respondWith(
      caches.match(event.request).then(cached => {
        return cached || fetch(event.request).then(response => {
          return caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, response.clone())
            return response
          })
        })
      })
    )
    return
  }

  // HTML / main pages: network-first with cache fallback
  if (url.pathname === '/' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          return caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, response.clone())
            return response
          })
        })
        .catch(() => caches.match(event.request))
    )
    return
  }

  // Default: network-only
  event.respondWith(fetch(event.request))
})
