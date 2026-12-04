import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowBigDown, ArrowLeft, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Compass, Copy, Ellipsis, EllipsisVertical, Menu, MousePointer2, Share, SquarePlus, X, type LucideIcon } from 'lucide-react';
import { EASE_OUT } from './Motion';

/* ----------------------------------------------------------------
   How to put Cafe Anthony on a phone's home screen, one step at a time
   (requirements 11.4). Opened by the navbar's install button on phones that
   can't install in one tap: every iPhone (Apple has no install button for
   websites) and Android browsers that don't offer it.
   The steps follow the visitor's phone and browser; the iPhone / Android
   tabs show the other one. Each step has a small drawing of what to tap,
   and on the first step an arrow points at the browser's own button.
   It doesn't block the page, so it can be followed while it is open.
---------------------------------------------------------------- */

type Spot = 'bottom-right' | 'bottom-centre' | 'top-right';
type Step = { title: string; text: ReactNode; art: ReactNode };
type Guide = { os: 'iphone' | 'android'; name: string; spot?: Spot; steps: Step[] };

/* ---------- small drawings ---------- */

const LIT = 'bg-[#ff6b2c] text-white shadow-[0_0_0_4px_rgba(255,107,44,0.22)]';

/** a finger pointer next to the thing to tap */
function Tap() {
  return (
    <motion.span className="absolute -bottom-3 -right-2 text-[#2a1a12]" animate={{ x: [3, 0, 3], y: [3, 0, 3] }} transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }} aria-hidden>
      <MousePointer2 className="h-5 w-5 fill-white" />
    </motion.span>
  );
}

