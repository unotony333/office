/* 手機通知：沒開網頁也能收到的那一小段。只管顯示通知和點了以後打開哪裡，不碰網路，也不存資料 */
self.addEventListener('install', function (e) { e.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = {}; try { d = (e.data && e.data.json()) || {}; } catch (x) { d = {}; }
  // 收到了一定要顯示，不然瀏覽器會把通知的權限收回去
  var o = { body: d.b || (d.t ? '' : '請打開看看'), icon: 'icon-192.png', badge: 'badge.png', lang: 'zh-Hant', data: { go: d.g || '' } };
  if (d.n) { o.tag = d.n; o.renotify = true; }
  e.waitUntil(self.registration.showNotification(d.t || '有新的通知', o));
});
self.addEventListener('notificationclick', function (e) {
  var home = new URL(self.registration.scope), go = String((e.notification.data || {}).go || ''); if (!/^[a-z]{1,12}$/.test(go)) go = '';
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    var w = l.filter(function (c) { return new URL(c.url).pathname === home.pathname; })[0];
    if (!w) return self.clients.openWindow(home.href + (go ? '#go=' + go : ''));
    return Promise.resolve(w.focus()).then(function () { w.postMessage({ go: go }); });
  }));
});
