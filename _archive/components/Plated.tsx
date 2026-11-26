import { motion, useInView, useTransform, type MotionValue } from 'framer-motion';
import { useRef, type CSSProperties, type ReactNode } from 'react';
import { Img } from './Dish';
import { EASE_OUT } from './Motion';

/* ------------------------------------------------------------------
   The "plated" kit — top-down plates on a dark green table, scattered
   spices and herbs, gold ornaments. Everything is CSS/SVG so it stays
   crisp and light; only the food itself is a photo.
------------------------------------------------------------------- */

/** Where the food sits in each (angled) photo, so the round crop lands on it. */
export const FOCUS: Record<string, { pos: string; zoom: number }> = {
  '/images/hd/chicken-koththu': { pos: '58% 58%', zoom: 1.55 },
  '/images/hd/roast-chicken-koththu': { pos: '45% 36%', zoom: 1.55 },
  '/images/hd/nasi-goreng': { pos: '45% 62%', zoom: 1.45 },
  '/images/hd/mix-fried-rice': { pos: '55% 52%', zoom: 1.5 },
  '/images/hd/chicken-fried-rice': { pos: '50% 55%', zoom: 1.5 },
  '/images/hd/chicken-curry': { pos: '30% 42%', zoom: 1.75 },
  '/images/hd/fish-curry': { pos: '45% 20%', zoom: 1.8 },
  '/images/hd/dhal-curry': { pos: '72% 28%', zoom: 1.8 },
  '/images/hd/creme-caramel': { pos: '58% 45%', zoom: 1.35 },
  '/images/hd/string-hoppers': { pos: '42% 42%', zoom: 1.5 },
  '/images/hd/rice-and-curry': { pos: '85% 55%', zoom: 1.8 },
  '/images/hd/fish-buns': { pos: '58% 38%', zoom: 1.5 },
  '/images/hd/egg-rolls': { pos: '40% 50%', zoom: 1.4 },
  '/images/hd/fish-rolls': { pos: '62% 36%', zoom: 1.6 },
};

const DEFAULT_FOCUS = { pos: '50% 50%', zoom: 1.3 };

/**
 * Pre-cut square crops (public/images/plate/<id>) made from the largest original photos
 * with the FOCUS framing baked in — sharper than zooming the web image in the browser.
 */
export function plateCrop(src: string) {
  return FOCUS[src] ? src.replace('/images/', '/images/plate/') : null;
}

