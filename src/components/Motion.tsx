/**
 * Motion primitives — one shared vocabulary for every animation on the site.
 *
 * Principles (Emil Kowalski / design-engineering):
 *  - One strong ease-out curve for entrances; nothing linear except perpetual loops.
 *  - Animate only transform, opacity and clip-path (GPU friendly, no layout thrash).
 *  - Never scale from 0 — start near 1 so motion feels physical, not cartoony.
 *  - Pointer-driven motion goes through springs so it is always interruptible.
 *  - Everything respects prefers-reduced-motion (MotionConfig in App + CSS guard).
 */
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

/* ---------------------------------------------------------------- */
/** Headline whose letters rise out of a mask, one after another. */
export function LetterRise({
  text,
  className = '',
  delay = 0,
  stagger = 0.035,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  return (
    <span className={`inline-block overflow-hidden pb-[0.06em] align-bottom ${className}`} aria-label={text}>
      {text.split('').map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="inline-block"
          initial={{ y: '105%' }}
          animate={{ y: '0%' }}
          transition={{ delay: delay + i * stagger, duration: 0.9, ease: EASE_OUT }}
        >
          {ch === ' ' ? ' ' : ch}
        </motion.span>
      ))}
    </span>
  );
}

/* ---------------------------------------------------------------- */
/**
 * Image that wipes open (clip-path) when scrolled into view, settles from a
 * slight zoom, then drifts with a gentle parallax while you scroll past it.
 */
export function ImageReveal({
  children,
  className = '',
  from = 'left',
  parallax = 40,
}: {
  children: ReactNode;
  className?: string;
  from?: 'left' | 'bottom' | 'right';
  parallax?: number;
}) {
  // Observe an unclipped wrapper: a fully clipped element can read as "not visible"
  // to IntersectionObserver, so the reveal would never start.
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [-parallax, parallax]);
  const hidden = from === 'left' ? 'inset(0 100% 0 0)' : from === 'right' ? 'inset(0 0 0 100%)' : 'inset(100% 0 0 0)';
  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div
        className="absolute inset-0 overflow-hidden rounded-[inherit]"
        initial={{ clipPath: hidden }}
        animate={{ clipPath: inView ? 'inset(0 0% 0 0%)' : hidden }}
        transition={{ duration: 1.2, ease: EASE_IN_OUT }}
      >
        <motion.div
          className="h-full w-full"
          style={{ y }}
          initial={{ scale: 1.25 }}
          animate={{ scale: inView ? 1.1 : 1.25 }}
          transition={{ duration: 1.6, ease: EASE_OUT }}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/** Marquee that speeds up and changes direction with your scroll velocity. */
export function VelocityMarquee({ children, baseVelocity = -2.5 }: { children: ReactNode; baseVelocity?: number }) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [0, 1000], [0, 4], { clamp: false });
  const skew = useTransform(velocity, [-2000, 0, 2000], [8, 0, -8]);
  const x = useTransform(baseX, (v) => `${wrap(-25, -50, v)}%`);
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = dir.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * f;
    baseX.set(baseX.get() + move);
  });

  return (
    <div className="flex overflow-hidden whitespace-nowrap">
      <motion.div className="flex flex-nowrap" style={{ x, skewX: skew }}>
        {[0, 1, 2, 3].map((k) => (
          <span key={k} className="flex shrink-0 items-center" aria-hidden={k > 0}>
            {children}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/** Circular text that slowly orbits (SVG textPath). */
export function OrbitText({ text, className = '', duration = 40 }: { text: string; className?: string; duration?: number }) {
  return (
    <motion.svg
      viewBox="0 0 200 200"
      className={className}
      animate={{ rotate: 360 }}
      transition={{ duration, ease: 'linear', repeat: Infinity }}
      aria-hidden
    >
      <defs>
        <path id="orbit-path" d="M100,100 m-88,0 a88,88 0 1,1 176,0 a88,88 0 1,1 -176,0" />
      </defs>
      <text className="fill-current font-sans text-[7px] font-semibold uppercase" style={{ letterSpacing: '0.55em' }}>
        <textPath href="#orbit-path">{text}</textPath>
      </text>
    </motion.svg>
  );
}

/* ---------------------------------------------------------------- */
/** Normalised pointer position (-0.5…0.5) smoothed by a spring. Desktop only. */
export function usePointer() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 60, damping: 20, mass: 0.6 });
  const y = useSpring(my, { stiffness: 60, damping: 20, mass: 0.6 });
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mx, my]);
  return { x, y };
}

