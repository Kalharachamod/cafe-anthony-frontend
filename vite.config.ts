import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * localhost is shared by every project run on this PC. A service worker left by
 * another project (e.g. "Evo AI") keeps showing that project. When the browser
 * checks that worker for updates, answer with a worker that removes itself,
 * clears its stored files and reloads the open tabs, so Cafe Anthony loads.
 * Matched by the browser's "Service-Worker: script" header (any file name) or by common
 * worker names. Dev: all. Preview: all except our own /sw.js.
 */
const STALE_SW = ['/sw.js', '/service-worker.js', '/serviceworker.js', '/serviceWorker.js', '/firebase-messaging-sw.js', '/ngsw-worker.js', '/workbox-sw.js', '/registerSW.js', '/dev-sw.js'];
const KILL_SW = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
})()));`;
function removeStaleWorkers(): Plugin {
  const handler = (keepOwn: boolean): Connect.NextHandleFunction => (req, res, next) => {
    const r = req as { url?: string; headers?: Record<string, string | string[] | undefined> };
    const path = (r.url ?? '').split('?')[0];
    // browsers send "Service-Worker: script" when installing or update-checking a worker,
    // so this catches a leftover worker whatever its file name
    const isWorkerFetch = r.headers?.['service-worker'] === 'script';
    if (!isWorkerFetch && !STALE_SW.includes(path)) return next();
    if (keepOwn && path === '/sw.js') return next();
    res.setHeader('Content-Type', 'application/javascript');
    res.setHeader('Cache-Control', 'no-store');
    res.end(KILL_SW);
  };
  return {
    name: 'remove-stale-service-workers',
    configureServer: (server) => void server.middlewares.use(handler(false)),
    configurePreviewServer: (server) => void server.middlewares.use(handler(true)),
  };
}

/**
 * Phone testing without hosting (npm run phone): the preview server also forwards the backend's
 * addresses, so a phone needs only ONE https address (from a Cloudflare tunnel) for both.
 * The Origin header is dropped on the way, so the backend sees it as its own request.
 */
const BACKEND = process.env.BACKEND_URL ?? 'http://localhost:8081';
const toBackend = {
  target: BACKEND,
  changeOrigin: true,
  configure: (proxy: { on: (event: 'proxyReq', fn: (req: { removeHeader: (name: string) => void }) => void) => void }) =>
    proxy.on('proxyReq', (req) => req.removeHeader('origin')),
};

// iPhone splash screens made by scripts/make-pwa-icons.mjs (CSS pixels x ratio)
const BG = '#fff6ef';

export default defineConfig({
  // Cafe Anthony's own ports, so it never lands on another local project's 5173.
  // strictPort: stop with a clear message if the port is busy, instead of quietly using another one.
  server: { port: 5174, strictPort: true },
  preview: { port: 4174, strictPort: true, proxy: { '/api': toBackend, '/media': toBackend, '/files': toBackend } },
  plugins: [
    react(),
    removeStaleWorkers(),
    // Installable app (requirements 11.x): manifest + service worker (sw/sw.ts)
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'sw',
      filename: 'sw.ts',
      registerType: 'prompt', // the visitor is told about a new version and taps Refresh (11.9)
      injectRegister: false, // registered in src/components/AppShell.tsx
      includeAssets: ['favicon.svg', 'pwa/apple-touch-icon.png', 'pwa/favicon-48.png'],
      manifest: {
        id: '/',
        name: 'Cafe Anthony',
        short_name: 'Cafe Anthony',
        description: 'Authentic Sri Lankan cuisine on Magill Road, St Morris, Adelaide. Menus, event catering and quote requests.',
        lang: 'en-AU',
        // The installed app lives under /app (same pages, see src/main.tsx). Android opens every link inside an
        // app's scope in the app, so with its own address the normal web links stay in the browser.
        start_url: '/app',
        scope: '/app',
        display: 'standalone',
        orientation: 'portrait',
        background_color: BG,
        theme_color: '#ff6b2c',
        categories: ['food', 'lifestyle'],
        icons: [
          { src: '/pwa/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/pwa/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/pwa/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Take-away menu', url: '/app/menu/takeaway', icons: [{ src: '/pwa/icon-192.png', sizes: '192x192' }] },
          { name: 'Dine-in menu', url: '/app/menu/dine-in', icons: [{ src: '/pwa/icon-192.png', sizes: '192x192' }] },
          { name: 'Request a catering quote', url: '/app/catering/quote', icons: [{ src: '/pwa/icon-192.png', sizes: '192x192' }] },
        ],
      },
      injectManifest: {
        // app shell only: pages, scripts, styles and icons (photos are stored as they are viewed)
        globPatterns: ['**/*.{js,css,html,svg,woff2}', 'pwa/icon-*.png', 'pwa/maskable-512.png', 'pwa/apple-touch-icon.png'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
      devOptions: { enabled: false },
    }),
  ],
});
