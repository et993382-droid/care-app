/* 희망메디케어 서비스워커.
   - 화면 뼈대와 데이터는 첫 방문 때 저장해 두어 오프라인에서도 열립니다.
   - HTML·data/*.js는 네트워크를 먼저 시도합니다(분기 갱신이 바로 반영되도록).
   - 배포할 때마다 VERSION을 package.json 버전과 같이 올리세요(tests/validate-pwa.mjs가 확인). */
var VERSION = 'hopemedicare-2026.4.0';
var SHELL = [
  "./",
  "index.html",
  "privacy.html",
  "manifest.webmanifest",
  "assets/favicon.svg",
  "assets/apple-touch-icon.png",
  "src/styles.css",
  "data/meta.js",
  "data/policies.js",
  "data/checklists.js",
  "data/quarterly.js",
  "src/app.js",
  "src/pwa.js",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/icon-maskable-512.png"
];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(VERSION).then(function (cache) { return cache.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('hopemedicare-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function networkFirst(request) {
  return fetch(request).then(function (response) {
    var copy = response.clone();
    caches.open(VERSION).then(function (cache) { cache.put(request, copy); });
    return response;
  }).catch(function () {
    return caches.match(request).then(function (hit) { return hit || caches.match('index.html'); });
  });
}

function staleWhileRevalidate(request) {
  return caches.match(request).then(function (hit) {
    var fetched = fetch(request).then(function (response) {
      var copy = response.clone();
      caches.open(VERSION).then(function (cache) { cache.put(request, copy); });
      return response;
    }).catch(function () { return hit; });
    return hit || fetched;
  });
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' || /\/data\/[^/]+\.js$/.test(url.pathname)) {
    event.respondWith(networkFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});
