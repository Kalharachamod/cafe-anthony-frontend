import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, Download, RefreshCw, Share, SquarePlus, WifiOff, X } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { apiConnected, savePushSubscription } from '../lib/api';
import { EASE_OUT } from './Motion';
import InstallDialog from './InstallDialog';

/* ----------------------------------------------------------------
   Installable-app pieces shown on every page (requirements 11.x):
   - "new version ready, tap Refresh" (11.8, 11.9)
   - offline notice (11.5, 11.6)
   - install invitation 10 seconds after arriving; once closed, not asked again for 7 days (11.4)
   Plus <PushOptIn/> for the footer (11.10, 11.11).
---------------------------------------------------------------- */

const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* private mode */
    }
  },
};

const pill = 'pointer-events-auto flex items-center gap-3 rounded-2xl bg-[#36180e] px-4 py-3 text-sm text-white shadow-[0_20px_40px_-16px_rgba(0,0,0,0.55)]';

/* ---------- 11.8 / 11.9: updates ---------- */
function useUpdate() {
  const [refresh, setRefresh] = useState<null | (() => void)>(null);
  useEffect(() => {
    if (import.meta.env.DEV || !('serviceWorker' in navigator)) return;
    const update = registerSW({
      onNeedRefresh: () => setRefresh(() => () => update(true)),
      onRegisteredSW: (_url, reg) => {
        // look for a new version every hour while the site is open
        if (reg) setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
      },
    });
  }, []);
  return { refresh, dismiss: () => setRefresh(null) };
}

/* ---------- 11.6: connection ---------- */
export function useOnline() {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

/* ---------- 11.4: install invitation ---------- */
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
/** after the visitor closes the invitation, don't ask again for this many days (11.4) */
const SNOOZE = 'ca-install-snoozed-until';
const SNOOZE_DAYS = 7;
/** how long after arriving the invitation appears */
const DELAY_MS = 10_000;

function useInstall() {
  const { pathname } = useLocation();
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [show, setShow] = useState(false);
  const [ios] = useState(() => isIOS());
  const [dismissed, setDismissed] = useState(() => Number(store.get(SNOOZE) ?? 0) > Date.now());

  useEffect(() => {
    const on = (e: Event) => {
      e.preventDefault(); // we show our own invitation later
      setEvt(e as InstallEvent);
    };
    const done = () => setShow(false);
    window.addEventListener('beforeinstallprompt', on);
    window.addEventListener('appinstalled', done);
    return () => {
      window.removeEventListener('beforeinstallprompt', on);
      window.removeEventListener('appinstalled', done);
    };
  }, []);

  // shown 10 seconds after the visitor arrives (not instantly); once closed, not again for SNOOZE_DAYS
  const [due, setDue] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDue(true), DELAY_MS);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!due || dismissed || isStandalone()) return;
    setShow(true);
  }, [due, dismissed, evt, ios]);

  const dismiss = () => {
    store.set(SNOOZE, String(Date.now() + SNOOZE_DAYS * 864e5));
    setDismissed(true);
    setShow(false);
  };
  const installHere = async () => {
    if (!evt) return;
    await evt.prompt();
    const { outcome } = await evt.userChoice;
    if (outcome !== 'accepted') dismiss();
    setEvt(null);
    setShow(false);
  };
  // on a computer, Install opens the choices (this computer, or scan a QR code for a phone)
  const [choices, setChoices] = useState(false);
  const phone = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  // phone with one-tap install: install straight away; computers always get the choices (install here or QR)
  const install = () => (phone && evt ? installHere() : setChoices(true));
  // don't cover the quote form while someone is filling it in
  const busy = pathname.startsWith('/catering/quote');
  return {
    show: show && !busy && !choices,
    ios: ios && !evt,
    /** a phone whose browser can't install in one tap: show menu instructions instead of a button */
    phoneManual: phone && !ios && !evt,
    install,
    dismiss,
    choices,
    closeChoices: () => setChoices(false),
    installHere: evt ? () => (setChoices(false), installHere()) : null,
  };
}

