// ---------------------------------------------------------------
//  npm run phone : try the installable app on a real phone, without hosting.
//
//  Phones only install a website as an app over HTTPS. This script:
//   1. checks the backend is running (BACKEND_URL, default http://localhost:8081)
//   2. builds the site so it reaches the backend through its own address
//   3. starts the preview server (port 4174), which forwards /api to the backend
//   4. opens a free temporary HTTPS address with a Cloudflare quick tunnel
//   5. prints that address and a QR code to scan with the phone
//  Works on Android and iPhone, on Wi-Fi or mobile data. Ctrl+C stops everything.
//  Afterwards run "npm run build" again before deploying (this build is for testing).
// ---------------------------------------------------------------
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import QRCode from 'qrcode';

const BACKEND = (process.env.BACKEND_URL ?? 'http://localhost:8081').replace(/\/$/, '');
const PORT = 4174;
const children = [];

// Programs are started by their full path, without a shell, so nothing is looked up through PATH.
const NODE = process.execPath;
const NPM_CLI = process.env.npm_execpath ?? join(dirname(NODE), 'node_modules', 'npm', 'bin', 'npm-cli.js');
const VITE = join(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js');
const TASKKILL = join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'taskkill.exe');
// cloudflared: CLOUDFLARED_PATH, or where its installers put it
const CLOUDFLARED = [
  process.env.CLOUDFLARED_PATH,
  process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Links', 'cloudflared.exe'),
  'C:\\Program Files (x86)\\cloudflared\\cloudflared.exe',
  'C:\\Program Files\\cloudflared\\cloudflared.exe',
  '/opt/homebrew/bin/cloudflared',
  '/usr/local/bin/cloudflared',
  '/usr/bin/cloudflared',
].find((p) => p && existsSync(p));

function run(cmd, args, opts = {}) {
  const p = spawn(cmd, args, { shell: false, stdio: opts.capture ? ['ignore', 'pipe', 'pipe'] : 'inherit', env: { ...process.env, ...opts.env } });
  children.push(p);
  return p;
}

function stopAll(code = 0) {
  for (const c of children) {
    try {
      if (process.platform === 'win32') spawn(TASKKILL, ['/pid', String(c.pid), '/T', '/F'], { stdio: 'ignore' });
      else c.kill('SIGTERM');
    } catch {
      /* already stopped */
    }
  }
  setTimeout(() => process.exit(code), 500);
}
process.on('SIGINT', () => stopAll(0));

// 1. backend
try {
  const r = await fetch(`${BACKEND}/api/health`, { signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error(`status ${r.status}`);
  console.log(`✔ Backend is running at ${BACKEND}`);
} catch {
  console.error(`✖ The backend isn't answering at ${BACKEND}. Start it first (backend folder: .\\run-backend.ps1),\n  or set BACKEND_URL if it runs elsewhere.`);
  process.exit(1);
}

// 2. build (the backend is reached through this site's own address)
console.log('… Building the website for phone testing');
const build = run(NODE, [NPM_CLI, 'run', 'build'], { env: { VITE_API_URL: 'same-origin', BACKEND_URL: BACKEND } });
const built = await new Promise((res) => build.on('exit', (code) => res(code === 0)));
if (!built) {
  console.error('✖ The build failed (see above).');
  process.exit(1);
}

// 3. preview server (forwards /api, /media and /files to the backend; see vite.config.ts)
console.log(`… Starting the preview server on http://localhost:${PORT}`);
const preview = run(NODE, [VITE, 'preview'], { capture: true, env: { BACKEND_URL: BACKEND } });
preview.stderr.on('data', (d) => process.stderr.write(d));
await new Promise((res) => preview.stdout.on('data', (d) => (String(d).includes(String(PORT)) ? res() : null)));

// 4. Cloudflare quick tunnel
console.log('… Opening a temporary HTTPS address (Cloudflare tunnel)');
if (!CLOUDFLARED) {
  console.error("✖ cloudflared wasn't found. Install it (winget install Cloudflare.cloudflared), or set CLOUDFLARED_PATH to cloudflared's full path.");
  stopAll(1);
  await new Promise(() => {});
}
const tunnel = run(CLOUDFLARED, ['tunnel', '--no-autoupdate', '--url', `http://localhost:${PORT}`], { capture: true });
const url = await new Promise((res, rej) => {
  const timer = setTimeout(() => rej(new Error('timed out')), 60000);
  const look = (d) => {
    const m = String(d).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
    if (m) {
      clearTimeout(timer);
      res(m[0]);
    }
  };
  tunnel.stdout.on('data', look);
  tunnel.stderr.on('data', look);
  tunnel.on('exit', () => rej(new Error('cloudflared stopped')));
}).catch((e) => {
  console.error(`✖ Couldn't open the tunnel (${e.message}). Is cloudflared installed? (winget install Cloudflare.cloudflared)`);
  stopAll(1);
});
if (!url) await new Promise(() => {});

// 5. show it
console.log('\n' + (await QRCode.toString(url, { type: 'terminal', small: true })));
console.log(`  📱 Scan the QR code with the phone, or open:  ${url}`);
console.log(`
  Android (Chrome): menu ⋮ > Install app (or the install prompt on the page)
  iPhone (Safari):  Share > Add to Home Screen, then open it from the home screen

  Then watch Admin > App installs (updates every 10 seconds).
  The address can take ~30 seconds to start working the first time.
  Press Ctrl+C to stop. Run "npm run build" again before deploying.
`);
await new Promise(() => {});
