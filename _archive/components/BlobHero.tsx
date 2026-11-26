import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { EASE_IN_OUT, EASE_OUT, usePointer } from './Motion';
import { Plate } from './Plated';

/* ------------------------------------------------------------------
   Big hero shared by Home and Our Journey: a rotating plate on the
   orange blob (left), headline and actions on white (right), and a
   basil sprig in the corner.
------------------------------------------------------------------- */
type Props = {
  /** plates the hero rotates through (high-resolution, top-down photos) */
  dishes: { id: string; name: string; image: string }[];
  /** accessible name of the section */
  label?: string;
  /** small line above the headline (open badge, kicker...) */
  top?: ReactNode;
  /** headline, one entry per line */
  lines: string[];
  /** which headline lines are orange */
  accent?: number[];
  titleClass?: string;
  text: ReactNode;
  actions: ReactNode;
  /** extra decoration layered into the hero (page-specific) */
  decor?: ReactNode;
  /** replaces the rotating plate (e.g. a video panel) */
  media?: ReactNode;
  /** classes for the accent lines (default: orange) */
  accentClass?: string;
  /** hide the big orange blob on desktop (the media brings its own frame) */
  plain?: boolean;
  /** desktop: copy sits on the orange on the right (white text), media fills the left */
  onBrand?: boolean;
};
const DEFAULT_TITLE = 'font-display text-[2.3rem] font-semibold leading-[1.12] sm:text-5xl xl:text-[3.4rem]';

/* ------------------------------------------------------------------
   Organic blobs — two shapes per blob so they can gently "breathe"
------------------------------------------------------------------- */
const BLOB_A = [
  'M0 0 H1440 V70 C1405 150 1320 175 1210 160 C1080 140 960 92 830 96 C700 100 600 150 560 240 C515 340 540 470 515 590 C490 720 400 800 260 830 C160 850 70 845 0 838 Z',
  'M0 0 H1440 V84 C1398 168 1306 188 1196 170 C1066 150 948 104 818 108 C690 112 612 164 574 254 C530 352 550 482 524 602 C498 732 410 814 268 842 C168 860 74 854 0 848 Z',
];
const BLOB_B = [
  'M1440 330 C1340 335 1250 400 1235 500 C1220 610 1265 700 1200 790 C1160 850 1130 900 1130 900 H1440 Z',
  'M1440 316 C1332 324 1238 394 1226 498 C1214 604 1254 706 1190 796 C1150 852 1118 900 1118 900 H1440 Z',
];

/** Fresh basil sprig (the garnish in the corner of the reference). */
const LEAF = 'M0 0 C-16 -10 -20 -38 0 -62 C20 -38 16 -10 0 0 Z';
const LEAVES = [
  { x: 70, y: 78, r: -58, s: 1.05, c: 'url(#basil-a)' },
  { x: 72, y: 80, r: 62, s: 1, c: 'url(#basil-b)' },
  { x: 70, y: 80, r: -14, s: 1.15, c: 'url(#basil-a)' },
  { x: 74, y: 82, r: 24, s: 0.9, c: 'url(#basil-b)' },
  { x: 70, y: 84, r: -110, s: 0.75, c: 'url(#basil-b)' },
];
function Basil({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 120" className={className} aria-hidden>
      <defs>
        <linearGradient id="basil-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7ccf4a" />
          <stop offset="1" stopColor="#2f7d1c" />
        </linearGradient>
        <linearGradient id="basil-b" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6cc040" />
          <stop offset="1" stopColor="#276b16" />
        </linearGradient>
      </defs>
      <path d="M72 84 C68 96 62 106 54 114" stroke="#3d7a22" strokeWidth="3" strokeLinecap="round" fill="none" />
      {LEAVES.map((l, k) => (
        <g key={k} transform={`translate(${l.x} ${l.y}) rotate(${l.r}) scale(${l.s})`}>
          <path d={LEAF} fill={l.c} />
          <path d="M0 -2 C0 -20 0 -40 0 -58" stroke="#2a6516" strokeOpacity=".55" strokeWidth="1.3" fill="none" />
          <path d="M0 -14 L-8 -22 M0 -26 L-9 -34 M0 -14 L8 -22 M0 -26 L9 -34 M0 -38 L-6 -45 M0 -38 L6 -45" stroke="#2a6516" strokeOpacity=".3" strokeWidth="0.9" />
        </g>
      ))}
    </svg>
  );
}

