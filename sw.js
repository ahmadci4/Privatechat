importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

const CACHE_NAME = 'privatechat-v4';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url;
  // Jangan cache permintaan API Firebase atau Cloudflare Worker
  if (url.includes('firebaseio.com') || url.includes('googleapis.com') || url.includes('workers.dev')) {
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const resClone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, resClone));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

firebase.initializeApp({
  apiKey: "AIzaSyBkZlhPrLWp8TJZv2JdXS43ojiDOQhpibA",
  authDomain: "private-chat-b102f.firebaseapp.com",
  databaseURL: "https://private-chat-b102f-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "private-chat-b102f",
  storageBucket: "private-chat-b102f.firebasestorage.app",
  messagingSenderId: "976028589694",
  appId: "1:976028589694:web:36cad31876802122ab822f"
});

const messaging = firebase.messaging();

// Munculkan notifikasi di HP meskipun aplikasi ditutup penuh
messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || payload.data?.title || 'Pesan Baru • NgarangApp';
  const body = payload.notification?.body || payload.data?.body || 'Ketuk untuk membuka obrolan';
  const targetUrl = payload.data?.url || '/Privatechat/index.html';
  const isCall = body.includes('Panggilan') || body.includes('Video Call');

  self.registration.showNotification(title, {
    body,
    icon: '/Privatechat/images/logo.png',
    badge: '/Privatechat/images/logo.png',
    vibrate: isCall ? [500, 200, 500, 200, 500, 200, 500] : [250, 120, 250],
    tag: isCall ? 'ngarang-call-' + Date.now() : 'ngarang-notif-' + Date.now(),
    renotify: true,
    requireInteraction: true,
    data: { url: targetUrl }
  });
});

// Buka aplikasi saat notifikasi diketuk pengguna
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/Privatechat/index.html';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes('/Privatechat') && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
