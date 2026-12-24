// 부영물산 앱 서비스워커 — ① 설치용(이 페이지 파일만 기억, 포털 자료는 건드리지 않음) ② 알림 받기
const C = 'by-app-v4', FILES = ['./', './manifest.webmanifest', './icon-v2-192.png', './badge-96.png', './config.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
// 포털 서버(Push.gs)가 보낸 data { title, body, tag, link }
self.addEventListener('push', e => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) { }
  const d = m.data || {};
  e.waitUntil(self.registration.showNotification(d.title || '부영물산', {
    body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag, icon: 'icon-v2-192.png', badge: 'badge-96.png', data: { link: d.link || './?app=1' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  let u; try { u = new URL(e.notification.data.link, self.registration.scope); } catch (x) { }
  if (!u || u.origin !== location.origin) u = new URL('./?app=1', self.registration.scope);
  e.waitUntil(clients.openWindow(u.href));
});
