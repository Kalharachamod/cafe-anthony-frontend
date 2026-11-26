// Builds the app icons and iPhone splash screens from the cafe logo.
// Run: node scripts/make-pwa-icons.mjs   (writes to public/pwa/)
import sharp from 'sharp';
import fs from 'node:fs';

const LOGO = 'public/images/logo/cafe-anthony-logo.png';
const OUT = 'public/pwa/';
const BG = '#fff6ef'; // the site's warm page background
fs.mkdirSync(OUT, { recursive: true });

/** logo centred on the background; `fill` = share of the shorter side the logo may take */
async function make(name, w, h, fill) {
  const box = Math.round(Math.min(w, h) * fill);
  const logo = await sharp(LOGO).resize(box, box, { fit: 'inside', kernel: 'lanczos3' }).toBuffer();
  await sharp({ create: { width: w, height: h, channels: 4, background: BG } })
    .composite([{ input: logo, gravity: 'centre' }])
    .png({ compressionLevel: 9 })
    .toFile(OUT + name);
  console.log(name, w, h);
}

// app icons (11.1, 11.3, 11.12)
await make('icon-192.png', 192, 192, 0.8);
await make('icon-512.png', 512, 512, 0.8);
await make('maskable-512.png', 512, 512, 0.6); // logo kept inside the safe zone for round/squircle masks
await make('apple-touch-icon.png', 180, 180, 0.8);
await make('favicon-48.png', 48, 48, 0.9);

// iPhone splash screens (portrait, device pixels) (11.3)
const SPLASH = [
  [1290, 2796], // 15/16 Pro Max, 14 Pro Max
  [1179, 2556], // 15/16, 14 Pro
  [1284, 2778], // 12-14 Pro Max / Plus
  [1170, 2532], // 12-14
  [1125, 2436], // X, XS, 11 Pro, 12/13 mini
  [1242, 2688], // XS Max, 11 Pro Max
  [828, 1792], // XR, 11
  [750, 1334], // SE 2/3, 8
];
for (const [w, h] of SPLASH) await make(`splash-${w}x${h}.png`, w, h, 0.42);