function Key({ icon: Icon, lit = false }: { icon: LucideIcon; lit?: boolean }) {
  return (
    <span className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-full ${lit ? LIT : 'text-[#2a1a12]/45'}`}>
      <Icon className="h-[18px] w-[18px]" />
      {lit && <Tap />}
    </span>
  );
}

const Address = () => <span className="min-w-0 flex-1 truncate rounded-full bg-[#2a1a12]/[0.07] px-3 py-2 text-center text-[11px] text-[#2a1a12]/55">Cafe Anthony</span>;
const Bar = ({ children }: { children: ReactNode }) => <div className="flex w-full items-center justify-between gap-2 rounded-2xl bg-white px-3 py-2.5 shadow-sm ring-1 ring-black/5">{children}</div>;

/** a menu with the row to tap lit up */
function Rows({ rows, lit }: { rows: [LucideIcon, string][]; lit: number }) {
  return (
    <div className="w-full overflow-hidden rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-black/5">
      {rows.map(([Icon, label], i) => (
        <div key={label} className={`relative flex items-center justify-between rounded-xl px-3 py-2 text-[13px] ${i === lit ? 'bg-[#ff6b2c] font-semibold text-white' : 'text-[#2a1a12]/45'}`}>
          {label}
          <Icon className="h-4 w-4" />
        </div>
      ))}
    </div>
  );
}

/** the last question the phone asks */
function Confirm({ button, webApp = false }: { button: string; webApp?: boolean }) {
  return (
    <div className="w-full rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5">
      <div className="flex items-center gap-3">
        <img src="/pwa/icon-192.png" alt="" className="h-10 w-10 rounded-[10px] shadow" />
        <span className="flex-1 text-left text-[13px] font-semibold">Cafe Anthony</span>
        <span className={`relative rounded-full px-4 py-1.5 text-[13px] font-semibold ${LIT}`}>
          {button}
          <Tap />
        </span>
      </div>
      {webApp && (
        <div className="mt-2.5 flex items-center justify-between border-t border-black/5 pt-2.5 text-[12px] text-[#2a1a12]/65">
          Open as Web App
          <span className="flex h-5 w-9 justify-end rounded-full bg-[#34c759] p-0.5">
            <span className="h-4 w-4 rounded-full bg-white shadow" />
          </span>
        </div>
      )}
    </div>
  );
}

/* ---------- the steps ---------- */

const B = ({ children }: { children: ReactNode }) => <strong className="font-semibold text-[#2a1a12]">{children}</strong>;
const I = ({ icon: Icon }: { icon: LucideIcon }) => <Icon className="mx-0.5 inline h-4 w-4 align-[-3px] text-[#ff6b2c]" aria-hidden />;

const SHARE_ROWS: [LucideIcon, string][] = [
  [Copy, 'Copy'],
  [BookOpen, 'Add to Reading List'],
  [SquarePlus, 'Add to Home Screen'],
];

const addToHome: Step = {
  title: 'Choose “Add to Home Screen”',
  text: (
    <>
      Scroll down the list and tap <B>Add to Home Screen</B>. Not there? Tap <B>Edit Actions</B> at the very bottom and add it.
    </>
  ),
  art: <Rows rows={SHARE_ROWS} lit={2} />,
};
const iosAdd = (webApp: boolean): Step => ({
  title: 'Tap “Add”',
  text: webApp ? (
    <>
      Keep <B>Open as Web App</B> on, then tap <B>Add</B>. The Cafe Anthony icon is now on your home screen.
    </>
  ) : (
    <>
      Tap <B>Add</B> at the top right. The Cafe Anthony icon is now on your home screen.
    </>
  ),
  art: <Confirm button="Add" webApp={webApp} />,
});
const androidAdd: Step = {
  title: 'Confirm',
  text: (
    <>
      Tap <B>Install</B> (some phones say <B>Add</B>). The Cafe Anthony icon is now on your phone.
    </>
  ),
  art: <Confirm button="Install" />,
};
const androidMenu: Step = {
  title: 'Choose “Add to Home screen”',
  text: (
    <>
      Tap <B>Add to Home screen</B> or <B>Install app</B>. The name depends on your phone.
    </>
  ),
  art: (
    <Rows
      rows={[
        [BookOpen, 'Bookmarks'],
        [SquarePlus, 'Add to Home screen'],
        [Share, 'Share…'],
      ]}
      lit={1}
    />
  ),
};

const GUIDES = {
  /** iOS 26 and newer: Share moved behind the ⋯ button */
  safariNew: {
    os: 'iphone',
    name: 'iPhone · Safari (iOS 26 or newer)',
    spot: 'bottom-right',
    steps: [
      {
        title: 'Tap the three dots',
        text: (
          <>
            Tap <I icon={Ellipsis} /> next to the address bar. If you see <I icon={Share} /> instead, tap that and skip to step 3.
          </>
        ),
        art: (
          <Bar>
            <Key icon={ChevronLeft} />
            <Address />
            <Key icon={Ellipsis} lit />
          </Bar>
        ),
      },
      {
        title: 'Tap “Share”',
        text: (
          <>
            In the menu that opens, tap <B>Share</B> <I icon={Share} />.
          </>
        ),
        art: (
          <Rows
            rows={[
              [Share, 'Share'],
              [BookOpen, 'Bookmarks'],
            ]}
            lit={0}
          />
        ),
      },
      addToHome,
      iosAdd(true),
    ],
  },
  safariOld: {
    os: 'iphone',
    name: 'iPhone · Safari (iOS 18 or older)',
    spot: 'bottom-centre',
    steps: [
      {
        title: 'Tap the Share button',
        text: (
          <>
            Tap <I icon={Share} /> in the middle of the bar at the bottom. No bar? Scroll up a little and it comes back.
          </>
        ),
        art: (
          <Bar>
            <Key icon={ChevronLeft} />
            <Key icon={ChevronRight} />
            <Key icon={Share} lit />
            <Key icon={BookOpen} />
            <Key icon={Copy} />
          </Bar>
        ),
      },
      addToHome,
      iosAdd(false),
    ],
  },
  /** iPad, and Chrome, Edge or Firefox on iPhone: Share is by the address bar */
  iosOther: {
    os: 'iphone',
    name: 'iPhone or iPad',
    steps: [
      {
        title: 'Tap the Share button',
        text: (
          <>
            Tap <I icon={Share} /> next to the address bar. If you can&apos;t see it, look in the browser&apos;s menu <I icon={Ellipsis} />.
          </>
        ),
        art: (
          <Bar>
            <Address />
            <Key icon={Share} lit />
          </Bar>
        ),
      },
      addToHome,
      iosAdd(false),
    ],
  },
  /** inside Instagram, Facebook and similar, or a browser on an old iPhone: only Safari can add it */
  openSafari: {
    os: 'iphone',
    name: 'iPhone · open in Safari first',
    steps: [
      {
        title: 'Open this page in Safari',
        text: (
          <>
            This app can&apos;t add icons to your home screen. Open its menu <I icon={Ellipsis} /> and choose <B>Open in Safari</B> or <B>Open in browser</B>, then tap the install button again.
          </>
        ),
        art: (
          <Rows
            rows={[
              [Copy, 'Copy link'],
              [Compass, 'Open in Safari'],
            ]}
            lit={1}
          />
        ),
      },
    ],
  },
  chrome: {
    os: 'android',
    name: 'Android · Chrome',
    spot: 'top-right',
    steps: [
      {
        title: 'Open the browser menu',
        text: (
          <>
            Tap the three dots <I icon={EllipsisVertical} /> next to the address bar.
          </>
        ),
        art: (
          <Bar>
            <Address />
            <Key icon={Copy} />
            <Key icon={EllipsisVertical} lit />
          </Bar>
        ),
      },
      androidMenu,
      androidAdd,
    ],
  },
  samsung: {
    os: 'android',
    name: 'Android · Samsung Internet',
    spot: 'bottom-right',
    steps: [
      {
        title: 'Open the browser menu',
        text: (
          <>
            Tap <I icon={Menu} /> in the bar at the bottom of the screen.
          </>
        ),
        art: (
          <Bar>
            <Key icon={ChevronLeft} />
            <Key icon={ChevronRight} />
            <Key icon={BookOpen} />
            <Key icon={Copy} />
            <Key icon={Menu} lit />
          </Bar>
        ),
      },
      {
        title: 'Add it to the Home screen',
        text: (
          <>
            Tap <B>Add to</B> (or <B>Add page to</B>), then choose <B>Home screen</B>.
          </>
        ),
        art: (
          <Rows
            rows={[
              [BookOpen, 'Bookmarks'],
              [SquarePlus, 'Home screen'],
            ]}
            lit={1}
          />
        ),
      },
      androidAdd,
    ],
  },
  firefox: {
    os: 'android',
    name: 'Android · Firefox',
    steps: [
      {
        title: 'Open the browser menu',
        text: (
          <>
            Tap the three dots <I icon={EllipsisVertical} /> next to the address bar.
          </>
        ),
        art: (
          <Bar>
            <Address />
            <Key icon={EllipsisVertical} lit />
          </Bar>
        ),
      },
      androidMenu,
      androidAdd,
    ],
  },
  openChrome: {
    os: 'android',
    name: 'Android · open in Chrome first',
    steps: [
      {
        title: 'Open this page in Chrome',
        text: (
          <>
            This app can&apos;t add icons to your home screen. Open its menu <I icon={EllipsisVertical} /> and choose <B>Open in Chrome</B> or <B>Open in browser</B>, then tap the install button again.
          </>
        ),
        art: (
          <Rows
            rows={[
              [Copy, 'Copy link'],
              [Compass, 'Open in Chrome'],
            ]}
            lit={1}
          />
        ),
      },
    ],
  },
} satisfies Record<string, Guide>;
type GuideId = keyof typeof GUIDES;

/** The steps for this phone and browser. */
export function guideFor(ua: string, touchPoints = 0): GuideId {
  const inApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|Snapchat|LinkedInApp|GSA\//i.test(ua);
  const ipad = /ipad/i.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1);
  if (ipad || /iphone|ipod/i.test(ua)) {
    if (inApp) return 'openSafari';
    if (/CriOS|FxiOS|EdgiOS|OPT\//.test(ua)) {
      // other browsers can add to the home screen from iOS 16.4
      const [, major, minor] = /OS (\d+)_(\d+)/.exec(ua) ?? [];
      return major && Number(major) + Number(minor) / 100 < 16.04 ? 'openSafari' : 'iosOther';
    }
    if (ipad) return 'iosOther';
    // Safari's own version: the "iPhone OS" number stays at 18 on iOS 26
    return Number(/Version\/(\d+)/.exec(ua)?.[1] ?? 0) >= 26 ? 'safariNew' : 'safariOld';
  }
  if (inApp) return 'openChrome';
  if (/SamsungBrowser/i.test(ua)) return 'samsung';
  if (/Firefox/i.test(ua)) return 'firefox';
  return 'chrome';
}

/* ---------- the guide ---------- */

const ARROW: Record<Spot, string> = {
  'bottom-right': 'bottom-1 right-5',
  'bottom-centre': 'bottom-1 left-1/2 -ml-4',
  'top-right': 'right-3 top-2',
};

export default function InstallGuide({ onClose }: { onClose: () => void }) {
  const [own] = useState<GuideId>(() => guideFor(navigator.userAgent, navigator.maxTouchPoints));
  const [id, setId] = useState<GuideId>(own);
  const [n, setN] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const guide: Guide = GUIDES[id];
  const step = guide.steps[n];
  const last = n === guide.steps.length - 1;
  const spot = id === own && n === 0 ? guide.spot : undefined;

  useEffect(() => {
    box.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const show = (os: Guide['os']) => {
    setId(GUIDES[own].os === os ? own : os === 'iphone' ? 'safariNew' : 'chrome');
    setN(0);
  };

  return (
    <motion.div
      className={`w-full max-w-sm ${spot?.startsWith('bottom') ? 'pb-9' : ''}`}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      transition={{ duration: 0.4, ease: EASE_OUT }}
    >
      <div
        ref={box}
        id="install-help"
        role="dialog"
        aria-labelledby="install-help-title"
        tabIndex={-1}
        className="pointer-events-auto max-h-[78vh] overflow-y-auto rounded-3xl bg-[#fff6ef] p-4 text-[#2a1a12] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.6)] outline-none ring-1 ring-black/5"
      >
        <div className="flex items-center gap-3">
          <img src="/pwa/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl shadow" />
          <div className="min-w-0 flex-1">
            <h2 id="install-help-title" className="font-serif text-[1.05rem] font-bold leading-tight">
              Add Cafe Anthony to your phone
            </h2>
            <p className="mt-0.5 text-[11.5px] text-[#2a1a12]/60">{guide.name}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center self-start rounded-full bg-black/5 transition hover:bg-[#ff6b2c] hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-1 rounded-full bg-black/5 p-1 text-[12.5px] font-semibold">
          {(['iphone', 'android'] as const).map((os) => (
            <button key={os} type="button" aria-pressed={guide.os === os} onClick={() => show(os)} className={`rounded-full py-1.5 transition ${guide.os === os ? 'bg-white text-[#d9480f] shadow-sm' : 'text-[#2a1a12]/60'}`}>
              {os === 'iphone' ? 'iPhone' : 'Android'}
            </button>
          ))}
        </div>

        <div aria-live="polite" className="overflow-x-clip">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={`${id}-${n}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }}>
              <div className="mt-3 grid min-h-[8.5rem] place-items-center rounded-2xl bg-[#ffe4cf] p-4" aria-hidden>
                {step.art}
              </div>
              <div className="mt-3 flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#ff6b2c] text-[13px] font-bold text-white" aria-hidden>
                  {n + 1}
                </span>
                <div className="min-h-[5.25rem]">
                  <p className="text-[15px] font-semibold leading-7">
                    <span className="sr-only">
                      Step {n + 1} of {guide.steps.length}:{' '}
                    </span>
                    {step.title}
                  </p>
                  <p className="text-[13px] leading-relaxed text-[#2a1a12]/70">{step.text}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <button type="button" onClick={() => setN(n - 1)} disabled={n === 0} className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-[13px] font-semibold text-[#2a1a12]/70 disabled:opacity-0">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Back
          </button>
          <span className="flex gap-1.5" aria-hidden>
            {guide.steps.map((s, i) => (
              <span key={s.title} className={`h-1.5 rounded-full transition-all ${i === n ? 'w-5 bg-[#ff6b2c]' : 'w-1.5 bg-[#2a1a12]/20'}`} />
            ))}
          </span>
          <button type="button" onClick={() => (last ? onClose() : setN(n + 1))} className="inline-flex items-center gap-1 rounded-full bg-[#ff6b2c] px-4 py-2 text-[13px] font-semibold text-white">
            {last ? (
              <>
                Done <Check className="h-4 w-4" aria-hidden />
              </>
            ) : (
              <>
                Next <ArrowRight className="h-4 w-4" aria-hidden />
              </>
            )}
          </button>
        </div>
      </div>

      {/* points at the browser's own button, just outside the page */}
      {spot &&
        createPortal(
        <span className={`pointer-events-none fixed z-[81] ${ARROW[spot]}`} aria-hidden>
          <motion.span className="block" animate={{ y: [0, spot === 'top-right' ? -6 : 6, 0] }} transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}>
            <ArrowBigDown className={`h-8 w-8 fill-[#ff6b2c] text-white drop-shadow ${spot === 'top-right' ? 'rotate-180' : ''}`} />
          </motion.span>
        </span>,
        document.body,
      )}
    </motion.div>
  );
}
