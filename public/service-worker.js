// service-worker.js
// Manual Service Worker for the Offline Notes App.
// Handles: install, activate, and fetch events for offline caching.

// ─── Cache Configuration ────────────────────────────────────────────────────
const CACHE_NAME = 'notes-app-cache-v1';

// List of static assets to pre-cache during service worker installation
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/src/main.jsx',
  '/src/App.jsx',
  '/src/db.js',
  '/src/App.css',
  '/src/index.css',
];

// ─── Install Event ───────────────────────────────────────────────────────────
// Triggered when service worker is installed for the first time.
// Pre-caches all static assets so the app works offline immediately.
self.addEventListener('install', (event) => {
  console.log('[ServiceWorker] Install event fired');

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[ServiceWorker] Pre-caching static assets');
      // addAll fetches and caches all listed URLs
      return cache.addAll(STATIC_ASSETS);
    })
  );

  // Force the new service worker to activate immediately (skip waiting)
  self.skipWaiting();
});

// ─── Activate Event ──────────────────────────────────────────────────────────
// Triggered after install. Used to clean up old caches from previous versions.
self.addEventListener('activate', (event) => {
  console.log('[ServiceWorker] Activate event fired');

  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME) // Find old caches
          .map((name) => {
            console.log('[ServiceWorker] Deleting old cache:', name);
            return caches.delete(name); // Delete old caches
          })
      );
    })
  );

  // Take control of all open pages immediately (don't wait for reload)
  self.clients.claim();
});

// ─── Fetch Event ─────────────────────────────────────────────────────────────
// Intercepts all network requests made by the app.
// Strategy: Cache First — serve from cache if available, else fetch from network.
self.addEventListener('fetch', (event) => {
  // Only handle GET requests (POST/PUT etc. are not cacheable)
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // ✅ Cache HIT — return cached version (works offline)
        console.log('[ServiceWorker] Serving from cache:', event.request.url);
        return cachedResponse;
      }

      // ❌ Cache MISS — fetch from network and cache the response
      console.log('[ServiceWorker] Fetching from network:', event.request.url);
      return fetch(event.request)
        .then((networkResponse) => {
          // Clone the response (it can only be consumed once)
          const responseToCache = networkResponse.clone();

          caches.open(CACHE_NAME).then((cache) => {
            // Store the fetched response in cache for future offline use
            cache.put(event.request, responseToCache);
          });

          return networkResponse;
        })
        .catch(() => {
          // Network failed and no cache — show offline fallback for HTML requests
          if (event.request.destination === 'document') {
            return caches.match('/index.html');
          }
        });
    })
  );
});