export default function AppShell() {
  const online = useOnline();
  const up = useUpdate();
  const inst = useInstall();

  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[80] flex flex-col items-center gap-3 px-4" aria-live="polite">
      <AnimatePresence>
        {!online && (
          <motion.div key="offline" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ duration: 0.4, ease: EASE_OUT }} className={pill} role="status">
            <WifiOff className="h-4 w-4 shrink-0 text-[#ff9b6b]" aria-hidden />
            <span>You&apos;re offline. Menus you&apos;ve opened still work. Sending a quote request needs a connection.</span>
          </motion.div>
        )}

        {up.refresh && (
          <motion.div key="update" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ duration: 0.4, ease: EASE_OUT }} className={pill} role="status">
            <RefreshCw className="h-4 w-4 shrink-0 text-[#ff9b6b]" aria-hidden />
            <span>A new version of the site is ready.</span>
            <button type="button" onClick={() => up.refresh?.()} className="rounded-full bg-[#ff6b2c] px-3.5 py-1.5 text-[13px] font-semibold">
              Refresh
            </button>
            <button type="button" onClick={up.dismiss} aria-label="Later" className="text-white/70 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}

        {inst.show && !up.refresh && (
          <motion.div
            key="install"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            className={`${pill} max-w-md items-start`}
            role="dialog"
            aria-label="Add Cafe Anthony to your home screen"
          >
            <img src="/pwa/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Add Cafe Anthony to your home screen</p>
              {inst.ios ? (
                <p className="mt-1 text-[13px] leading-relaxed text-white/80">
                  Tap <Share className="mx-0.5 inline h-4 w-4 align-[-3px]" aria-label="Share" /> then{' '}
                  <span className="whitespace-nowrap">
                    <SquarePlus className="mx-0.5 inline h-4 w-4 align-[-3px]" aria-hidden /> Add to Home Screen
                  </span>
                  . Our menus open in one tap, even with no signal.
                </p>
              ) : inst.phoneManual ? (
                <p className="mt-1 text-[13px] leading-relaxed text-white/80">
                  Open your browser menu <span className="font-bold">⋮</span> and tap <strong>Install app</strong> or <strong>Add to Home screen</strong>. Our menus open in one tap, even with
                  no signal.
                </p>
              ) : (
                <>
                  <p className="mt-1 text-[13px] leading-relaxed text-white/80">Our menus open in one tap, even with no signal.</p>
                  <button type="button" onClick={inst.install} className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#ff6b2c] px-3.5 py-1.5 text-[13px] font-semibold">
                    <Download className="h-3.5 w-3.5" /> Install
                  </button>
                </>
              )}
            </div>
            <button type="button" onClick={inst.dismiss} aria-label="Not now" className="text-white/70 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <InstallDialog open={inst.choices} onClose={inst.closeChoices} onInstallHere={inst.installHere} />
    </div>
  );
}

/* ---------- 11.10 / 11.11: push notifications ---------- */
const VAPID = import.meta.env.VITE_VAPID_PUBLIC_KEY ?? '';
const toKey = (b64: string) => {
  const s = atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

/**
 * "Get updates" opt-in. Shown once the backend can send notifications
 * (VITE_API_URL and VITE_VAPID_PUBLIC_KEY set). On iPhone it explains that
 * the site must be added to the home screen first, instead of failing silently.
 */
export function PushOptIn({ className = '', reference, label = 'Get updates and announcements' }: { className?: string; reference?: string; label?: string }) {
  const [msg, setMsg] = useState('');
  const [on, setOn] = useState(typeof Notification !== 'undefined' && Notification.permission === 'granted');
  if (!VAPID || !apiConnected) return null;

  const enable = async () => {
    if (isIOS() && !isStandalone()) {
      setMsg('On iPhone, notifications only work once Cafe Anthony is on your home screen. Tap Share, then Add to Home Screen, open it from there and tap this again.');
      return;
    }
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || typeof Notification === 'undefined') {
      setMsg('This browser does not support notifications.');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      setMsg('Notifications are blocked. You can allow them in your browser settings.');
      return;
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(VAPID) }));
      await savePushSubscription(sub, reference);
      setOn(true);
      setMsg(reference ? `We'll let you know when request ${reference} is updated.` : "You're signed up for updates.");
    } catch {
      setMsg("We couldn't turn on notifications. Please try again later.");
    }
  };

  return (
    <div className={className}>
      <button type="button" onClick={enable} disabled={on && !reference} className="inline-flex items-center gap-2 text-sm font-semibold text-ink/85 hover:text-brand disabled:opacity-70">
        <Bell className="h-4 w-4" /> {on && !reference ? 'Updates on' : label}
      </button>
      {msg && (
        <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-muted" role="status">
          {msg}
        </p>
      )}
    </div>
  );
}
