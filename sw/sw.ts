/// <reference lib="webworker" />
// ---------------------------------------------------------------
//  Service worker (requirements 11.x). Built by vite-plugin-pwa.
//  - the app shell (HTML, scripts, styles, icons) is stored on install,
//    so the site and both menus open with no signal (11.5)
//  - the menus and other content from the backend are kept too (11.5)
//  - photos and fonts are kept as they are viewed, so the last
//    version the visitor loaded shows offline (11.5)
//  - a new version waits until the visitor taps "Refresh" (11.8, 11.9)
//  - push notifications for visitors who opt in (11.10)
// ---------------------------------------------------------------
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (string | { url: string; revision: string | null })[] };

// the install details (name, icon, address) always come from the internet: a saved old copy would install an old app
precacheAndRoute(self.__WB_MANIFEST.filter((e) => !(typeof e === 'string' ? e : e.url).endsWith('.webmanifest')));
cleanupOutdatedCaches();

// every page is the same app shell; the router inside it shows the right page
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html'), { denylist: [/^\/api\//] }));

// content published in the admin (B7): fresh when online, the last copy offline (11.5)
registerRoute(
  ({ url }) => url.pathname === '/api/site-content' && !url.searchParams.has('preview'),
  new NetworkFirst({ cacheName: 'content', networkTimeoutSeconds: 4, plugins: [new ExpirationPlugin({ maxEntries: 2 })] }),
);

// photos (the site's own and those uploaded in the admin): show the stored copy, refresh it in the background
registerRoute(
  ({ request }) => request.destination === 'image',
  new StaleWhileRevalidate({ cacheName: 'images', plugins: [new ExpirationPlugin({ maxEntries: 250, maxAgeSeconds: 60 * 60 * 24 * 30 })] }),
);

// Google Fonts
registerRoute(({ url }) => url.origin === 'https://fonts.googleapis.com', new StaleWhileRevalidate({ cacheName: 'font-css' }));
registerRoute(
  ({ url }) => url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({ cacheName: 'font-files', plugins: [new ExpirationPlugin({ maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 })] }),
);

// the page asks the new version to take over when the visitor taps "Refresh"
self.addEventListener('message', (e) => {
  if (e.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

// ---------- push notifications (11.10) ----------
// The backend sends JSON: { "title": "...", "body": "...", "url": "/catering" }
self.addEventListener('push', (e) => {
  let data: { title?: string; body?: string; url?: string } = {};
  try {
    data = e.data?.json() ?? {};
  } catch {
    data = { body: e.data?.text() };
  }
  e.waitUntil(
    self.registration.showNotification(data.title || 'Cafe Anthony', {
      body: data.body,
      icon: '/pwa/icon-192.png',
      badge: '/pwa/icon-192.png',
      data: { url: data.url || '/' },
    }),
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const to = (e.notification.data?.url as string) || '/';
  const url = /^\/(?!\/|app(\/|$))/.test(to) ? `/app${to === '/' ? '' : to}` : to; // the installed app's address
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const open = list.find((c) => 'focus' in c) as WindowClient | undefined;
      if (open) return open.navigate(url).then((c) => c?.focus());
      return self.clients.openWindow(url);
    }),
  );
});
