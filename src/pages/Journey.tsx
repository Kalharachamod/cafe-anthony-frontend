import { motion, useScroll, type MotionValue } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarHeart, ConciergeBell, Leaf, Store, Users, type LucideIcon } from 'lucide-react';
import { Img } from '../components/Dish';
import { EASE_OUT } from '../components/Motion';
import PageHero, { HeroAccent, accented } from '../components/HeroFrame';
import { PAGES } from '../data/pages';
import { withAccent } from '../lib/accent';
import { Accent, Page, SectionTitle } from '../components/ui';
import { MILESTONES, type Milestone } from '../data/journey';
import { SITE } from '../data/site';
import Garnish from '../components/Garnish';

/* ----------------------------------------------------------------
   Our Journey (requirements 4.1 to 4.8):
   - timeline from opening in 2016 to the 2026 anniversary (4.1)
   - each milestone: date, title, short text, optional photo or video (4.2)
   - a winding S-curve down the middle on every screen size,
     with milestones zigzagging on alternate sides (4.3)
   - milestones appear on scroll; the line fills to show progress (4.5)
   - the anniversary stands out as the end point (4.6)
   - milestones live in src/data/journey.ts (4.7, admin area to come)
   - "See the menu" button at the end (4.8)
---------------------------------------------------------------- */

const ICONS: LucideIcon[] = [Store, Leaf, Users, ConciergeBell, CalendarHeart];

const reveal = (k = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.75, delay: k * 0.08, ease: EASE_OUT },
});

/** single bay leaf used as garnish on the banner */
function BayLeaf({ className = '', flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 60 30" className={`drop-shadow-[0_8px_8px_rgba(0,0,0,0.25)] ${className}`} style={flip ? { transform: 'scaleX(-1)' } : undefined} aria-hidden>
      <defs>
        <linearGradient id="bay" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7ccf4a" />
          <stop offset="1" stopColor="#2f7d1c" />
        </linearGradient>
      </defs>
      <path d="M2 15C14 2 40 0 58 15 40 30 14 28 2 15z" fill="url(#bay)" />
      <path d="M4 15h50" stroke="#2c5a28" strokeOpacity=".5" strokeWidth="1" />
    </svg>
  );
}

/* ---------- one milestone ---------- */
// Every screen size: milestones alternate sides of the winding line down the middle (photo
// left / words right, then the other way round), and the marker swings left and right with
// the curve. Phones get the same zigzag, scaled down.
function Chapter({ m, k, markerRef }: { m: Milestone; k: number; markerRef: (el: HTMLSpanElement | null) => void }) {
  const Icon = ICONS[k % ICONS.length];
  const flip = k % 2 === 1; // words on the left, photo on the right
  return (
    <li className="relative grid grid-cols-2 items-center gap-x-14 sm:gap-x-28 lg:gap-x-56">
      {/* marker on the line */}
      <span
        ref={markerRef}
        className={`absolute top-1/2 z-10 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-brand bg-bg text-brand shadow-[0_0_0_6px_rgb(var(--bg))] sm:h-14 sm:w-14 lg:h-16 lg:w-16 lg:shadow-[0_0_0_8px_rgb(var(--bg))] ${
          flip
            ? 'left-[calc(50%_+_0.9rem)] sm:left-[calc(50%_+_2rem)] lg:left-[calc(50%_+_4.5rem)]'
            : 'left-[calc(50%_-_0.9rem)] sm:left-[calc(50%_-_2rem)] lg:left-[calc(50%_-_4.5rem)]'
        }`}
        aria-hidden
      >
        <Icon className="h-4 w-4 sm:h-6 sm:w-6 lg:h-7 lg:w-7" strokeWidth={1.75} />
      </span>

      <motion.div {...reveal()} className={flip ? 'col-start-1 row-start-1 text-right' : 'col-start-2 row-start-1'}>
        <p className="font-serif text-xl font-bold leading-tight text-brand sm:text-4xl lg:text-5xl">{m.date}</p>
        <h2 className="mt-1 font-serif text-[15px] font-bold leading-snug sm:mt-2 sm:text-2xl lg:text-3xl">{m.title}</h2>
        <p className={`mt-1.5 max-w-md text-[12px] leading-snug text-ink/75 sm:mt-3 sm:text-[15px] sm:leading-relaxed lg:text-base ${flip ? 'ml-auto' : ''}`}>{m.text}</p>
      </motion.div>

      {(m.video || m.image) && (
        <motion.div
          {...reveal(1)}
          className={`relative row-start-1 rounded-2xl shadow-[0_24px_50px_-28px_rgba(60,30,10,0.6)] sm:rounded-[1.5rem] ${flip ? 'col-start-2' : 'col-start-1'}`}
        >
          {/* phones and tablets: every other photo gets a garnish on its outer top corner */}
          {k % 2 === 0 && (
            <Garnish fixed kind={(['mint', 'walnuts', 'cinnamon'] as const)[(k / 2) % 3]} className="-left-3 -top-4 z-20 w-14 sm:w-20 lg:hidden" rotate={[-14, 6, 20][(k / 2) % 3]} />
          )}
          <div className="overflow-hidden rounded-2xl sm:rounded-[1.5rem]">
          {m.video ? (
            <video controls muted playsInline preload="none" poster={m.video.poster} className="aspect-[4/5] w-full bg-black object-cover sm:aspect-[16/10]">
              <source src={m.video.src} type="video/mp4" />
            </video>
          ) : (
            <Img
              src={m.image!}
              alt=""
              sizes="(max-width: 640px) 42vw, (max-width: 1024px) 40vw, 520px"
              className="aspect-[4/5] w-full sm:aspect-[16/10] object-cover transition-transform duration-[1.2s] hover:scale-105"
              style={{ objectPosition: m.focus ?? '50% 50%' }}
            />
          )}
          </div>
        </motion.div>
      )}
    </li>
  );
}

