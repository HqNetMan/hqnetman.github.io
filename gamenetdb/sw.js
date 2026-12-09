/* GameNetDB service worker — makes the site fast and offline-friendly.
   - static assets: cache-first (they change only with deploys)
   - data JSON: stale-while-revalidate (instant paint, fresh copy next visit)
   - navigations: network-first (always the newest shell), cache fallback
   version bump = cache bust */
"use strict";

const VER = "gdb-v6";
const STATIC = [
  "index.html",
  "assets/css/style.css",
  "assets/js/app.js",
  "assets/js/i18n.js",
  "../assets/js/config.js",
  "../assets/js/hq-submit.js",
  "../assets/hq-submit.css",
  "../assets/theme.css",
  "../assets/js/nav.js",
  "../assets/fontawesome/css/all.min.css",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VER).then((c) => c.addAll(STATIC)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VER).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // never touch third-party (fonts)

  // page navigations: network-first
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VER).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("index.html")))
    );
    return;
  }

  // data JSON: stale-while-revalidate
  if (url.pathname.includes("/data/")) {
    e.respondWith(
      caches.open(VER).then(async (c) => {
        const cached = await c.match(req);
        const net = fetch(req)
          .then((res) => { if (res.ok) c.put(req, res.clone()); return res; })
          .catch(() => cached);
        return cached || net;
      })
    );
    return;
  }

  // everything else local: cache-first
  e.respondWith(
    caches.match(req).then(
      (cached) =>
        cached ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VER).then((c) => c.put(req, copy));
          }
          return res;
        })
    )
  );
});
