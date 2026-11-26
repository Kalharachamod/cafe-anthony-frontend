import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MapPin, Phone, RotateCw, Sparkles, UtensilsCrossed, X } from 'lucide-react';
import { MENU, SITE, type Dish } from '../data/site';
import { adelaideNow } from '../hooks/useOpenStatus';
import { DishModal, Img } from './Dish';
import { SpiceMeter, Steam } from './Effects';
import { Reveal, SectionHeading } from './Reveal';

/* =====================================================================
   1. "Ayubowan" greeting — changes with the time of day in Adelaide
===================================================================== */
export function useGreeting() {
  const { time } = adelaideNow();
  if (time < 12) return { text: 'Good morning', emoji: '☀️' };
  if (time < 17) return { text: 'Good afternoon', emoji: '🌤️' };
  return { text: 'Good evening', emoji: '🌙' };
}

/* =====================================================================
   2. Spin the Plate — game-show dish roulette
===================================================================== */
const WHEEL = ['chicken-koththu', 'rice-and-curry', 'nasi-goreng', 'fish-buns', 'string-hoppers', 'roast-chicken-koththu', 'fish-curry', 'egg-rolls'].map(
  (id) => MENU.find((d) => d.id === id)!,
);
const STEP = 360 / WHEEL.length;

export function DishRoulette() {
  const rotation = useMotionValue(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<Dish | null>(null);
  const [open, setOpen] = useState<Dish | null>(null);

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setWinner(null);
    const i = Math.floor(Math.random() * WHEEL.length);
    const current = rotation.get();
    // land item i under the pointer (top)
    const targetMod = (((-i * STEP) % 360) + 360) % 360;
    const currentMod = ((current % 360) + 360) % 360;
    const delta = ((targetMod - currentMod + 360) % 360) + 360 * (5 + Math.floor(Math.random() * 3));
    animate(rotation, current + delta, {
      duration: 4.2,
      ease: [0.12, 0.8, 0.18, 1],
      onComplete: () => {
        setSpinning(false);
        setWinner(WHEEL[i]);
      },
    });
  };

  return (
    <section className="relative overflow-hidden bg-bg-soft py-28 sm:py-32">
      <div className="blob -right-40 top-10 h-96 w-96 bg-brand" />
      <div className="blob -left-40 bottom-0 h-96 w-96 bg-chili" />
      <div className="container-x relative grid items-center gap-16 lg:grid-cols-2">
        <div className="order-2 lg:order-1">
          <SectionHeading
            align="left"
            eyebrow="Can't decide?"
            title="Spin the plate, let fate feed you"
            sub="Eight house favourites, one lucky spin. Whatever lands under the pointer is your sign from the spice gods."
          />
          <div className="mt-8 min-h-[13rem]">
            <AnimatePresence mode="wait">
              {winner ? (
                <motion.div
                  key={winner.id}
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                  className="card relative flex items-center gap-5 overflow-hidden p-5"
                >
                  <motion.div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-brand/20 via-gold/10 to-transparent"
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                  />
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl">
                    <Img src={winner.image!} alt={winner.name} sizes="96px" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-brand">
                      <Sparkles className="h-3.5 w-3.5" /> The plate has spoken
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold leading-tight">{winner.name}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <SpiceMeter level={winner.spice} />
                      <button type="button" onClick={() => setOpen(winner)} className="text-sm font-semibold text-brand hover:underline">
                        See details →
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.p
                  key="hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="font-script text-3xl text-muted"
                >
                  {spinning ? 'Round and round it goes…' : 'Hit the big button →'}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={spin} disabled={spinning} className="btn-primary text-base disabled:opacity-60">
                <RotateCw className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`} /> {winner ? 'Spin again' : 'Spin the plate'}
              </button>
              {winner && (
                <a href={SITE.phoneHref} className="btn-ghost text-base">
                  <Phone className="h-4 w-4" /> Order it
                </a>
              )}
            </div>
          </div>
        </div>

        {/* the wheel */}
        <div className="order-1 mx-auto w-full max-w-[30rem] lg:order-2">
          <div className="relative aspect-square">
            {/* pointer */}
            <div className="absolute left-1/2 top-[-6px] z-20 -translate-x-1/2">
              <motion.div
                animate={spinning ? { rotate: [0, -18, 0] } : { rotate: 0 }}
                transition={spinning ? { duration: 0.18, repeat: Infinity } : {}}
                style={{ originY: 0 }}
              >
                <svg viewBox="0 0 40 50" className="h-12 w-10 drop-shadow-lg">
                  <path d="M20 48 L4 10 A16 16 0 1 1 36 10 Z" fill="rgb(var(--chili))" />
                  <circle cx="20" cy="14" r="6" fill="#fff" />
                </svg>
              </motion.div>
            </div>

            {/* marquee lights */}
            <div className="absolute inset-0 rounded-full border-[10px] border-maroon bg-maroon shadow-[0_30px_80px_-20px_rgb(0_0_0/.6)]">
              {Array.from({ length: 28 }).map((_, k) => {
                const a = (k / 28) * Math.PI * 2;
                return (
                  <span
                    key={k}
                    className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_10px_rgb(var(--gold))]"
                    style={{
                      left: `${50 + 49 * Math.sin(a)}%`,
                      top: `${50 - 49 * Math.cos(a)}%`,
                      animation: `pulse ${spinning ? 0.4 : 1.6}s ${(k % 2) * (spinning ? 0.2 : 0.8)}s infinite`,
                    }}
                  />
                );
              })}
            </div>

            <motion.div
              className="absolute inset-[5%] rounded-full"
              style={{
                rotate: rotation,
                background:
                  'conic-gradient(from -22.5deg, rgb(var(--brand)) 0 12.5%, rgb(var(--maroon)) 0 25%, rgb(var(--brand)) 0 37.5%, rgb(var(--maroon)) 0 50%, rgb(var(--brand)) 0 62.5%, rgb(var(--maroon)) 0 75%, rgb(var(--brand)) 0 87.5%, rgb(var(--maroon)) 0)',
              }}
            >
              {WHEEL.map((d, i) => {
                const a = (i * STEP * Math.PI) / 180;
                const isWin = winner?.id === d.id && !spinning;
                return (
                  <div
                    key={d.id}
                    className="absolute h-[22%] w-[22%] -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${50 + 34 * Math.sin(a)}%`, top: `${50 - 34 * Math.cos(a)}%` }}
                  >
                    <div
                      className={`h-full w-full overflow-hidden rounded-full border-4 transition-all duration-500 ${
                        isWin ? 'scale-125 border-gold shadow-[0_0_30px_rgb(var(--gold))]' : 'border-white/90'
                      }`}
                    >
                      <Img src={d.image!} alt={d.name} sizes="110px" className="h-full w-full scale-125 object-cover" />
                    </div>
                  </div>
                );
              })}
            </motion.div>

            {/* hub button */}
            <button
              type="button"
              onClick={spin}
              disabled={spinning}
              aria-label="Spin the plate"
              className="absolute left-1/2 top-1/2 z-10 grid h-[26%] w-[26%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-white text-white shadow-2xl transition hover:scale-105 active:scale-95 disabled:cursor-wait"
              style={{ background: 'radial-gradient(circle at 30% 30%, rgb(var(--gold)), rgb(var(--brand)) 45%, rgb(var(--chili)))' }}
            >
              <span className="font-display text-lg font-black uppercase leading-none tracking-wide sm:text-2xl">
                {spinning ? '…' : 'Spin'}
              </span>
            </button>
          </div>
        </div>
      </div>
      <DishModal dish={open} onClose={() => setOpen(null)} />
    </section>
  );
}

