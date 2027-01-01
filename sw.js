// 부영물산 앱 서비스워커 — ① 설치용(이 페이지 파일만 기억, 포털 자료는 건드리지 않음) ② 알림 받기
const C = 'by-app-v13', FILES = ['./', './manifest.webmanifest', './icon-v2-192.png', './badge-96.png', './logo.png', './config.js', './cam.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // 저장해 둔 것을 바로 보여 주고(빠르게), 새 파일은 뒤에서 받아 다음에 씀
  const k = new URL(e.request.url); k.search = '';
  const net = fetch(e.request).then(r => { if (!r.ok) return r; const c = r.clone(); return caches.open(C).then(x => x.put(k.href, c)).then(() => r); });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(h => { return h || net; }));
});
// 포털 서버(Push.gs)가 보낸 data { title, body, tag, link }
self.addEventListener('push', e => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) { }
  const d = m.data || {}, id = String(d.tag || '').replace(/^(apvr?|ntc)-/, '');   // 누르면 바로 그 문서·공지가 열리게
  if (/[?&]go=/.test(d.link || '') && id && !/[?&]id=/.test(d.link)) d.link += '&id=' + encodeURIComponent(id);
  e.waitUntil(self.registration.showNotification(d.title || '부영물산', {
    body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag, icon: 'icon-v2-192.png', badge: 'badge-96.png', data: { link: d.link || './?app=1' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  let u; try { u = new URL(e.notification.data.link, self.registration.scope); } catch (x) { }
  if (!u || u.origin !== location.origin) u = new URL('./?app=1', self.registration.scope);
  // 앱이 이미 열려 있으면 다시 열지 않고 그 화면으로 이동 (바로 뜸)
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => {
    const w = L.find(c => c.url.startsWith(self.registration.scope) && /[?&]app=1/.test(c.url)), go = u.searchParams.get('go');
    if (w && !/iPhone|iPad|Macintosh/.test(navigator.userAgent)) { if (go) w.postMessage({ go: go, id: u.searchParams.get('id') || '' }); return w.focus(); }
    return clients.openWindow(u.href);
  }));
});