/* ---------------------------------------------------------------- */
/** Section that grows from a rounded inset card to full size as it scrolls in. */
export function ScrollScale({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.35'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.88, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.4], [0.3, 1]);
  const borderRadius = useTransform(scrollYProgress, [0, 1], [40, 0]);
  return (
    <motion.div ref={ref} style={{ scale, opacity, borderRadius }} className={`overflow-hidden ${className}`}>
      {children}
    </motion.div>
  );
}

/* ---------------------------------------------------------------- */
/** Small burst of dots — a moment of delight when a heart is tapped. */
export function Burst({ fire }: { fire: number }) {
  const [shots, setShots] = useState<number[]>([]);
  useEffect(() => {
    if (!fire) return;
    setShots((s) => [...s, fire]);
    const t = window.setTimeout(() => setShots((s) => s.filter((v) => v !== fire)), 700);
    return () => window.clearTimeout(t);
  }, [fire]);
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      {shots.map((id) =>
        Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <motion.span
              key={`${id}-${i}`}
              className="absolute left-1/2 top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-full bg-brand"
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{ x: Math.cos(a) * 26, y: Math.sin(a) * 26, opacity: 0, scale: 0.4 }}
              transition={{ duration: 0.55, ease: EASE_OUT }}
            />
          );
        }),
      )}
    </span>
  );
}

/* ---------------------------------------------------------------- */
/**
 * Paragraph that "lights up" word by word as it scrolls through the
 * viewport. Tokens that are objects render inline nodes (e.g. photo pills).
 */
export function ScrollWords({ tokens, className = '' }: { tokens: (string | { node: ReactNode })[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const flat: (string | { node: ReactNode })[] = [];
  tokens.forEach((t) => (typeof t === 'string' ? t.split(' ').filter(Boolean).forEach((w) => flat.push(w)) : flat.push(t)));
  return (
    <p ref={ref} className={className}>
      {flat.map((t, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / flat.length, (i + 1) / flat.length]}>
          {typeof t === 'string' ? t : t.node}
        </Word>
      ))}
    </p>
  );
}

function Word({
  children,
  progress,
  range,
}: {
  children: ReactNode;
  progress: ReturnType<typeof useScroll>['scrollYProgress'];
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className="mr-[0.25em] inline-block align-middle">
      {children}
    </motion.span>
  );
}

/* ---------------------------------------------------------------- */
/**
 * Floating image that follows the pointer while hovering a list (desktop).
 * It tilts with horizontal velocity, so it feels like it has weight.
 */
export function useHoverPreview() {
  const [src, setSrc] = useState<string | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });
  const vx = useVelocity(sx);
  const rotate = useTransform(vx, [-2000, 0, 2000], [-12, 0, 12], { clamp: true });

  const bind = (image: string) => ({
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x.jump(e.clientX);
      y.jump(e.clientY);
      sx.jump(e.clientX);
      sy.jump(e.clientY);
      setSrc(image);
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x.set(e.clientX);
      y.set(e.clientY);
      setSrc(image);
    },
  });
  const clear = () => setSrc(null);
  return { src, sx, sy, rotate, bind, clear };
}

/* ---------------------------------------------------------------- */
/** A round "View" bubble that follows the cursor over [data-cursor] elements. */
export function CursorBubble() {
  const [label, setLabel] = useState<string | null>(null);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 400, damping: 30, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 400, damping: 30, mass: 0.5 });
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const el = (e.target as HTMLElement | null)?.closest?.('[data-cursor]') as HTMLElement | null;
      setLabel(el ? el.dataset.cursor || 'View' : null);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [x, y]);
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[85] hidden md:block"
      style={{ x: sx, y: sy }}
    >
      <motion.div
        className="-ml-11 -mt-11 grid h-22 w-22 place-items-center rounded-full bg-brand text-xs font-semibold uppercase tracking-[0.15em] text-on-brand shadow-2xl"
        style={{ width: 88, height: 88 }}
        initial={false}
        animate={{ scale: label ? 1 : 0.2, opacity: label ? 1 : 0 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
      >
        {label}
      </motion.div>
    </motion.div>
  );
}
