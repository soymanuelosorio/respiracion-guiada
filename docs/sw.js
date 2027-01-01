/* Guarda la app en el teléfono para que abra sin conexión.
   Pide primero la versión publicada y usa la copia guardada si no hay red. Sube VERSION cada vez que publiques un cambio de la app. */
var VERSION = 'fib-v6';
var SHELL = ['./', 'config.js', 'tecnicas.js', 'biblioteca.js', 'biblioteca.css', 'manifest.webmanifest', 'icons/icon-192.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('fib-') === 0 && k !== VERSION; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Con conexión manda la versión publicada; la copia guardada entra si la red falla o tarda. */
var WAIT_MS = 2000;
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  var key = req.mode === 'navigate' ? './' : req;
  e.respondWith(caches.open(VERSION).then(function (cache) {
    return cache.match(key, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req.url, { cache: 'no-cache' }).then(function (res) {
        if (res.ok && !res.redirected) cache.put(key, res.clone());
        return res;
      });
      if (!hit) return net;
      e.waitUntil(net.catch(function () {}));
      return new Promise(function (resolve) {
        var timer = setTimeout(function () { resolve(hit); }, WAIT_MS);
        net.then(function (res) { clearTimeout(timer); resolve(res.ok ? res : hit); },
          function () { clearTimeout(timer); resolve(hit); });
      });
    });
  }));
});
