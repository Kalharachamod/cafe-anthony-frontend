import { useEffect, useRef, useState } from 'react';

/* ----------------------------------------------------------------
   Food-styling garnish placed around sections, like a styled food
   photo: cinnamon with star anise, cinnamon sticks, fresh mint,
   and walnuts. Real photos with the
   background cut out (public/images/garnish).
   Decorative only: hidden from screen readers and from clicks.
---------------------------------------------------------------- */

const KINDS = {
  /** cinnamon sticks with a star anise */
  anise: { src: 'cinnamon-anise', aspect: '537 / 350' },
  /** cinnamon sticks with a small leaf */
  cinnamon: { src: 'cinnamon-leaf', aspect: '586 / 481' },
  /** fresh mint sprig */
  mint: { src: 'mint', aspect: '700 / 577' },
  /** walnuts with leaves */
  walnuts: { src: 'walnuts', aspect: '408 / 451' },
} as const;

export type GarnishKind = keyof typeof KINDS;

/** how each kind moves (see .garnish-float in index.css): seconds per cycle, tilt either way, rise, and the point it turns on */
const MOTION: Record<GarnishKind, { dur: number; sway: number; lift: number; origin: string }> = {
  mint: { dur: 5, sway: 5, lift: -6, origin: '50% 90%' }, // a leaf in a breeze
  anise: { dur: 7.5, sway: 3, lift: -10, origin: '50% 50%' },
  cinnamon: { dur: 8.5, sway: 2.5, lift: -9, origin: '50% 50%' },
  walnuts: { dur: 9, sway: 2, lift: -7, origin: '50% 60%' },
};

/** a steady number from text, so each garnish starts its movement at a different point (same on server and browser) */
const seed = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** below this width the garnish is small, pinned to a screen edge and finds a clear spot itself */
const SMALL = '(max-width: 1023.98px)';
/** how far up or down (px) it may move to find a clear spot */
const REACH = 560;
const STEP = 12;
/** things a garnish must not sit on: solid boxes (photos, controls) ... */
const SOLID = 'img:not([data-garnish]),video,figure,button,input,select,textarea,.btn,.btn-primary';
/** ... and text, measured line by line (a centred paragraph only blocks where its words are) */
const TEXT = 'h1,h2,h3,h4,p,li,a,label,dt,dd,span';

/**
 * One garnish photo. Position it with `className`, e.g.
 * `<Garnish kind="mint" className="right-[4%] -top-6 w-40" rotate={-12} />` inside a `relative` parent.
 * `flip` mirrors it.
 *
 * Phones and tablets (below `lg`): drawn at about a third of its size and pinned to the nearest
 * screen edge (from its left-/right- class), peeking in. After layout it checks for photos, cards,
 * buttons, lines of text and other garnishes under it and slides up or down to the nearest clear gap along that edge; if
 * there is none within reach it hides (on that screen size only). It re-checks when the section
 * changes size (photos loading, rotating the phone). `hideOnPhone` always hides it there.
 * `fixed`: placed deliberately on something (e.g. resting on a plate rim) – no edge pinning, no
 * moving, no shrinking; it sits exactly where its classes put it, on every screen size.
 * Uses the separate CSS `scale` / `translate` properties, so the rotation in `transform` still applies.
 */
