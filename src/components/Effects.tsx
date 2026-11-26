import { motion, useMotionValue, useScroll, useSpring, useTransform, animate, useInView, type MotionValue } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/* ---------------------------- Scroll progress bar ---------------------------- */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return (
    <motion.div
      style={{ scaleX }}
      className="scroll-progress fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-gradient-to-r from-gold via-brand to-chili"
    />
  );
}

/* ------------------------------ Steam wisps ---------------------------------- */
export function Steam({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute flex gap-5 ${className}`} aria-hidden>
      {[0, 1.3, 0.6].map((d, i) => (
        <span
          key={i}
          className="block h-24 w-5 animate-steam rounded-full bg-gradient-to-t from-white/0 via-white/50 to-white/0 blur-md"
          style={{ animationDelay: `${d}s` }}
        />
      ))}
    </div>
  );
}

/* ----------------------- Floating spice particles ---------------------------- */
const Chilli = (p: { className?: string }) => (
  <svg viewBox="0 0 40 40" className={p.className}>
    <path d="M8 30c10 2 22-4 26-16l3-3-3-1c-2-3-5-3-6 0-3 9-10 14-20 14-3 0-3 5 0 6z" fill="rgb(var(--chili))" />
    <path d="M31 11c1-4 3-6 6-7" stroke="rgb(var(--leaf))" strokeWidth="2.5" fill="none" strokeLinecap="round" />
  </svg>
);
const Leaf = (p: { className?: string }) => (
  <svg viewBox="0 0 40 40" className={p.className}>
    <path d="M6 34C6 16 18 6 36 4c0 18-10 30-30 30z" fill="rgb(var(--leaf))" />
    <path d="M8 32L30 10" stroke="rgb(var(--bg) / .5)" strokeWidth="1.5" />
  </svg>
);
const Anise = (p: { className?: string }) => (
  <svg viewBox="0 0 40 40" className={p.className}>
    {Array.from({ length: 8 }).map((_, i) => (
      <ellipse key={i} cx="20" cy="9" rx="4" ry="9" fill="rgb(var(--maroon))" stroke="rgb(var(--brand))" strokeWidth="1" transform={`rotate(${i * 45} 20 20)`} />
    ))}
    <circle cx="20" cy="20" r="3" fill="rgb(var(--gold))" />
  </svg>
);
const Cinnamon = (p: { className?: string }) => (
  <svg viewBox="0 0 40 40" className={p.className}>
    <rect x="4" y="15" width="32" height="10" rx="5" fill="rgb(var(--brand))" transform="rotate(-30 20 20)" />
    <rect x="6" y="17" width="28" height="3" rx="1.5" fill="rgb(var(--maroon) / .6)" transform="rotate(-30 20 20)" />
  </svg>
);

const SPICES = [
  { C: Chilli, x: '6%', y: '18%', s: 54, d: 0, depth: 40 },
  { C: Leaf, x: '88%', y: '14%', s: 46, d: 1.2, depth: 25 },
  { C: Anise, x: '80%', y: '72%', s: 52, d: 0.5, depth: 55 },
  { C: Cinnamon, x: '12%', y: '78%', s: 50, d: 2, depth: 30 },
  { C: Leaf, x: '46%', y: '8%', s: 30, d: 0.8, depth: 15 },
  { C: Chilli, x: '60%', y: '88%', s: 36, d: 1.6, depth: 20 },
  { C: Anise, x: '28%', y: '50%', s: 26, d: 2.4, depth: 10 },
];

export function SpiceParticles() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 18 });
  const sy = useSpring(my, { stiffness: 40, damping: 18 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [mx, my]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {SPICES.map(({ C, x, y, s, d, depth }, i) => (
        <Particle key={i} sx={sx} sy={sy} depth={depth} style={{ left: x, top: y, width: s, height: s }} delay={d}>
          <C className="h-full w-full drop-shadow-lg" />
        </Particle>
      ))}
    </div>
  );
}

function Particle({
  children,
  sx,
  sy,
  depth,
  style,
  delay,
}: {
  children: ReactNode;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  depth: number;
  style: React.CSSProperties;
  delay: number;
}) {
  const x = useTransform(sx, (v) => v * -depth * 2);
  const y = useTransform(sy, (v) => v * -depth * 2);
  return (
    <motion.div className="absolute opacity-80" style={{ ...style, x, y }}>
      <motion.div
        className="h-full w-full"
        initial={{ opacity: 0, scale: 0, rotate: -40 }}
        animate={{ opacity: 1, scale: 1, rotate: [0, 18, -10, 0], y: [0, -16, 6, 0] }}
        transition={{
          opacity: { delay: 0.6 + delay * 0.3, duration: 0.8 },
          scale: { delay: 0.6 + delay * 0.3, duration: 0.8, type: 'spring' },
          rotate: { duration: 9 + delay, repeat: Infinity, ease: 'easeInOut' },
          y: { duration: 7 + delay, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------ Number counter ------------------------------- */
export function Counter({ to, suffix = '', duration = 2 }: { to: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setVal(Math.round(v)) });
    return () => c.stop();
  }, [inView, to, duration]);
  return (
    <span ref={ref}>
      {val.toLocaleString()}
      {suffix}
    </span>
  );
}

/* --------------------------------- Marquee ----------------------------------- */
export function Marquee({
  items,
  reverse = false,
  className = '',
}: {
  items: string[];
  reverse?: boolean;
  className?: string;
}) {
  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((t, i) => (
        <span key={i} className="flex items-center">
          <span className="px-6 font-display text-4xl font-black uppercase tracking-tight sm:text-6xl">{t}</span>
          <span className="text-3xl text-brand sm:text-5xl">✺</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`flex overflow-hidden whitespace-nowrap ${className}`}>
      <div className={`flex ${reverse ? 'animate-marquee [animation-direction:reverse]' : 'animate-marquee'}`}>
        {row}
        {row}
      </div>
    </div>
  );
}

/* -------------------------------- Spice meter -------------------------------- */
export function SpiceMeter({ level }: { level: number }) {
  if (level === 0) return <span className="text-xs font-medium text-muted">Mild & sweet</span>;
  return (
    <span className="inline-flex items-center gap-2 text-xs text-muted" title={`Spice level ${level} of 3`}>
      <span className="inline-flex gap-1">
        {[1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 w-4 rounded-full ${i <= level ? 'bg-brand' : 'bg-ink/15'}`} />
        ))}
      </span>
      {['', 'Mild', 'Medium', 'Hot'][level]}
    </span>
  );
}

/* --------------------------- Magnetic hover wrapper -------------------------- */
export function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 15 });
  const sy = useSpring(y, { stiffness: 200, damping: 15 });
  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy }}
      className="inline-block"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------ Cursor glow ---------------------------------- */
export function CursorGlow() {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const sx = useSpring(x, { stiffness: 500, damping: 40 });
  const sy = useSpring(y, { stiffness: 500, damping: 40 });
  const [hover, setHover] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    setEnabled(fine);
    if (!fine) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement | null;
      setHover(!!t?.closest('a, button, [role="button"], input, textarea, select'));
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [x, y]);

  if (!enabled) return null;
  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[80] rounded-full border-2 border-brand mix-blend-difference"
        style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
        animate={{ width: hover ? 56 : 28, height: hover ? 56 : 28, opacity: hover ? 1 : 0.6 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[80] h-1.5 w-1.5 rounded-full bg-brand"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }}
      />
    </>
  );
}
