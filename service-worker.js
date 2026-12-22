
const CACHE_NAME = "wordly-cache-v2";

const APP_FILES = [
  "/",
  "/index.html",
  "/style.css",
  "/script.js",
  "/supabase.js",
  "/auth.js",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/data/words-az.js",
  "/data/words-en.js"
];

// Faylları əvvəlcədən keşə əlavə et
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      await Promise.all(
        APP_FILES.map(async (file) => {
          try {
            const response = await fetch(file);

            if (response.ok) {
              await cache.put(file, response);
            }
          } catch (error) {
            console.log("Fayl keşə əlavə edilmədi:", file);
          }
        })
      );

      await self.skipWaiting();
    })()
  );
});

// Köhnə keşləri təmizlə
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();

      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith("wordly-cache-") && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );

      await self.clients.claim();
    })()
  );
});

// İnternet varsa yenilənmiş faylı al,
// internet yoxdursa keşdəki fayldan istifadə et
self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Yalnız Wordly saytının öz fayllarını keşlə
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);

        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }

        return response;
      } catch (error) {
        const cachedResponse = await caches.match(request);

        if (cachedResponse) {
          return cachedResponse;
        }

        // Offline olduqda ana səhifəni aç
        if (request.mode === "navigate") {
          const offlinePage = await caches.match("/index.html");

          if (offlinePage) return offlinePage;
        }

        return new Response("İnternet bağlantısı yoxdur.", {
          status: 503,
          headers: {
            "Content-Type": "text/plain; charset=utf-8"
          }
        });
      }
    })()
  );
});