export default function Garnish({
  kind,
  className = '',
  rotate = 0,
  flip = false,
  hideOnPhone = false,
  fixed = false,
}: {
  kind: GarnishKind;
  className?: string;
  rotate?: number;
  flip?: boolean;
  hideOnPhone?: boolean;
  fixed?: boolean;
}) {
  const k = KINDS[kind];
  const ref = useRef<HTMLImageElement>(null);
  /** phones: vertical shift to a clear spot, or null when there is none */
  const [dy, setDy] = useState<number | null>(0);
  // which edge it belongs to on phones (it is pinned there)
  const side = /(^|\s)-?right-/.test(className) ? 'right' : 'left';

  useEffect(() => {
    const img = ref.current;
    const box = img?.parentElement;
    if (!img || !box || hideOnPhone || fixed) return;
    const mq = window.matchMedia(SMALL);
    let frame = 0;

    const place = () => {
      const apply = (s: number | null) => {
        img.style.setProperty('--gy', `${s ?? 0}px`);
        setDy(s);
      };
      if (!mq.matches) return apply(0);
      // measure where it sits with no shift
      img.style.setProperty('--gy', '0px');
      const base = img.getBoundingClientRect();
      // the visible part only (it is half off the screen edge)
      const g = { left: Math.max(0, base.left), right: Math.min(window.innerWidth, base.right), top: base.top, bottom: base.bottom };
      const pad = 14; // clear space kept around text, photos and cards
      const blocks: DOMRect[] = [];
      const near = (r: DOMRect) =>
        r.width >= 4 && r.height >= 4 && r.bottom >= g.top - REACH - 80 && r.top <= g.bottom + REACH + 80 && r.right >= g.left - pad && r.left <= g.right + pad;
      const skip = (el: Element) => el === img || el.contains(img) || !!el.closest('[data-garnish]') || getComputedStyle(el).visibility === 'hidden';
      // photos, buttons and form fields: their whole box
      document.querySelectorAll<HTMLElement>(SOLID).forEach((el) => {
        if (skip(el)) return;
        const r = el.getBoundingClientRect();
        if (near(r)) blocks.push(r);
      });
      // text: only the lines themselves
      const range = document.createRange();
      document.querySelectorAll<HTMLElement>(TEXT).forEach((el) => {
        if (skip(el)) return;
        for (const n of el.childNodes) {
          if (n.nodeType !== Node.TEXT_NODE || !n.textContent?.trim()) continue;
          range.selectNodeContents(n);
          for (const r of range.getClientRects()) if (near(r)) blocks.push(r);
        }
      });
      // cards (anything with a visible background that is not a full-width page band)
      document.querySelectorAll<HTMLElement>('[class*="bg-"]').forEach((el) => {
        if (skip(el)) return;
        const r = el.getBoundingClientRect();
        if (!near(r) || r.width >= window.innerWidth - 2 || r.height > window.innerHeight * 3) return;
        const bg = getComputedStyle(el).backgroundColor;
        if (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') blocks.push(r);
      });
      // the other garnishes already placed
      document.querySelectorAll<HTMLElement>('img[data-garnish]').forEach((o) => {
        if (o === img || getComputedStyle(o).visibility === 'hidden' || getComputedStyle(o).display === 'none') return;
        const r = o.getBoundingClientRect();
        if (near(r)) blocks.push(new DOMRect(Math.max(0, r.left), r.top, Math.min(window.innerWidth, r.right) - Math.max(0, r.left), r.height));
      });
      const clear = (shift: number) =>
        blocks.every((r) => r.bottom + pad <= g.top + shift || r.top - pad >= g.bottom + shift || r.right + pad <= g.left || r.left - pad >= g.right);
      // the nearest clear spot, trying a little higher first: 0, then -12 / +12, -24 / +24 ...
      for (let d = 0; d <= REACH; d += STEP) {
        for (const s of d ? [-d, d] : [0]) {
          if (clear(s)) return apply(s);
        }
      }
      apply(null);
    };

    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    later();
    const ro = new ResizeObserver(later);
    ro.observe(box);
    ro.observe(document.body);
    mq.addEventListener('change', later);
    window.addEventListener('load', later);
    const t = window.setTimeout(later, 1500); // after scroll-in animations settle
    document.fonts?.ready.then(later); // web fonts can change where lines of text end
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      mq.removeEventListener('change', later);
      window.removeEventListener('load', later);
      clearTimeout(t);
    };
  }, [hideOnPhone, fixed]);

  const phone = fixed
    ? ''
    : hideOnPhone
    ? 'hidden lg:block'
    : `block ${dy == null ? 'max-lg:invisible' : ''} max-lg:-z-10 max-lg:[scale:0.34] sm:max-lg:[scale:0.45] ${
        side === 'right' ? 'max-lg:!left-auto max-lg:!right-0' : 'max-lg:!left-0 max-lg:!right-auto'
      }`;
  const t = [rotate ? `rotate(${rotate}deg)` : '', flip ? 'scaleX(-1)' : ''].filter(Boolean).join(' ');
  // movement: a little different for every garnish (speed and starting point), so they never move in step
  const m = MOTION[kind];
  const n = seed(kind + className + rotate);
  const dur = m.dur * (0.85 + (n % 30) / 100);
  const move = {
    '--g-dur': `${dur.toFixed(2)}s`,
    '--g-delay': `-${((n % 97) / 97) * dur}s`,
    '--g-sway': `${fixed ? Math.min(m.sway, 1.5) : m.sway}deg`,
    '--g-lift': `${m.lift}px`,
    transformOrigin: m.origin,
  };
  return (
    <img
      ref={ref}
      data-garnish
      src={`/images/garnish/${k.src}.webp`}
      alt=""
      aria-hidden
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`${fixed ? 'garnish-sway ' : 'garnish garnish-float '}pointer-events-none absolute z-10 h-auto max-w-none select-none [filter:drop-shadow(0_16px_14px_rgba(60,30,10,0.28))] ${phone} ${className}`}
      style={
        {
          ...move,
          aspectRatio: k.aspect,
          transform: t || undefined,
          '--gx': side === 'right' ? '40%' : '-40%',
          '--gy': `${dy ?? 0}px`,
        } as React.CSSProperties
      }
    />
  );
}
