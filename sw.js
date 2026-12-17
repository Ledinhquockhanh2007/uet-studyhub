const CACHE_NAME = "uet-studyhub-v4";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./schedule.html",
  "./manifest.webmanifest",
  "./assets/style.css",
  "./assets/app.js",
  "./assets/schedule.js",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./csdl/index.html",
  "./csdl/csdl-engine.js",
  "./csdl/stage-01.html",
  "./csdl/stage-02.html",
  "./csdl/stage-03.html",
  "./csdl/stage-04.html",
  "./csdl/stage-05.html",
  "./csdl/stage-06.html",
  "./dsa/index.html",
  "./dsa/week-10.html",
  "./dsa/week-10.js",
  "./dsa/dsa-exam-engine.js",
  "./dsa/hash.html",
  "./dsa/graphs.html",
  "./dsa/mst-dijkstra.html",
  "./dsa/foundations-review.html",
  "./vldc2/index.html",
  "./xstk/index.html",
  "./xstk/handbook.html",
  "./xstk/traps.html",
  "./xstk/week-01.html",
  "./xstk/week-01.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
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
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          if (req.mode === "navigate") return caches.match("./index.html");
          return new Response("Offline", { status: 503, statusText: "Offline" });
        })
      )
  );
});
