// ---------------------------------------------------------------
//  Saves every page as finished HTML after `vite build` (12.11).
//  Content comes from the backend (VITE_API_URL/api/site-content) at
//  build time; if it can't be reached, the built-in data is used.
//  Each page gets its own <title> and description (1.10).
//  Run by `npm run build`.
// ---------------------------------------------------------------
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';

const ROUTES = ['/', '/about', '/our-journey', '/menu', '/menu/takeaway', '/menu/dine-in', '/catering', '/catering/quote', '/contact'];

const root = resolve('.');
const dist = join(root, 'dist');
const env = loadEnv('production', root, 'VITE_');
const setting = process.env.VITE_API_URL ?? env.VITE_API_URL ?? '';
const api = (setting === 'same-origin' ? process.env.BACKEND_URL ?? 'http://localhost:8081' : setting).replace(/\/$/, '');

// node has no browser storage; the app's code already copes with that
globalThis.localStorage ??= undefined;

// text from outside (the backend's reply, error messages) is logged on one line, without control characters
const clean = (v) => String(v).replace(/[\u0000-\u001f]+/g, ' ').slice(0, 200);

let content = null;
if (api) {
  try {
    const res = await fetch(`${api}/api/site-content`, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`status ${res.status}`);
    content = await res.json();
    console.log(`prerender: content version ${clean(content.version)} from ${clean(api)}`);
  } catch (e) {
    console.warn(`prerender: couldn't reach ${clean(api)} (${clean(e.message)}), using the built-in content`);
  }
} else {
  console.log('prerender: VITE_API_URL not set, using the built-in content');
}

const { setup } = await import(pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href);
const { render, META } = await setup(content);
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

for (const route of ROUTES) {
  const html = render(route);
  const [title, description] = META[route];
  const head = `<title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />`;
  const page = template
    .replace('<html ', `<html class="prerendered" data-route="${route}" `)
    .replace(/<title>[^<]*<\/title>/, head)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`);
  const out = route === '/' ? join(dist, 'index.html') : join(dist, route.slice(1), 'index.html');
  mkdirSync(join(out, '..'), { recursive: true });
  writeFileSync(out, page);
  console.log(`prerender: ${route} (${Math.round(page.length / 1024)} KB)`);
}
rmSync(join(root, 'dist-ssr'), { recursive: true, force: true });
