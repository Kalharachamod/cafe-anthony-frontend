import { motion } from 'framer-motion';
import { useId, type CSSProperties, type ReactNode } from 'react';
import { EASE_OUT } from './Motion';

/* ----------------------------------------------------------------
   Small building blocks shared by every page, all in the Home style:
   reveal-on-scroll, section titles with orange side lines, kickers,
   chips and the soft white cards.
---------------------------------------------------------------- */

/** Fade-and-rise when the block scrolls into view. Spread onto a motion element. */
export const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px 0px' }, // vertical only: cards peeking in from the side of a swipe row still show
  transition: { delay, duration: 0.9, ease: EASE_OUT },
});

/** Centred section heading: thin orange lines either side, serif title, short line under it. */
export function SectionTitle({ id, sub, children, as: H = 'h2' }: { id?: string; sub?: ReactNode; children: ReactNode; as?: 'h1' | 'h2' }) {
  return (
    <motion.div {...reveal()} className="text-center">
      <div className="flex items-center justify-center gap-3 sm:gap-5">
        <span className="h-px w-6 shrink-0 bg-brand/60 sm:w-24" aria-hidden />
        <H id={id} className="font-serif text-3xl font-semibold sm:text-[2.6rem]">
          {children}
        </H>
        <span className="h-px w-6 shrink-0 bg-brand/60 sm:w-24" aria-hidden />
      </div>
      {sub && <p className="mx-auto mt-3 max-w-2xl text-[16px] text-ink/80">{sub}</p>}
    </motion.div>
  );
}

/** Small uppercase label above a heading, with the orange line after it (as in the Home hero). */
export function Kicker({ children, className = '', light = false }: { children: ReactNode; className?: string; light?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] sm:text-xs ${light ? 'text-white/90' : 'text-brand'} ${className}`}>
      {children}
      <span className="h-px w-16 bg-gradient-to-r from-brand to-brand/30 sm:w-24" aria-hidden />
    </p>
  );
}

/** Left-aligned heading for split sections: kicker, serif title. */
export function SideTitle({ kicker, id, children }: { kicker?: string; id?: string; children: ReactNode }) {
  return (
    <>
      {kicker && <Kicker>{kicker}</Kicker>}
      <h2 id={id} className={`${kicker ? 'mt-3' : ''} font-serif text-3xl font-semibold leading-tight sm:text-[2.6rem]`}>
        {children}
      </h2>
    </>
  );
}

/** Orange italic word inside a title, e.g. Two Ways to <Accent>Enjoy</Accent>. */
export function Accent({ children }: { children: ReactNode }) {
  return <span className="italic text-brand">{children}</span>;
}

/** Rounded chips, e.g. "Since 2016". `light` = on a photo. */
export function Chips({ items, light = false }: { items: string[]; light?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-2 text-xs font-semibold">
      {items.map((b) => (
        <li key={b} className={`rounded-full px-3.5 py-1.5 ${light ? 'bg-white/15 text-white ring-1 ring-white/30 backdrop-blur-sm' : 'bg-brand/10 text-brand'}`}>
          {b}
        </li>
      ))}
    </ul>
  );
}

/** Classes of the soft white card with a warm shadow (the Home "Two Ways to Enjoy" cards). */
export const cardCls = 'rounded-[1.75rem] bg-white/70 p-6 shadow-[0_30px_60px_-36px_rgba(120,50,10,0.55)] ring-1 ring-white/80 backdrop-blur-sm sm:p-8';

/** Soft white card that rises into view. */
export function Card({ children, className = '', delay = 0, as = 'div' }: { children: ReactNode; className?: string; delay?: number; as?: 'div' | 'li' | 'section' }) {
  const M = as === 'li' ? motion.li : as === 'section' ? motion.section : motion.div;
  return (
    <M {...reveal(delay)} className={`${cardCls} ${className}`}>
      {children}
    </M>
  );
}

/** Page wrapper: warm peach background, like Home. */
export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`home-warm relative isolate overflow-x-clip bg-bg text-ink ${className}`}>
      {children}
    </div>
  );
}

/** Fresh green leaf garnish (as on Home), for empty side areas. */
export function Leaf({ className = '', style }: { className?: string; style?: CSSProperties }) {
  const id = useId();
  return (
    <svg viewBox="0 0 80 50" className={`pointer-events-none drop-shadow-[0_14px_14px_rgba(40,80,20,0.25)] ${className}`} style={style} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8fd65a" />
          <stop offset="1" stopColor="#2f7d1c" />
        </linearGradient>
      </defs>
      <path d="M4 26 C 18 4 54 0 76 22 C 54 46 20 48 4 26 Z" fill={`url(#${id})`} />
      <path d="M8 26 C 30 22 50 22 72 22" stroke="#2a6516" strokeOpacity=".45" strokeWidth="1.4" fill="none" />
    </svg>
  );
}
