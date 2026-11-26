/**
 * Showpiece sections — the big "wow" moments of the home page.
 * Every effect is transform / opacity / clip-path only, driven by scroll or
 * pointer through framer-motion, and respects reduced-motion via MotionConfig.
 */
import { AnimatePresence, motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Img } from './Dish';
import { EASE_OUT } from './Motion';

/* ================================================================
   Image trail — photos bloom along the cursor path (desktop only)
================================================================ */
export function useImageTrail(images: string[], enabled: () => boolean = () => true) {
  const ref = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<{ id: number; x: number; y: number; src: string; r: number }[]>([]);
  const last = useRef({ x: -999, y: -999 });
  const n = useRef(0);
  const fine = useRef(false);
  useEffect(() => {
    fine.current = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }, []);

  const onPointerMove = (e: React.PointerEvent) => {
    if (!fine.current || !ref.current || !enabled()) return;
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (Math.hypot(x - last.current.x, y - last.current.y) < 120) return;
    last.current = { x, y };
    const id = ++n.current;
    const src = images[id % images.length];
    setItems((s) => [...s.slice(-8), { id, x, y, src, r: (Math.random() - 0.5) * 18 }]);
    window.setTimeout(() => setItems((s) => s.filter((i) => i.id !== id)), 900);
  };

  const layer = (
    <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden>
      <AnimatePresence>
        {items.map((i) => (
          <motion.div
            key={i.id}
            className="absolute h-60 w-48 overflow-hidden rounded-2xl shadow-2xl"
            style={{ left: i.x - 96, top: i.y - 120 }}
            initial={{ opacity: 0, scale: 0.6, rotate: i.r * 2 }}
            animate={{ opacity: 1, scale: 1, rotate: i.r }}
            exit={{ opacity: 0, scale: 0.85, y: 60, transition: { duration: 0.6, ease: EASE_OUT } }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
          >
            <Img src={i.src} alt="" sizes="200px" className="h-full w-full object-cover" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
  return { ref, onPointerMove, layer };
}

/* ================================================================
   Journey — a pinned section that scrolls sideways through the island
================================================================ */
export type Stop = { image: string; place: string; line: string; credit?: string };

export function Journey({ stops, finale }: { stops: Stop[]; finale: { image: string } }) {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);

  useLayoutEffect(() => {
    const measure = () => track.current && setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section ref={ref} className="relative bg-[#0b1f18] text-[#f3ecdb]" style={{ height: `calc(${dist}px + 100vh)` }} aria-label="From the island to Magill Road">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <motion.div ref={track} style={{ x }} className="flex items-center gap-6 pl-5 pr-[8vw] sm:gap-10 sm:pl-[6vw]">
          {/* intro panel */}
          <div className="w-[86vw] shrink-0 sm:w-[60vw] lg:w-[34vw]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/50">
              <span className="text-[#deac54]">(03)</span> — Where it all comes from
            </p>
            <h2 className="mt-6 font-display text-6xl leading-[0.9] sm:text-7xl lg:text-8xl">
              From the island to <em className="text-[#deac54]">Magill Road</em>
            </h2>
            <p className="mt-8 max-w-sm leading-relaxed text-white/60">
              Misty tea hills, ancient rock fortresses, fishermen on stilts and markets heavy with spice. Every plate we cook carries a
              little of home. Keep scrolling →
            </p>
          </div>

          {stops.map((s, k) => (
            <JourneyCard key={s.place} stop={s} index={k} progress={scrollYProgress} total={stops.length} />
          ))}

          {/* finale — back to the cafe */}
          <div className="relative h-[70vh] w-[86vw] shrink-0 overflow-hidden rounded-3xl sm:w-[60vw] lg:w-[44vw]">
            <Img src={finale.image} alt="Cafe Anthony koththu" sizes="(max-width: 1024px) 90vw, 45vw" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-8 sm:p-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60">And now —</p>
              <p className="mt-3 font-display text-5xl leading-[0.95] sm:text-6xl">
                St Morris, <em className="text-[#deac54]">Adelaide.</em>
              </p>
              <Link to="/menu" className="btn-primary mt-8">
                Taste it yourself <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* progress */}
        <div className="absolute bottom-8 left-5 right-5 h-px bg-white/15 sm:left-[6vw] sm:right-[6vw]">
          <motion.div style={{ scaleX: bar }} className="h-px origin-left bg-[#deac54]" />
        </div>
      </div>
    </section>
  );
}

function JourneyCard({ stop, index, progress, total }: { stop: Stop; index: number; progress: MotionValue<number>; total: number }) {
  // each photo slides a little against the track for depth
  const ix = useTransform(progress, [0, 1], ['8%', '-8%']);
  const tall = index % 2 === 0;
  return (
    <figure className={`shrink-0 ${tall ? 'w-[78vw] sm:w-[46vw] lg:w-[30vw]' : 'w-[86vw] sm:w-[60vw] lg:w-[42vw]'}`}>
      <div className={`relative overflow-hidden rounded-3xl ${tall ? 'h-[62vh]' : 'h-[48vh]'}`}>
        <motion.div style={{ x: ix }} className="absolute -inset-x-[10%] inset-y-0">
          <Img src={stop.image} alt={stop.place} sizes="(max-width: 1024px) 85vw, 45vw" className="h-full w-full object-cover" />
        </motion.div>
        <span className="absolute left-5 top-5 rounded-full bg-black/40 px-3 py-1 text-[11px] font-semibold tabular-nums text-white backdrop-blur">
          {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>
      <figcaption className="mt-5 flex items-baseline justify-between gap-6">
        <span className="font-display text-4xl sm:text-5xl">{stop.place}</span>
        <span className="max-w-[18rem] text-right text-sm text-white/55">{stop.line}</span>
      </figcaption>
    </figure>
  );
}

/* ================================================================
   Spice text — giant letters filled with a moving photograph
================================================================ */
export function SpiceText({ image, top, word }: { image: string; top: string; word: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const pos = useTransform(scrollYProgress, [0, 1], ['0% 30%', '100% 70%']);
  const x1 = useTransform(scrollYProgress, [0, 1], ['-12%', '6%']);
  const x2 = useTransform(scrollYProgress, [0, 1], ['10%', '-6%']);
  return (
    <section ref={ref} className="overflow-hidden py-16 lg:py-24" aria-label={`${top} ${word}`}>
      <motion.p style={{ x: x1 }} className="whitespace-nowrap font-display text-[17vw] leading-[0.85] tracking-[-0.03em] text-transparent [-webkit-text-stroke:1.5px_rgb(var(--ink)/0.7)]" aria-hidden>
        {top}
      </motion.p>
      <motion.p
        style={{ x: x2, backgroundPosition: pos, backgroundImage: `url(${image}.webp)` }}
        className="whitespace-nowrap bg-[length:140%_auto] bg-clip-text text-right font-display text-[26vw] italic leading-[0.85] tracking-[-0.04em] text-transparent [-webkit-background-clip:text]"
        aria-hidden
      >
        {word}
      </motion.p>
    </section>
  );
}

/* ================================================================
   Stacked cards — each dish card pins, then shrinks under the next
================================================================ */
export type StackItem = { image: string; kicker: string; title: string; text: string; tone: string; to?: string };

export function StackCards({ items, header }: { items: StackItem[]; header?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <div ref={ref} className="relative">
      {header}
      {items.map((it, i) => (
        <StackCard key={it.title} item={it} i={i} progress={scrollYProgress} range={[i / items.length, 1]} target={1 - (items.length - i) * 0.04} />
      ))}
    </div>
  );
}

function StackCard({ item, i, progress, range, target }: { item: StackItem; i: number; progress: MotionValue<number>; range: [number, number]; target: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] });
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.5, 1]);
  const scale = useTransform(progress, range, [1, target]);
  return (
    <div ref={ref} className="sticky top-0 flex h-[100svh] items-start justify-center px-4 pt-[9svh] sm:px-8 md:items-center md:pt-0">
      <motion.article
        style={{ scale, top: i * 24 }}
        className={`relative grid h-[70svh] w-full max-w-6xl origin-top md:-mt-[12vh] md:h-[76svh] overflow-hidden rounded-[2rem] shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.5)] md:grid-cols-[1.1fr_1fr] ${item.tone}`}
      >
        <div className="relative h-[28svh] overflow-hidden md:h-full">
          <motion.div style={{ scale: imgScale }} className="h-full w-full">
            <Img src={item.image} alt={item.title} sizes="(max-width: 768px) 100vw, 55vw" className="h-full w-full object-cover" />
          </motion.div>
        </div>
        <div className="flex flex-col justify-between gap-4 p-6 sm:p-10 lg:p-14">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.22em] opacity-70">
            <span>{item.kicker}</span>
            <span className="tabular-nums">0{i + 1}</span>
          </div>
          <div>
            <h3 className="font-display text-4xl leading-[0.92] sm:text-6xl lg:text-7xl">{item.title}</h3>
            <p className="mt-4 line-clamp-3 max-w-md text-sm leading-relaxed opacity-80 sm:mt-5 sm:line-clamp-none sm:text-base">{item.text}</p>
            <Link to={item.to ?? '/menu'} className="mt-5 inline-flex sm:mt-8 items-center gap-2 border-b border-current pb-1 text-sm font-semibold">
              Order this dish <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

/* ================================================================
   Zoom gallery — a collage that blows up to fill the screen
================================================================ */
const ZOOM_POS = [
  'h-[25vh] w-[25vw]',
  '-top-[30vh] left-[5vw] h-[30vh] w-[35vw]',
  '-top-[10vh] -left-[25vw] h-[45vh] w-[20vw]',
  'left-[27.5vw] h-[25vh] w-[25vw]',
  'top-[27.5vh] left-[5vw] h-[25vh] w-[20vw]',
  'top-[27.5vh] -left-[22.5vw] h-[25vh] w-[30vw]',
  'top-[22.5vh] left-[25vw] h-[15vh] w-[15vw]',
];

export function ZoomGallery({ images, caption }: { images: string[]; caption: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const s4 = useTransform(scrollYProgress, [0, 1], [1, 4]);
  const s5 = useTransform(scrollYProgress, [0, 1], [1, 5]);
  const s6 = useTransform(scrollYProgress, [0, 1], [1, 6]);
  const s8 = useTransform(scrollYProgress, [0, 1], [1, 8]);
  const s9 = useTransform(scrollYProgress, [0, 1], [1, 9]);
  const scales = [s4, s5, s6, s5, s6, s8, s9];
  const capOpacity = useTransform(scrollYProgress, [0.75, 0.95], [0, 1]);
  const capY = useTransform(scrollYProgress, [0.75, 1], [30, 0]);

  return (
    <section ref={ref} className="relative h-[300vh]" aria-label="Gallery">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {images.slice(0, 7).map((src, i) => (
          <motion.div key={src + i} style={{ scale: scales[i] }} className="absolute inset-0 flex items-center justify-center">
            <div className={`relative overflow-hidden rounded-xl ${ZOOM_POS[i]}`}>
              <Img src={src} alt="" sizes="(max-width: 768px) 60vw, 35vw" className="h-full w-full object-cover" />
            </div>
          </motion.div>
        ))}
        <motion.div style={{ opacity: capOpacity, y: capY }} className="absolute inset-0 grid place-items-center bg-black/35 px-6 text-center text-white">
          {caption}
        </motion.div>
      </div>
    </section>
  );
}
