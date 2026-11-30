// ---------------------------------------------------------------
//  Counts installs of the website as an app (PWA), anonymously.
//  Sends POST VITE_API_URL/api/app/events:
//   - "qr" when the site was opened by scanning the install QR code (/?src=qr)
//   - "install" when the browser reports the app was installed
//     (Android and computers; iPhones never report this)
//   - "open" when the site is opened as an installed app, at most once
//     every 30 minutes (on iPhone, the first open counts as the install)
//  Sent: a random ID made on this device, whether it runs as an app, and the
//  device details the browser shares (model and system version on Chromium).
//  No names, emails or other personal details.
// ---------------------------------------------------------------
// "same-origin": the backend is behind this website's own address (phone testing through a tunnel)
const API_SETTING = import.meta.env.VITE_API_URL ?? '';
const API = API_SETTING === 'same-origin' ? '' : API_SETTING.replace(/\/$/, '');
const ID_KEY = 'ca-device-id';
const OPEN_KEY = 'ca-app-last-open';
const OPEN_GAP_MS = 30 * 60 * 1000;

type UAData = {
  mobile?: boolean;
  getHighEntropyValues?: (hints: string[]) => Promise<{ model?: string; platformVersion?: string }>;
};

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  window.matchMedia('(display-mode: fullscreen)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function deviceId() {
  try {
    let id = localStorage.getItem(ID_KEY);
    if (!id) {
      id = crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(ID_KEY, id);
    }
    return id;
  } catch {
    return null; // storage blocked: don't track
  }
}

async function hints() {
  const uad = (navigator as Navigator & { userAgentData?: UAData }).userAgentData;
  if (!uad) return {};
  try {
    const h = (await uad.getHighEntropyValues?.(['model', 'platformVersion'])) ?? {};
    return { mobile: uad.mobile, model: h.model || undefined, platformVersion: h.platformVersion || undefined };
  } catch {
    return { mobile: uad.mobile };
  }
}

async function report(event: 'qr' | 'install' | 'open') {
  const id = deviceId();
  if (!API_SETTING || !id) return;
  const body = {
    deviceId: id,
    event,
    standalone: isStandalone(),
    ios: isIOS(),
    screen: `${Math.round(screen.width)}x${Math.round(screen.height)}`,
    language: navigator.language,
    ...(await hints()),
  };
  fetch(`${API}/api/app/events`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => {
    /* tracking must never get in the way */
  });
}

/** Call once when the app starts. */
export function startAppTracking() {
  if (!API_SETTING || typeof window === 'undefined') return;
  window.addEventListener('appinstalled', () => void report('install'));
  // opened by scanning the install QR code (it links to /?src=qr): count it, then tidy the address bar
  const params = new URLSearchParams(location.search);
  if (params.get('src') === 'qr') {
    void report('qr');
    params.delete('src');
    const clean = location.pathname + (params.toString() ? `?${params}` : '') + location.hash;
    history.replaceState(history.state, '', clean);
  }
  if (!isStandalone()) return;
  try {
    const last = Number(localStorage.getItem(OPEN_KEY) || 0);
    if (Date.now() - last < OPEN_GAP_MS) return;
    localStorage.setItem(OPEN_KEY, String(Date.now()));
  } catch {
    return;
  }
  void report('open');
}