/** A round plate with a dish photo in the well. */
export function Plate({
  src,
  alt,
  white = false,
  sizes = '(max-width: 768px) 80vw, 40vw',
  eager = false,
  className = '',
  style,
  children,
}: {
  src: string;
  alt: string;
  white?: boolean;
  sizes?: string;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  // hi-res pre-framed photos are used as-is; others get the FOCUS crop
  const crop = src.startsWith('/images/hd/') ? src : plateCrop(src);
  return (
    <div className={`plate aspect-square ${white ? 'plate-white' : ''} ${className}`} style={style}>
      <div className={`plate-well ${white ? '!inset-[9%]' : ''}`}>
        {crop ? (
          <Img src={crop} alt={alt} eager={eager} sizes={sizes} className="h-full w-full object-cover" />
        ) : (
          <Img
            src={src}
            alt={alt}
            eager={eager}
            sizes={sizes}
            className="h-full w-full object-cover"
            style={{ objectPosition: (FOCUS[src] ?? DEFAULT_FOCUS).pos, transform: `scale(${(FOCUS[src] ?? DEFAULT_FOCUS).zoom})`, transformOrigin: (FOCUS[src] ?? DEFAULT_FOCUS).pos }}
          />
        )}
      </div>
      {children}
    </div>
  );
}

/* ------------------------------ garnish ------------------------------ */
export type GarnishKind = 'leaf' | 'leaf2' | 'pepper' | 'flake' | 'anise' | 'seed' | 'chilli' | 'clove';

function GarnishSvg({ kind }: { kind: GarnishKind }) {
  switch (kind) {
    case 'leaf':
      return (
        <svg viewBox="0 0 60 30" className="h-full w-full drop-shadow-[0_6px_6px_rgba(0,0,0,0.45)]">
          <path d="M2 15C14 2 40 0 58 15 40 30 14 28 2 15z" fill="#3f7d3a" />
          <path d="M2 15C14 2 40 0 58 15" fill="#4f9446" />
          <path d="M4 15h50M18 15l8-6M30 15l8-6M18 15l8 6M30 15l8 6" stroke="#2c5a28" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'leaf2':
      return (
        <svg viewBox="0 0 60 60" className="h-full w-full drop-shadow-[0_6px_6px_rgba(0,0,0,0.45)]">
          <g fill="#4a8c40">
            <path d="M30 56C28 40 18 30 8 26c10-2 20 6 22 18z" />
            <path d="M30 56c2-16 12-26 22-30-10-2-20 6-22 18z" />
            <path d="M30 44C26 28 28 12 30 4c3 8 4 24 0 40z" fill="#5aa04e" />
          </g>
          <path d="M30 58V8" stroke="#2c5a28" strokeWidth="1.4" />
        </svg>
      );
    case 'pepper':
      return (
        <svg viewBox="0 0 10 10" className="h-full w-full">
          <circle cx="5" cy="5" r="4.4" fill="#22160f" />
          <circle cx="3.6" cy="3.6" r="1.3" fill="#5a4030" opacity=".7" />
        </svg>
      );
    case 'flake':
      return (
        <svg viewBox="0 0 10 10" className="h-full w-full">
          <path d="M1 4l4-3 4 2-1 5-5 1z" fill="#c4361f" />
        </svg>
      );
    case 'anise':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]">
          <g fill="#7a4222" transform="translate(20 20)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
              <path key={r} d="M0 0C-4-6-3-15 0-18 3-15 4-6 0 0z" transform={`rotate(${r})`} />
            ))}
          </g>
          <circle cx="20" cy="20" r="3" fill="#4a2612" />
        </svg>
      );
    case 'seed':
      return (
        <svg viewBox="0 0 10 4" className="h-full w-full">
          <ellipse cx="5" cy="2" rx="4.6" ry="1.5" fill="#b8925a" />
        </svg>
      );
    case 'clove':
      return (
        <svg viewBox="0 0 20 40" className="h-full w-full">
          <path d="M9 12h2l1 26H8z" fill="#4a2a18" />
          <circle cx="10" cy="8" r="6" fill="#5a3320" />
        </svg>
      );
    case 'chilli':
      return (
        <svg viewBox="0 0 80 24" className="h-full w-full drop-shadow-[0_6px_6px_rgba(0,0,0,0.45)]">
          <path d="M14 12C30 2 60 4 78 16 58 14 32 18 14 16z" fill="#c8281a" />
          <path d="M20 10c14-5 34-4 48 1" stroke="#e8543a" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M14 14C10 12 6 12 2 8" stroke="#3f7d3a" strokeWidth="4" fill="none" strokeLinecap="round" />
        </svg>
      );
  }
}

export type GarnishItem = { kind: GarnishKind; x: string; y: string; size: number; rot?: number; depth?: number; delay?: number };

function GarnishPiece({ item, px, py, index }: { item: GarnishItem; px?: MotionValue<number>; py?: MotionValue<number>; index: number }) {
  const depth = item.depth ?? 20;
  const zero = useTransform(() => 0);
  const x = useTransform(px ?? zero, (v) => v * -depth);
  const y = useTransform(py ?? zero, (v) => v * -depth);
  const h = item.kind === 'leaf' ? item.size / 2 : item.kind === 'chilli' ? item.size * 0.3 : item.kind === 'seed' ? item.size * 0.4 : item.kind === 'clove' ? item.size * 2 : item.size;
  return (
    <motion.span style={{ left: item.x, top: item.y, x, y, width: item.size, height: h }} className="absolute block">
      <motion.span
        className="block h-full w-full"
        initial={{ opacity: 0, scale: 0.2, rotate: (item.rot ?? 0) - 90, y: -30 }}
        whileInView={{ opacity: 1, scale: 1, rotate: item.rot ?? 0, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: item.delay ?? 0.4 + index * 0.04, type: 'spring', stiffness: 160, damping: 14 }}
      >
        <GarnishSvg kind={item.kind} />
      </motion.span>
    </motion.span>
  );
}