/* ---------- the winding line through the markers ---------- */
/**
 * Draws an S-shaped line through the centre of every marker (measured from the page,
 * so it follows the real layout), plus an orange copy that fills as the visitor
 * scrolls (4.5). The markers swing left and right, so the line snakes between them on
 * every screen size.
 */
function WindingLine({ track, markers, progress }: { track: React.RefObject<HTMLDivElement>; markers: React.MutableRefObject<(HTMLSpanElement | null)[]>; progress: MotionValue<number> }) {
  const [shape, setShape] = useState<{ d: string; w: number; h: number } | null>(null);

  useEffect(() => {
    const box = track.current;
    if (!box) return;
    const draw = () => {
      const b = box.getBoundingClientRect();
      const pts = markers.current
        .filter((el): el is HTMLSpanElement => !!el)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top] as const;
        });
      if (!pts.length) return;
      let d = `M ${pts[0][0]} 0 L ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i];
        const [x2, y2] = pts[i + 1];
        const h = (y2 - y1) / 2;
        // vertical at each marker, so the line swings smoothly from one side to the other
        d += ` C ${x1} ${y1 + h}, ${x2} ${y2 - h}, ${x2} ${y2}`;
      }
      const [xl] = pts[pts.length - 1];
      d += ` L ${xl} ${b.height}`;
      setShape({ d, w: b.width, h: b.height });
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(box);
    window.addEventListener('resize', draw);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', draw);
    };
  }, [track, markers]);

  if (!shape) return null;
  return (
    <svg className="pointer-events-none absolute inset-0 overflow-visible" width={shape.w} height={shape.h} viewBox={`0 0 ${shape.w} ${shape.h}`} aria-hidden>
      <path d={shape.d} fill="none" stroke="rgb(var(--brand) / 0.15)" strokeWidth={3} strokeLinecap="round" />
      <motion.path d={shape.d} fill="none" stroke="rgb(var(--brand))" strokeWidth={3} strokeLinecap="round" style={{ pathLength: progress }} />
    </svg>
  );
}

export default function Journey() {
  const chapters = MILESTONES.filter((m) => !m.anniversary);
  const finale = MILESTONES.find((m) => m.anniversary);
  // progress along the journey (4.5): the line fills as the visitor scrolls
  const track = useRef<HTMLDivElement>(null);
  const markers = useRef<(HTMLSpanElement | null)[]>([]);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start 70%', 'end 70%'] });
  const first = MILESTONES[0]?.date.match(/\d{4}/)?.[0] ?? String(SITE.since);
  const last = finale?.date.match(/\d{4}/)?.[0] ?? '';

  return (
    <Page>
      {/* ---------- hero ---------- */}
      <PageHero
        kicker={PAGES.journey.hero.kicker ?? ''}
        title={PAGES.journey.hero.title ? accented(PAGES.journey.hero.title) : <>{first} <HeroAccent>to</HeroAccent> {last}</>}
        text={PAGES.journey.hero.text}
        image={PAGES.journey.hero.image?.src ?? "/images/our-journey/ourJourney_Milestones_img1"}
      />

      {/* ---------- chapters ---------- */}
      <section id="chapters" className="relative container-x scroll-mt-[calc(var(--hdr,80px)+1rem)] py-16 lg:py-24" aria-label="Our story so far">
        <Garnish kind="walnuts" className="-top-20 right-0 w-32" rotate={6} />
        <Garnish kind="mint" className="left-0 top-[22%] w-40" rotate={8} />
        <Garnish kind="anise" className="right-0 top-[46%] w-48" rotate={7} />
        <Garnish kind="cinnamon" className="left-0 top-[68%] w-44" rotate={-17} />
        <Garnish kind="mint" className="right-[2%] top-[88%] w-32" rotate={-22} />
        <SectionTitle sub={PAGES.journey.timeline.sub}>{withAccent(PAGES.journey.timeline.title, Accent)}</SectionTitle>
        <div ref={track} className="relative mx-auto mt-14 max-w-6xl">
          {/* the winding line snaking down the middle on every screen size; the orange fill shows progress */}
          <WindingLine track={track} markers={markers} progress={scrollYProgress} />
          <ol className="space-y-12 sm:space-y-16 lg:space-y-24">
            {chapters.map((m, k) => (
              <Chapter key={m.id} m={m} k={k} markerRef={(el) => (markers.current[k] = el)} />
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- anniversary banner ---------- */}
      {finale && (
        <section className="container-x pb-20" aria-labelledby="anniversary-title">
          <motion.div {...reveal()} className="relative isolate mx-auto max-w-6xl">
            {/* wavy orange shape */}
            <svg viewBox="0 0 1200 420" preserveAspectRatio="none" className="absolute inset-0 -z-10 h-full w-full drop-shadow-[0_40px_50px_rgba(214,78,22,0.35)]" aria-hidden>
              <defs>
                <linearGradient id="banner-orange" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#ff6b2c" />
                  <stop offset="1" stopColor="#f2791f" />
                </linearGradient>
              </defs>
              <path
                d="M40 70 C 230 30 430 20 650 46 C 860 70 1000 30 1140 22 Q1200 20 1200 80 L1200 330 Q1200 392 1140 396 C 930 412 700 372 470 392 C 300 406 150 414 64 410 Q0 406 0 346 L0 120 Q0 80 40 70 Z"
                fill="url(#banner-orange)"
              />
            </svg>
            <BayLeaf className="absolute -left-3 top-0 w-16 -rotate-[35deg]" />
            <BayLeaf flip className="absolute -right-2 top-0 w-14 rotate-[30deg]" />

            <div className="grid items-center gap-8 px-6 pb-14 pt-16 text-white sm:px-12 lg:grid-cols-[auto_auto_1fr] lg:gap-10 lg:pb-14 lg:pt-16">
              {/* photo-filled 10 */}
              <div className="flex flex-col items-center">
                <span
                  className="block bg-cover bg-center bg-clip-text font-serif text-[8.5rem] font-bold leading-[0.8] tracking-[-0.04em] text-transparent [filter:drop-shadow(0_14px_20px_rgba(120,40,0,0.35))] sm:text-[12rem] lg:text-[13rem]"
                  style={{ backgroundImage: 'url(/images/our-journey/ourJourney_TenYears_img1.webp)', WebkitBackgroundClip: 'text' }}
                  aria-hidden
                >
                  10
                </span>
                <span className="mt-3 text-2xl font-semibold tracking-[0.5em] sm:text-3xl">YEARS</span>
              </div>

              <span className="hidden h-40 w-px bg-white/45 lg:block" aria-hidden />

              <div className="text-center lg:text-left">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/85">{PAGES.journey.finale.kicker}</p>
                <p className="mt-2 font-serif text-5xl font-bold leading-none sm:text-6xl">{finale.date}</p>
                <h2 id="anniversary-title" className="mt-2 font-serif text-3xl font-bold sm:text-[2.2rem]">
                  {finale.title}
                </h2>
                <p className="mx-auto mt-3 max-w-sm leading-relaxed text-white/90 lg:mx-0">{finale.text}</p>
                <Link to="/menu" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink shadow-[0_12px_24px_-12px_rgba(0,0,0,0.4)] transition hover:scale-[1.03]">
                  See the menu <ArrowUpRight className="h-4 w-4 text-brand" />
                </Link>
              </div>

            </div>
          </motion.div>
        </section>
      )}
    </Page>
  );
}