export default function BlobHero({ dishes, label = 'Welcome', top, lines, accent = [], titleClass = DEFAULT_TITLE, text, actions, decor, media, accentClass = 'text-brand', plain = false, onBrand = false }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const ptr = usePointer();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const plateRot = useTransform(p, [0, 1], [0, 60]);
  const textY = useTransform(p, [0, 1], ['0%', '30%']);
  const leafX = useTransform(ptr.x, (v) => v * -30);
  const leafY = useTransform(ptr.y, (v) => v * -30);
  const plateX = useTransform(ptr.x, (v) => v * 12);
  const plateY = useTransform(ptr.y, (v) => v * 12);

  useEffect(() => {
    const t = window.setTimeout(() => setI((v) => (v + 1) % dishes.length), 6000);
    return () => window.clearTimeout(t);
  }, [i]);
  const dish = dishes[i];

  return (
    <section ref={ref} className={`relative isolate overflow-hidden bg-bg ${onBrand ? "lg:h-[max(100svh,44rem)] lg:max-h-[70rem]" : "lg:h-[max(88svh,40rem)] lg:max-h-[52rem]"}`} aria-label={label}>
      {/* desktop blobs */}
      <motion.svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className={`absolute inset-0 -z-10 h-full w-full ${plain ? 'hidden' : 'hidden lg:block'}`}
        aria-hidden
        initial={{ clipPath: 'circle(0% at 0% 0%)' }}
        animate={{ clipPath: 'circle(150% at 0% 0%)' }}
        transition={{ duration: 1.4, ease: EASE_IN_OUT }}
      >
        <motion.path
          d={BLOB_B[0]}
          fill="rgb(var(--blob-soft) / 0.08)"
          animate={{ d: BLOB_B }}
          transition={{ duration: 9, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        />
        <motion.path
          d={BLOB_A[0]}
          fill="rgb(var(--blob))"
          animate={{ d: BLOB_A }}
          transition={{ duration: 8, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        />
      </motion.svg>
      {/* mobile blob */}
      <motion.div
        aria-hidden
        className={`absolute inset-x-0 top-0 -z-10 h-[29rem] rounded-b-[45%_22%] bg-[rgb(var(--blob))] sm:h-[34rem] lg:hidden ${plain ? 'hidden' : ''}`}
        initial={{ y: '-100%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 1, ease: EASE_IN_OUT }}
      />

      <div className={`container-x grid h-full items-center gap-10 pb-20 lg:pb-0 lg:pt-0 ${onBrand ? 'pt-[4.75rem] lg:grid-cols-[2fr_1fr]' : plain ? 'pt-[4.75rem] lg:grid-cols-[1.4fr_1fr]' : 'pt-28 lg:grid-cols-2'}`}>
        {media ?? (
          // plate
          <>
        <div className="relative mx-auto aspect-square w-[66vw] max-w-[20rem] lg:mx-0 lg:ml-[4%] lg:mt-14 lg:w-[min(27vw,25rem)] lg:max-w-none">
          {/* thin orange ring, offset like the reference */}
          <motion.span
            className="absolute -inset-[5%] translate-x-[4%] rounded-full border-2 border-white/80 lg:border-brand"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.7, duration: 1, ease: EASE_OUT }}
            aria-hidden
          />
          <motion.div style={{ x: plateX, y: plateY }} className="absolute inset-0">
            <motion.div
              className="h-full w-full"
              initial={{ opacity: 0, scale: 0.6, rotate: -120 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, duration: 1.4, ease: EASE_OUT }}
            >
              <motion.div style={{ rotate: plateRot }} className="relative h-full w-full">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={dish.id}
                    className="absolute inset-0"
                    initial={{ opacity: 0, rotate: -60, scale: 0.92 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 60, scale: 0.92 }}
                    transition={{ duration: 1.1, ease: EASE_OUT }}
                  >
                    <Plate src={dish.image} alt={dish.name} white eager sizes="(max-width: 1024px) 66vw, 27vw" className="h-full w-full" />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </motion.div>
          </motion.div>
          {/* dish dots */}
          <div className="absolute -bottom-12 left-1/2 flex -translate-x-1/2 gap-2 rounded-full bg-white/95 px-3 py-2 shadow-[0_6px_18px_-6px_rgba(0,0,0,0.25)] lg:-bottom-14">
            {dishes.map((d, k) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setI(k)}
                aria-label={`Show ${d.name}`}
                className={`tap-dot h-2 rounded-full transition-all duration-500 ${k === i ? 'w-7 bg-[#f56424]' : 'w-2 bg-[#f56424]/30 hover:bg-[#f56424]/60'}`}
              />
            ))}
          </div>
        </div>
          </>
        )}

        {/* copy */}
        <motion.div style={{ y: textY }} className={`relative z-10 mt-8 text-center lg:mt-16 lg:text-left ${onBrand ? 'lg:absolute lg:left-[65%] lg:right-[3%] lg:top-[15%] lg:mt-0 lg:max-w-[33rem] lg:rounded-[2rem] lg:bg-white/[0.09] lg:p-6 lg:text-white lg:shadow-[0_30px_60px_-30px_rgba(90,25,0,0.55)] lg:ring-1 lg:ring-white/25 xl:p-9' : plain ? 'lg:pl-4 2xl:pl-12' : 'lg:pl-10'}`}>
          {top && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7, ease: EASE_OUT }} className="mb-5">
              {top}
            </motion.div>
          )}
          <h1 className={titleClass} aria-label={lines.join(' ')}>
            {lines.map((line, k) => (
              <span key={line} className={`block overflow-hidden pb-[0.06em] ${accent.includes(k) ? accentClass : ''}`} aria-hidden>
                <motion.span className="block" initial={{ y: '105%' }} animate={{ y: '0%' }} transition={{ delay: 0.5 + k * 0.12, duration: 1, ease: EASE_OUT }}>
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8, ease: EASE_OUT }}
            className={`mx-auto mt-5 max-w-md leading-relaxed text-muted lg:mx-0 ${plain || onBrand ? 'text-[14px] lg:mt-4' : ''} ${onBrand ? 'lg:text-white/90' : ''}`}
          >
            {text}
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.05, duration: 0.8, ease: EASE_OUT }}
            className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start"
          >
            {actions}
          </motion.div>
        </motion.div>
      </div>

      {decor}

      {/* basil sprig */}
      <motion.div style={{ x: leafX, y: leafY }} className={`pointer-events-none absolute hidden w-24 ${onBrand ? 'hidden' : plain ? 'bottom-[14%] right-[2%] xl:block' : 'bottom-[16%] right-[7%] lg:block'}`}>
        <motion.div
          initial={{ opacity: 0, scale: 0.4, rotate: -60 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 1.2, type: 'spring', stiffness: 110, damping: 12 }}
        >
          <motion.div animate={{ y: [0, -10, 0], rotate: [0, 4, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
            <Basil className="w-full drop-shadow-[0_14px_14px_rgba(0,0,0,0.18)]" />
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