/** Spices and herbs scattered across the table; they settle in and drift with the pointer. */
export function Scatter({ items, px, py, className = '' }: { items: GarnishItem[]; px?: MotionValue<number>; py?: MotionValue<number>; className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden>
      {items.map((it, k) => (
        <GarnishPiece key={k} item={it} index={k} px={px} py={py} />
      ))}
    </div>
  );
}

/** Little pinch bowl of spice (uses an ingredient photo). */
export function SpiceBowl({ src, className = '', style }: { src: string; className?: string; style?: CSSProperties }) {
  return (
    <div className={`plate plate-white aspect-square ${className}`} style={style}>
      <div className="plate-well !inset-[14%]">
        <Img src={src} alt="" sizes="120px" className="h-full w-full scale-125 object-cover" />
      </div>
    </div>
  );
}

/** Silver fork, top-down. */
export function Fork({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 300" className={className} aria-hidden>
      <defs>
        <linearGradient id="steel" x1="0" x2="1">
          <stop offset="0" stopColor="#8d948f" />
          <stop offset=".45" stopColor="#f2f4f1" />
          <stop offset="1" stopColor="#7c837e" />
        </linearGradient>
      </defs>
      <g fill="url(#steel)">
        <rect x="6" y="0" width="4" height="62" rx="2" />
        <rect x="14" y="0" width="4" height="62" rx="2" />
        <rect x="22" y="0" width="4" height="62" rx="2" />
        <rect x="30" y="0" width="4" height="62" rx="2" />
        <path d="M5 56h30c0 18-8 26-11 34l-1 70c4 30 6 70 4 132-2 6-10 6-12 0-2-62 0-102 4-132l-1-70C13 82 5 74 5 56z" />
      </g>
    </svg>
  );
}

/** Four-point gold sparkle (menu card corners). */
export function Sparkle({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M12 0c.8 6.5 4.6 10.6 12 12-7.4 1.4-11.2 5.5-12 12-.8-6.5-4.6-10.6-12-12C7.4 10.6 11.2 6.5 12 0z" />
    </svg>
  );
}

// deterministic jagged edge spanning the full 0–1440 width
const TORN = (() => {
  let d = 'M0 40V20';
  let x = 0;
  let k = 1;
  while (x < 1440) {
    k = (k * 9301 + 49297) % 233280;
    x = Math.min(1440, x + 28 + (k % 40));
    d += `L${x} ${10 + (k % 17)}`;
  }
  return d + 'V40z';
})();

/** Torn-paper edge between sections. `className` sets the fill colour (text-*). */
export function TornEdge({ className = '', flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 1440 40"
      preserveAspectRatio="none"
      className={`pointer-events-none block h-6 w-full sm:h-10 ${flip ? 'rotate-180' : ''} ${className}`}
      aria-hidden
    >
      <path fill="currentColor" d={TORN} />
    </svg>
  );
}

/** Script flourish heading used across the plated sections.
 *  Observes an unclipped wrapper — a fully clipped element may never report as in view. */
export function ScriptTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  return (
    <div ref={ref}>
      <motion.p
        initial={{ opacity: 0, y: 20, clipPath: 'inset(0 100% 0 0)' }}
        animate={inView ? { opacity: 1, y: 0, clipPath: 'inset(0 0% 0 0)' } : undefined}
        transition={{ duration: 1.4, ease: EASE_OUT }}
        className={`font-script text-brand ${className}`}
      >
        {children}
      </motion.p>
    </div>
  );
}
