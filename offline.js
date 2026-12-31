"use strict";
const base = new URL(self.registration.scope);
const cacheName = "botany-garden-demo-v1:" + base.pathname;
self.addEventListener("install", (e) => e.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  const req = event.request,
    url = new URL(req.url);
  if (
    req.method !== "GET" ||
    url.origin !== base.origin ||
    !url.pathname.startsWith(base.pathname) ||
    url.search
  )
    return;
  event.respondWith(
    (async () => {
      const saved = await caches.match(req, { cacheName, ignoreVary: true }).catch(() => undefined);
      try {
        const res = await fetch(req);
        return !res.ok && saved ? saved : res;
      } catch (err) {
        if (saved) return saved;
        throw err;
      }
    })(),
  );
});
