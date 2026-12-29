const CACHE_NAME = "hny2027-family-v4";

const ASSETS = [
  "./",
  "./index.html",
  "./coutdown.mp3",
  "./Intro-Firework.mp3",
  "./firework2.wav",
  "./backgound.wav"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // โหลดทีละไฟล์เพื่อไม่ให้ล้มทั้งชุด หากบางไฟล์ยังไม่ได้อัปโหลดบน GitHub Pages
      await Promise.allSettled(
        ASSETS.map((asset) => cache.add(asset))
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // คำขอไปที่ Google Apps Script ให้ลองเน็ตก่อน ไม่แคชทับให้ข้อมูลค้าง
  if (
    url.hostname.includes("script.google.com") ||
    url.hostname.includes("script.googleusercontent.com")
  ) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (
            response &&
            response.status === 200 &&
            event.request.method === "GET"
          ) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});