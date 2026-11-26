import { motion, useScroll } from 'framer-motion';
import { useRef } from 'react';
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
   - vertical on phones, a wider two-sided roadmap on desktop (4.3)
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
function Chapter({ m, k }: { m: Milestone; k: number }) {
  const Icon = ICONS[k % ICONS.length];
  return (
    <li className="relative grid items-center gap-6 pl-16 sm:pl-24 lg:grid-cols-[20rem_1fr] lg:gap-24 lg:pl-0">
      {/* marker on the line */}
      <span className="absolute left-0 top-10 z-10 grid h-12 w-12 place-items-center rounded-full border-2 border-brand bg-bg text-brand shadow-[0_0_0_8px_rgb(var(--bg))] sm:left-1 sm:h-16 sm:w-16 lg:left-[23rem] lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2" aria-hidden>
        <Icon className="h-5 w-5 sm:h-7 sm:w-7" strokeWidth={1.75} />
      </span>

      <motion.div {...reveal()} className="lg:order-2">
        <p className="font-serif text-4xl font-bold text-brand sm:text-5xl">{m.date}</p>
        <h2 className="mt-2 font-serif text-2xl font-bold leading-tight sm:text-3xl">{m.title}</h2>
        <p className={`mt-3 max-w-md text-[14px] leading-relaxed text-ink/75 sm:text-base `}>{m.text}</p>
      </motion.div>

      {(m.video || m.image) && (
        <motion.div {...reveal(1)} className={`overflow-hidden rounded-[1.5rem] shadow-[0_24px_50px_-28px_rgba(60,30,10,0.6)] lg:order-1`}>
          {m.video ? (
            <video controls muted playsInline preload="none" poster={m.video.poster} className="aspect-[16/10] w-full bg-black object-cover">
              <source src={m.video.src} type="video/mp4" />
            </video>
          ) : (
            <Img
              src={m.image!}
              alt=""
              sizes="(max-width: 1024px) 85vw, 520px"
              className="aspect-[16/10] w-full object-cover transition-transform duration-[1.2s] hover:scale-105"
              style={{ objectPosition: m.focus ?? '50% 50%' }}
            />
          )}
        </motion.div>
      )}
    </li>
  );
}

export default function Journey() {
  const chapters = MILESTONES.filter((m) => !m.anniversary);
  const finale = MILESTONES.find((m) => m.anniversary);
  // progress along the journey (4.5): the line fills as the visitor scrolls
  const track = useRef<HTMLDivElement>(null);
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
        image={PAGES.journey.hero.image?.src ?? "/images/hd/journey-opening"}
      />

      {/* ---------- chapters ---------- */}
      <section id="chapters" className="relative container-x scroll-mt-[calc(var(--hdr,80px)+1rem)] py-16 lg:py-24" aria-label="Our story so far">
        <Garnish kind="walnuts" className="-top-20 right-0 w-32" rotate={6} />
        <Garnish kind="mint" className="left-0 top-[22%] w-40" rotate={8} />
        <Garnish kind="anise" className="right-0 top-[46%] w-48" rotate={7} />
        <Garnish kind="cinnamon" className="left-0 top-[68%] w-44" rotate={-17} />
        <Garnish kind="mint" className="right-[2%] top-[88%] w-32" rotate={-22} />
        <SectionTitle sub={PAGES.journey.timeline.sub}>{withAccent(PAGES.journey.timeline.title, Accent)}</SectionTitle>
        <div ref={track} className="relative mx-auto mt-14 max-w-5xl">
          {/* the line: down the left on phones, down the middle on desktop; the orange fill shows progress */}
          <span className="absolute bottom-0 left-6 top-0 w-[3px] -translate-x-1/2 rounded-full bg-brand/15 sm:left-9 lg:left-[23rem]" aria-hidden />
          <motion.span
            style={{ scaleY: scrollYProgress }}
            className="absolute bottom-0 left-6 top-0 w-[3px] origin-top -translate-x-1/2 rounded-full bg-brand sm:left-9 lg:left-[23rem]"
            aria-hidden
          />
          <ol className="space-y-16 lg:space-y-20">
            {chapters.map((m, k) => (
              <Chapter key={m.id} m={m} k={k} />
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
                  style={{ backgroundImage: 'url(/images/hd/w-pizza.webp)', WebkitBackgroundClip: 'text' }}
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
