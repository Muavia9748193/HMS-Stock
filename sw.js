// =====================================
// 📱 HMS - Service Worker (Offline Support)
// =====================================

const CACHE_NAME = 'hms-cache-v1';
const urlsToCache = [
    'index.html',
    'style.css',
    'app.js',
    'manifest.json'
];

// Install Event — Cache files
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('✅ HMS Cache opened');
                return cache.addAll(urlsToCache);
            })
            .catch(err => {
                console.log('❌ Cache addAll error:', err);
            })
    );
});

// Activate Event — Clean old caches
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(name => {
                    if (name !== CACHE_NAME) {
                        return caches.delete(name);
                    }
                })
            );
        })
    );
});

// Fetch Event — Serve from cache or network
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) {
                    return response;
                }
                return fetch(event.request).catch(() => {
                    // Offline fallback
                    return new Response('Offline - Please check your connection', {
                        status: 503,
                        statusText: 'Service Unavailable'
                    });
                });
            })
    );
});