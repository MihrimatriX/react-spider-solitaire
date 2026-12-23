/* Offline play. vite.config.ts fills in the two placeholders at build time. */
const PREFIX = "spider-solitaire-";
const CACHE = PREFIX + "%VERSION%";
const FONTS = PREFIX + "fonts";
const FILES = ["%FILES%"];
/** Files are the same for everyone; without this a `Vary: Origin` header makes cached scripts miss. */
const MATCH = { ignoreVary: true };

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  // Other sites can share this origin (github.io), so only touch our own caches.
  const isStale = (key) => key.startsWith(PREFIX) && key !== CACHE && key !== FONTS;
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter(isStale).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (request.mode === "navigate") {
    // Fresh page when online, so a deploy shows up at once; every route is the same index.html.
    event.respondWith(fetch(request).catch(() => caches.match("./", MATCH)));
  } else if (url.origin === self.location.origin) {
    event.respondWith(caches.match(request, MATCH).then((hit) => hit ?? fetch(request)));
  } else if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(
      caches.open(FONTS).then(async (cache) => {
        const hit = await cache.match(request, MATCH);
        if (hit) return hit;
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      }),
    );
  }
});
