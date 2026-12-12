/* Rojel Nigeria Limited — Admin-Only Background Push Service Worker */

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Minimal pass-through fetch handler so Chromium treats /admin as a full installable PWA
self.addEventListener('fetch', () => {});

// Background Push Handler — runs even when the Admin tab or PWA is completely closed!
self.addEventListener('push', (event) => {
  let payload = {
    title: 'Rojel Admin — New Request',
    body: 'A new consultation or inquiry was just submitted on the Rojel Nigeria website.',
    url: '/rojel-nigeria-website/admin',
    tag: 'rojel-admin-alert',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      const text = event.data.text();
      if (text) payload.body = text;
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/rojel-nigeria-website/images/rojel-logo-upscaled.png',
      badge: '/rojel-nigeria-website/images/rojel-logo-upscaled.png',
      tag: payload.tag || 'rojel-admin-alert',
      renotify: true,
      silent: false, // Uses the device's default system notification sound!
      requireInteraction: true,
      vibrate: [220, 100, 220],
      data: { url: payload.url || '/rojel-nigeria-website/admin' },
    })
  );
});

// Clicking the OS notification focuses or opens the Admin Portal
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || '/rojel-nigeria-website/admin';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes('/admin') && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
