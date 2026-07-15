const CACHE_NAME = 'saurabh-portfolio-v11';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/about.html',
  '/skills.html',
  '/projects.html',
  '/blog.html',
  '/blog-post.html',
  '/project-detail.html',
  '/contact.html',
  '/404.html',
  '/css/style.css',
  '/js/main.js',
  '/js/blog.js',
  '/js/contact-form.js',
  '/js/project-detail.js',
  '/assets/favicon.png',
  '/assets/profile.jpg',
  '/assets/resume.pdf',
  '/data/projects.json',
  '/manifest.json'
];

// Install Event - Pre-cache Static Assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-caching offline assets');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => {
      return self.skipWaiting();
    })
  );
});

// Activate Event - Clean Up Old Caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Clearing old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

// Fetch Event - Cache First with Network Fallback
self.addEventListener('fetch', (event) => {
  // Only handle GET requests and local/CDN requests
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Determine if it is a request we want to cache (same origin or common CDNs)
  const isSameOrigin = url.origin === self.location.origin;
  const isCDN = url.hostname.includes('unpkg.com') || 
                url.hostname.includes('jsdelivr.net') || 
                url.hostname.includes('googleapis.com') || 
                url.hostname.includes('gstatic.com');

  if (!isSameOrigin && !isCDN) return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Return cached response, but fetch update in background for local resources to keep cache fresh
        if (isSameOrigin) {
          fetch(event.request)
            .then((networkResponse) => {
              if (networkResponse.status === 200) {
                caches.open(CACHE_NAME).then((cache) => {
                  cache.put(event.request, networkResponse);
                });
              }
            })
            .catch((err) => console.log('[Service Worker] Background fetch failed: ', err));
        }
        return cachedResponse;
      }

      // If not in cache, fetch from network
      return fetch(event.request)
        .then((networkResponse) => {
          // Check if we received a valid response
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic' && !isCDN) {
            return networkResponse;
          }

          // Clone the response because it can only be consumed once
          const responseToCache = networkResponse.clone();

          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });

          return networkResponse;
        })
        .catch(() => {
          // If offline and request is for an HTML page, we can return the cached /index.html as a fallback
          if (event.request.headers.get('accept').includes('text/html')) {
            return caches.match('/index.html') || caches.match('/404.html');
          }
        });
    })
  );
});
