/* Guarda la app en el teléfono para que abra sin conexión.
   Pide primero la versión publicada y usa la copia guardada si no hay red. Sube VERSION cada vez que publiques un cambio de la app. */
var VERSION = 'fib-v28';
var SHELL = ['./', 'config.js', 'voz.js', 'voz-1.mp3', 'audio.js', 'extras.js', 'tecnicas.js', 'biblioteca.js', 'biblioteca.css', 'home.css', 'home.js', 'app.css', 'app.js', 'sonido.css', 'sonido.js', 'manifest.webmanifest', 'icons/ondaliento-192.png', 'icons/ondaliento.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});

/* Las páginas publicadas hasta fib-v6 no saben recargarse solas: si venimos de una de esas copias,
   este service worker recarga las pantallas abiertas para que nadie se quede viendo la versión vieja. */
var LEGACY = /^fib-v[1-6]$/;
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    var old = keys.filter(function (k) { return k.indexOf('fib-') === 0 && k !== VERSION; });
    var legacy = old.some(function (k) { return LEGACY.test(k); });
    return Promise.all(old.map(function (k) { return caches.delete(k); }))
      .then(function () { return self.clients.claim(); })
      .then(function () {
        if (!legacy) return;
        /* Sin devolver la promesa: navegar espera a que termine la activación. */
        self.clients.matchAll({ type: 'window' }).then(function (list) {
          list.forEach(function (c) { if (c.navigate) c.navigate(c.url).catch(function () {}); });
        });
      });
  }));
});

/* Con conexión manda la versión publicada; la copia guardada entra si la red falla o tarda. */
var WAIT_MS = 5000;
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  var key = req.mode === 'navigate' ? './' : req;
  e.respondWith(caches.open(VERSION).then(function (cache) {
    return cache.match(key, { ignoreSearch: true }).then(function (hit) {
      /* la voz grabada no cambia dentro de una versión (si se regraba, cambia de nombre): sin esperar a la red */
      if (hit && /\/voz-\d+\.mp3$/.test(req.url)) return hit;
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
