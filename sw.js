/* Offline cache. Bump VERSION whenever any file changes so installed copies update. */
var VERSION = "flightsim-v1";
var SHELL = ["./", "index.html", "three.min.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function save(req, res) { if (res && (res.ok || res.type === "opaque")) { var c = res.clone(); caches.open(VERSION).then(function (x) { x.put(req, c); }); } return res; }
self.addEventListener("fetch", function (e) {
  var req = e.request; if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (req.mode === "navigate" || url.pathname.endsWith("/index.html")) {
    // page: network first so updates arrive, saved copy when offline
    e.respondWith(fetch(req, { cache: "no-cache" }).then(function (r) { return save(req, r); }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (h) { return h || caches.match("index.html"); });
    }));
    return;
  }
  // engine, icons, fonts: saved copy first, fetch and keep anything new
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (h) {
    return h || fetch(req).then(function (r) { return save(req, r); });
  }));
});