/* =====================================================================
   3. Food reel — endless tilted photo strips + lightbox
===================================================================== */
const REEL = MENU.filter((d) => d.image).map((d) => ({ src: d.image!, name: d.name }));

export function FoodReel() {
  const [index, setIndex] = useState<number | null>(null);
  const rowA = REEL.slice(0, 7);
  const rowB = REEL.slice(7);

  const go = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + REEL.length) % REEL.length)), []);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIndex(null);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [index, go]);

  const Row = ({ items, offset, reverse }: { items: typeof REEL; offset: number; reverse?: boolean }) => (
    <div className="group flex overflow-hidden">
      <div
        className="flex shrink-0 animate-marquee gap-5 pr-5 group-hover:[animation-play-state:paused]"
        style={{ animationDirection: reverse ? 'reverse' : 'normal', animationDuration: '55s' }}
      >
        {[...items, ...items].map((p, k) => (
          <button
            key={k}
            type="button"
            onClick={() => setIndex(offset + (k % items.length))}
            className="group/card relative h-48 w-72 shrink-0 overflow-hidden rounded-3xl border border-ink/10 sm:h-60 sm:w-96"
            aria-label={`View photo: ${p.name}`}
          >
            <Img src={p.src} alt={p.name} sizes="384px" className="h-full w-full object-cover transition duration-700 group-hover/card:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition group-hover/card:opacity-100" />
            <span className="absolute bottom-3 left-4 translate-y-3 font-display text-lg font-bold text-white opacity-0 transition group-hover/card:translate-y-0 group-hover/card:opacity-100">
              {p.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  const current = index !== null ? REEL[index] : null;

  return (
    <section className="relative overflow-hidden py-28 sm:py-32">
      <div className="container-x">
        <SectionHeading eyebrow="Straight from our kitchen" title="Eat with your eyes first" sub="Every photo is a real plate from Cafe Anthony. Tap one to take a closer look." />
      </div>
      <Reveal className="mt-16 -rotate-2 space-y-5">
        <Row items={rowA} offset={0} />
        <Row items={rowB} offset={7} reverse />
      </Reveal>

      <AnimatePresence>
        {current && (
          <motion.div
            className="safe-overlay fixed inset-0 z-[90] grid place-items-center bg-black/90 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIndex(null)}
            data-lenis-prevent
          >
            <AnimatePresence mode="wait">
              <motion.figure
                key={current.src}
                className="relative w-full max-w-5xl"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35 }}
                onClick={(e) => e.stopPropagation()}
              >
                <Img src={current.src} alt={current.name} eager sizes="100vw" className="max-h-[80vh] w-full rounded-3xl object-contain" />
                <figcaption className="mt-4 text-center font-display text-2xl font-bold text-white">
                  {current.name}
                  <span className="ml-3 font-sans text-sm font-normal text-white/60">
                    {(index ?? 0) + 1} / {REEL.length}
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
            {[
              { d: -1, Icon: ChevronLeft, cls: 'left-3 sm:left-8', label: 'Previous photo' },
              { d: 1, Icon: ChevronRight, cls: 'right-3 sm:right-8', label: 'Next photo' },
            ].map(({ d, Icon, cls, label }) => (
              <button
                key={d}
                type="button"
                aria-label={label}
                onClick={(e) => {
                  e.stopPropagation();
                  go(d);
                }}
                className={`absolute top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-brand ${cls}`}
              >
                <Icon className="h-6 w-6" />
              </button>
            ))}
            <button
              type="button"
              aria-label="Close"
              onClick={() => setIndex(null)}
              className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:rotate-90 hover:bg-brand"
            >
              <X className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* =====================================================================
   4. Build your Koththu
===================================================================== */
const PROTEINS = [
  { id: 'Chicken', emoji: '🍗' },
  { id: 'Lamb', emoji: '🐑' },
  { id: 'Beef', emoji: '🥩' },
];
const HEAT = ['Mild', 'Medium', 'Hot', 'Sri Lankan hot'];

export function KoththuBuilder() {
  const [protein, setProtein] = useState('Chicken');
  const [cheese, setCheese] = useState(false);
  const [heat, setHeat] = useState(1);
  const order = `${cheese ? 'Cheese ' : ''}${protein} Koththu`;

  return (
    <section className="relative overflow-hidden py-28 sm:py-32">
      <div className="blob left-1/3 top-10 h-96 w-96 bg-brand" />
      <div className="container-x relative">
        <div className="card grid gap-12 overflow-hidden p-6 sm:p-10 lg:grid-cols-2 lg:p-14">
          <div>
            <span className="eyebrow">
              <span className="h-px w-8 bg-brand/60" /> Make it yours
            </span>
            <h2 className="mt-3 text-4xl font-black leading-[1.05] sm:text-5xl">
              Build your <span className="text-gradient italic">koththu</span>
            </h2>
            <p className="mt-4 text-muted">Pick your meat, decide on cheese, choose your heat — then just read it out when you call.</p>

            <div className="mt-9 space-y-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted">1 · Protein</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {PROTEINS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setProtein(p.id)}
                      aria-pressed={protein === p.id}
                      className={`chip relative !px-5 !py-3 ${protein === p.id ? 'border-transparent text-white' : 'hover:border-brand'}`}
                    >
                      {protein === p.id && (
                        <motion.span
                          layoutId="protein-pill"
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-brand to-chili"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        />
                      )}
                      <span className="relative">
                        {p.emoji} {p.id}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted">2 · Add cheese?</p>
                <button
                  type="button"
                  onClick={() => setCheese((c) => !c)}
                  aria-pressed={cheese}
                  className={`mt-3 flex h-12 w-24 items-center rounded-full border px-1 transition-colors ${
                    cheese ? 'border-gold bg-gold/30' : 'border-ink/15 bg-ink/5'
                  }`}
                >
                  <motion.span
                    className="grid h-10 w-10 place-items-center rounded-full bg-surface text-xl shadow-lg"
                    animate={{ x: cheese ? 44 : 0, rotate: cheese ? 360 : 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  >
                    🧀
                  </motion.span>
                </button>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted">
                  3 · Heat · <span className="text-chili">{HEAT[heat]}</span>
                </p>
                <div className="relative mt-4 h-3 max-w-xs rounded-full bg-ink/10">
                  <motion.div
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-gold via-brand to-chili"
                    animate={{ width: `${(heat / 3) * 100}%` }}
                    transition={{ type: 'spring', stiffness: 200, damping: 25 }}
                  />
                  {HEAT.map((h, i) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setHeat(i)}
                      aria-label={h}
                      aria-pressed={heat === i}
                      className={`absolute top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 bg-surface text-base shadow-md transition hover:scale-110 ${
                        i <= heat ? 'border-chili' : 'border-ink/15 grayscale'
                      }`}
                      style={{ left: `${(i / 3) * 100}%` }}
                    >
                      {i === 3 ? '🔥' : '🌶️'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* plate + ticket */}
          <div className="relative flex flex-col items-center">
            <div className="relative aspect-square w-full max-w-[20rem]">
              <div className="absolute -inset-4 animate-spin-slow rounded-full border-2 border-dashed border-brand/40" />
              <motion.div
                key={`${protein}-${cheese}-${heat}`}
                initial={{ rotate: -20, scale: 0.92 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 14 }}
                className="relative h-full w-full overflow-hidden rounded-full p-2 shadow-[0_30px_60px_-20px_rgb(0_0_0/.6)] [background:linear-gradient(135deg,rgb(255_255_255/.4),rgb(255_255_255/.05))]"
              >
                <div className="relative h-full w-full overflow-hidden rounded-full">
                  <Img src="/images/hd/chicken-koththu" alt="Koththu" sizes="320px" className="h-full w-full scale-[1.35] object-cover" />
                  <AnimatePresence>
                    {cheese && (
                      <motion.div
                        className="absolute inset-0 grid place-items-center bg-gold/20"
                        initial={{ opacity: 0, scale: 1.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                      >
                        <span className="text-7xl drop-shadow-xl">🧀</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
              <Steam className="-top-4 left-1/2 -translate-x-1/2" />
              <div className="absolute -right-3 top-2 flex flex-col gap-1">
                <AnimatePresence>
                  {Array.from({ length: heat + 1 }).map((_, i) => (
                    <motion.span
                      key={i}
                      className="text-3xl drop-shadow"
                      initial={{ scale: 0, rotate: -90, x: 20 }}
                      animate={{ scale: 1, rotate: 0, x: 0 }}
                      exit={{ scale: 0 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 14, delay: i * 0.05 }}
                    >
                      🌶️
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            <div className="glass mt-10 w-full max-w-sm rounded-3xl p-6 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">Your order</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={order + heat}
                  className="mt-2 font-display text-2xl font-bold"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  1 × {order}
                  <span className="block font-sans text-sm font-medium text-chili">{HEAT[heat]}</span>
                </motion.p>
              </AnimatePresence>
              <a href={SITE.phoneHref} className="btn-primary mt-5 w-full">
                <Phone className="h-4 w-4" /> Call it in · {SITE.phone}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   5. Spice-dust cursor trail (desktop, canvas)
===================================================================== */
export function SpiceTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = ref.current;
    if (!fine || reduce || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = ['247,189,72', '242,140,40', '230,57,70', '255,220,150'];
    type P = { x: number; y: number; vx: number; vy: number; life: number; size: number; c: string };
    const parts: P[] = [];
    let raf = 0;
    let last = 0;

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.life -= 0.022;
        if (p.life <= 0) {
          parts.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.fillStyle = `rgba(${p.c},${p.life})`;
        ctx.shadowColor = `rgba(${p.c},${p.life})`;
        ctx.shadowBlur = 8;
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = parts.length ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - last < 24) return;
      last = now;
      for (let k = 0; k < 2; k++) {
        parts.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.8) * 1.2,
          life: 1,
          size: 1.5 + Math.random() * 2.5,
          c: colors[(Math.random() * colors.length) | 0],
        });
      }
      if (parts.length > 160) parts.splice(0, parts.length - 160);
      if (!raf) raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', onMove);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[79] h-full w-full" />;
}

/* =====================================================================
   6. Mobile action bar — Call · Menu · Directions
===================================================================== */
export function MobileActionBar() {
  return (
    <>
      <div className="md:hidden" style={{ height: 'calc(5rem + var(--sab))' }} aria-hidden />
      <motion.nav
        aria-label="Quick actions"
        className="glass fixed inset-x-3 z-40 grid grid-cols-3 gap-1 rounded-full p-1.5 shadow-2xl shadow-black/30 md:hidden"
        style={{ bottom: 'calc(0.75rem + var(--sab))' }}
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ delay: 1, type: 'spring', stiffness: 200, damping: 22 }}
      >
        <a href={SITE.phoneHref} className="flex flex-col items-center gap-0.5 rounded-full py-2 text-xs font-semibold text-on-brand bg-brand">
          <Phone className="h-5 w-5" /> Call
        </a>
        <Link to="/menu" className="flex flex-col items-center gap-0.5 rounded-full py-2 text-xs font-semibold text-ink">
          <UtensilsCrossed className="h-5 w-5 text-brand" /> Menu
        </Link>
        <a href={SITE.mapsLink} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-0.5 rounded-full py-2 text-xs font-semibold text-ink">
          <MapPin className="h-5 w-5 text-brand" /> Directions
        </a>
      </motion.nav>
    </>
  );
}
