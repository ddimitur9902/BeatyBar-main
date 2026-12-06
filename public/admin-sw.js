/* Beauty Bar – service worker на админ панела: известия на заключения телефон.
   Push съобщението идва празно; текстът се взима от /api/push/inbox с тайния токен на това устройство. */
'use strict';
var STORE = 'bb-push';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

// панелът изпраща токена след абониране; пазим го в Cache API (service worker няма localStorage)
self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'token') {
    e.waitUntil(caches.open(STORE).then(function (c) { return c.put('/__token', new Response(e.data.token || '')); }));
  }
});
function token() {
  return caches.open(STORE).then(function (c) { return c.match('/__token'); }).then(function (r) { return r ? r.text() : ''; });
}

self.addEventListener('push', function (e) {
  e.waitUntil(token().then(function (t) {
    return fetch('/api/push/inbox?t=' + encodeURIComponent(t), { cache: 'no-store' }).then(function (r) { return r.json(); });
  }).then(function (j) {
    var list = (j && j.notices) || [];
    if (!list.length) return show({ title: 'Beauty Bar', body: 'Има промяна в графика.', bookingId: '', date: '' });
    return Promise.all(list.slice(0, 3).map(show));
  }).catch(function () {
    return show({ title: 'Beauty Bar', body: 'Има промяна в графика.', bookingId: '', date: '' });
  }));
});
function show(n) {
  return self.registration.showNotification(n.title, {
    body: n.body,
    tag: n.id || 'bb',
    icon: '/img/logo-b.jpg',
    badge: '/favicon.svg',
    data: { url: '/admin/' + (n.date ? '?d=' + n.date + (n.bookingId ? '&b=' + n.bookingId : '') : '') },
    vibrate: [80, 40, 80],
  });
}

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/admin/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (wins) {
    for (var i = 0; i < wins.length; i++) {
      if (wins[i].url.indexOf('/admin') >= 0) { wins[i].postMessage({ type: 'open', url: url }); return wins[i].focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
