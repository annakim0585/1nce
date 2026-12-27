// 치앙마이 2027 오프라인 캐시: 앱 화면은 네트워크 우선(새 버전 반영), 그 밖의 파일은 캐시 우선 + 뒤에서 갱신
const CACHE = 'cnx-2027-v114';
const CORE = ['./', './index.html', './firebase-sync.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || /googleapis\.com|firebaseio|identitytoolkit|securetoken|openstreetmap\.org|arcgisonline|cartocdn|maptiler|open-meteo/.test(url.host)) return; // 동기화·지도 타일·검색·날씨는 캐시하지 않음
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); return r; }) // 앱 화면은 항상 서버에 새 버전 확인
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
