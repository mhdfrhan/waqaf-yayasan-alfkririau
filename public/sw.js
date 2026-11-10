const CACHE_NAME = 'waqaf-alfikri-pwa-v1';
const PRECACHE_URLS = [
    '/offline.html',
    '/manifest.webmanifest',
    '/assets/logo.webp',
    '/favicon.svg',
    '/apple-touch-icon.png',
    '/pwa-icon-192.svg',
    '/pwa-icon-512.svg',
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(CACHE_NAME)
            .then((cache) => cache.addAll(PRECACHE_URLS))
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key !== CACHE_NAME)
                        .map((oldKey) => caches.delete(oldKey)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

self.addEventListener('fetch', (event) => {
    const { request } = event;

    if (request.method !== 'GET') {
        return;
    }

    const url = new URL(request.url);

    // Skip cross-origin requests and Vite HMR / dev server ports
    if (url.origin !== self.location.origin) {
        return;
    }

    // HTML document navigations: Network-First with offline.html fallback
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).catch(async () => {
                const cachedOffline = await caches.match('/offline.html');
                return (
                    cachedOffline ||
                    new Response('Offline', {
                        status: 503,
                        headers: { 'Content-Type': 'text/plain' },
                    })
                );
            }),
        );
        return;
    }

    // Inertia JSON requests: always Network-First so page props stay fresh
    if (request.headers.get('X-Inertia')) {
        return;
    }

    // Static assets (/build/assets/*, /assets/*, icons, fonts): Stale-While-Revalidate
    const isStaticAsset =
        url.pathname.startsWith('/build/assets/') ||
        url.pathname.startsWith('/assets/') ||
        url.pathname.endsWith('.woff2') ||
        url.pathname.endsWith('.woff') ||
        url.pathname.endsWith('.webp') ||
        url.pathname.endsWith('.png') ||
        url.pathname.endsWith('.svg');

    if (isStaticAsset) {
        event.respondWith(
            caches.open(CACHE_NAME).then(async (cache) => {
                const cachedResponse = await cache.match(request);
                const networkPromise = fetch(request)
                    .then((networkResponse) => {
                        if (networkResponse && networkResponse.status === 200) {
                            cache.put(request, networkResponse.clone());
                        }
                        return networkResponse;
                    })
                    .catch(() => cachedResponse);

                return cachedResponse || networkPromise;
            }),
        );
    }
});
