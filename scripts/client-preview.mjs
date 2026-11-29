// Retakes the client preview screenshots in client-preview/desktop and client-preview/mobile.
//
//   1. start the site:  npm run dev          (or npm run preview after a build)
//   2. run:             node scripts/client-preview.mjs [site address]
//
// The site address defaults to http://localhost:5173. Uses the installed Google Chrome.
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = (process.argv[2] ?? 'http://localhost:5173').replace(/\/$/, '');
// fileURLToPath keeps spaces in folder names (a plain URL path would turn them into %20)
const OUT = fileURLToPath(new URL('../client-preview/', import.meta.url));

// a third item { noVideo: true } blocks the video, to show the Home banner's backup photo
const PAGES = [
  ['01-home', '/'],
  ['01-home-backup-photo', '/', { noVideo: true }],
  ['02-about-us', '/about'],
  ['03-our-journey', '/our-journey'],
  ['04-menu', '/menu'],
  ['05-takeaway-menu', '/menu/takeaway'],
  ['06-dine-in-menu', '/menu/dine-in'],
  ['07-event-catering', '/catering'],
  ['08-catering-quote-form', '/catering/quote'],
  ['09-contact-us', '/contact'],
];

const DEVICES = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ channel: 'chrome' });

for (const [device, options] of Object.entries(DEVICES)) {
  mkdirSync(join(OUT, device), { recursive: true });
  const context = await browser.newContext(options);
  // skip the intro, use the light theme, start every visit fresh
  await context.addInitScript(() => {
    sessionStorage.setItem('ca-intro', '1');
    localStorage.setItem('ca-theme', 'light');
    localStorage.removeItem('ca-quote-v1');
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.warn(`  page error on ${page.url()}: ${e.message}`));

  for (const [name, path, opt = {}] of PAGES) {
    if (opt.noVideo) await page.route('**/*.mp4', (r) => r.abort());
    await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 90_000 });
    await sleep(2500);
    // scroll through so every scroll animation and lazy photo has run
    await page.evaluate(async () => {
      for (let y = 0; y <= document.documentElement.scrollHeight; y += 300) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await sleep(2000);
    const png = await page.screenshot({ fullPage: true, animations: 'disabled' });
    const file = join(OUT, device, `${name}.jpg`);
    await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toFile(file);
    const { width, height } = await sharp(file).metadata();
    console.log(`${device.padEnd(7)} ${name.padEnd(24)} ${width}x${height}`);
    if (opt.noVideo) await page.unroute('**/*.mp4');
  }
  await context.close();
}
await browser.close();
