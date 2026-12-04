import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from './theme/ThemeProvider';
import { exitPreview, loadContent, previewing } from './lib/content';
import { startAppTracking } from './lib/appTracking';
import './index.css';

// Development only: remove any service worker left on this localhost address by
// another project (it would keep showing that project's pages and app name).
if (import.meta.env.DEV && 'serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    if (!regs.length) return;
    Promise.all([...regs.map((r) => r.unregister()), caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))]).then(() => location.reload());
  });
}

/** Shown while staff preview unpublished changes from the admin (10.15). */
function PreviewBar() {
  return (
    <div role="status" className="fixed inset-x-0 bottom-0 z-[100] flex flex-wrap items-center justify-center gap-3 bg-[#36180e] px-4 py-2 text-sm text-white">
      Preview: you&apos;re seeing unpublished changes.
      <button type="button" onClick={exitPreview} className="rounded-full border border-white/60 px-3 py-0.5 font-semibold hover:bg-white/10">
        Exit preview
      </button>
    </div>
  );
}

// The installed app opens the same pages under /app (start_url and scope in vite.config.ts).
const base = /^\/app(\/|$)/.test(location.pathname) ? '/app' : '';
const route = location.pathname.slice(base.length).replace(/\/$/, '') || '/';

// Pages are pre-rendered at build time so they can be read without scripts (12.11).
// The offline copy of index.html holds the Home page: don't show it on other pages.
const html = document.documentElement;
if (html.dataset.route && html.dataset.route !== route) {
  document.getElementById('root')!.innerHTML = '';
}

// Content published in the admin is loaded first, then the app, so every page sees it (B7).
loadContent().then(async () => {
  const { default: App } = await import('./App');
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ThemeProvider>
        <BrowserRouter basename={base || '/'}>
          <App />
          {previewing && <PreviewBar />}
        </BrowserRouter>
      </ThemeProvider>
    </StrictMode>,
  );
  html.classList.remove('prerendered'); // the app has taken over: animations run as normal
  if (!previewing) startAppTracking(); // anonymous install and app-open counts
});
