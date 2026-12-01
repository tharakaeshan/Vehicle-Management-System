
/*
 * SMARTVEHICLE 2.0
 * FINAL PWA SERVICE WORKER
 */

const CACHE_NAME = "smartvehicle-static-v2";

const APP_ASSETS = [
    "./offline.html",
    "./manifest.webmanifest",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(CACHE_NAME);

            await cache.addAll(APP_ASSETS);

            await self.skipWaiting();
        })()
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        (async () => {
            const keys = await caches.keys();

            await Promise.all(
                keys
                    .filter(key =>
                        key.startsWith("smartvehicle-static-") &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            );

            await self.clients.claim();
        })()
    );
});

self.addEventListener("fetch", event => {
    const request = event.request;

    // Only handle page navigation
    if (request.mode !== "navigate") {
        return;
    }

    const url = new URL(request.url);

    // Do not intercept external requests
    if (url.origin !== self.location.origin) {
        return;
    }

    event.respondWith(
        (async () => {
            try {
                // Always prefer latest online content
                const response = await fetch(request);

                return response;
            } catch (error) {
                // Offline fallback
                const cache = await caches.open(CACHE_NAME);

                const offlinePage =
                    await cache.match("./offline.html");

                return offlinePage || Response.error();
            }
        })()
    );
});
