import { motion } from 'framer-motion';
import { useMemo, useRef, useState } from 'react';
import { popCls, useSnapRow } from '../hooks/useSnapRow';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, CakeSlice, ChevronsRight, CalendarDays, Flame, Info, Leaf, Pizza, Sandwich, ShoppingBag, type LucideIcon } from 'lucide-react';
import { DishModal, Img } from '../components/Dish';
import PageHero, { heroBtn, accented } from '../components/HeroFrame';
import { PAGES } from '../data/pages';
import { Accent, Page, SectionTitle } from '../components/ui';
import { EASE_OUT } from '../components/Motion';
import { SITE, WEEKLY_SPECIALS, type Category, type Dish } from '../data/site';
import { BADGES, MENUS, SECTIONS, dishesFor } from '../lib/menu';
import { DietChips, PriceLines } from '../components/MenuItem';
import { SpiceMeter } from '../components/Effects';
import { AllergyNotice, MENU_NOTE, MenuFilters, PrintButton, useMenuFilter, useSectionSpy } from '../components/MenuTools';
import Garnish from '../components/Garnish';

/* ----------------------------------------------------------------
   Dine-in menu (follows the approved design).
   White navbar, peach header with a plate on the right, text tabs,
   then one block per course: photo on alternating sides, dishes and
   prices beside it, thin lines between courses. Dinner specials last.
---------------------------------------------------------------- */

/** courses in dining order, each with its icon and photo */
const COURSES: { id: Category; title: string; icon: LucideIcon; image: string; focus?: string }[] = [
  { id: 'starters', title: 'To Start', icon: Leaf, image: '/images/menu/menu_DineInSections_img1' },
  { id: 'grills', title: 'From the Grill', icon: Flame, image: '/images/menu/menu_Dishes_img6' },
  { id: 'pasta', title: 'Pasta & Pizza', icon: Pizza, image: '/images/menu/menu_Dishes_img11' },
  { id: 'burgers', title: 'Burgers', icon: Sandwich, image: '/images/menu/menu_Dishes_img16' },
  { id: 'desserts', title: 'To Finish', icon: CakeSlice, image: '/images/menu/menu_Dishes_img21', focus: '50% 78%' },
];

const peach = 'bg-white/70 ring-1 ring-white/80 shadow-[0_30px_60px_-40px_rgba(120,50,10,0.55)]';

/* ---------- one dish ---------- */
function Row({ dish, onOpen }: { dish: Dish; onOpen: (d: Dish) => void }) {
  const out = !!dish.soldOut;
  const tbc = dish.price === 'Price TBC';
  return (
    <li className="menu-item">
      <button
        type="button"
        disabled={out}
        onClick={() => onOpen(dish)}
        aria-label={`${dish.name}, ${dish.price}. View details`}
        data-cursor="View"
        className={`group block w-full text-left ${out ? 'cursor-not-allowed opacity-50 grayscale' : ''}`}
      >
        <span className="flex items-baseline justify-between gap-6">
          <span className="font-serif text-[1.08rem] font-bold leading-snug transition-colors group-hover:text-brand sm:text-[1.15rem]">
            {dish.name}
            {out && <span className="ml-2 align-middle text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Sold out · {dish.soldOut}</span>}
          </span>
          <span
            className={`shrink-0 font-serif font-bold tabular-nums text-brand underline decoration-brand/30 decoration-1 underline-offset-[5px] ${tbc ? 'text-[13px]' : 'text-[1.05rem]'}`}
          >
            <PriceLines price={dish.price} />
          </span>
        </span>
        {!!dish.badges?.length && (
          <span className="mt-1.5 flex flex-wrap gap-1.5">
            {dish.badges.map((b) => (
              <span key={b} className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand">
                {BADGES[b]}
              </span>
            ))}
          </span>
        )}
        <span className="mt-1 block max-w-lg text-[14px] leading-relaxed text-ink/70">{dish.description}</span>
        {(dish.spice > 0 || !!dish.diet?.length) && (
          <span className="mt-2 flex flex-wrap items-center gap-3">
            <SpiceMeter level={dish.spice} />
            <DietChips dish={dish} />
          </span>
        )}
      </button>
    </li>
  );
}

/* ---------- one course block ---------- */
function Course({ c, dishes, onOpen }: { c: (typeof COURSES)[number]; dishes: Dish[]; onOpen: (d: Dish) => void }) {
  const flip = true; // photo on the right for every course (mockup)
  const Icon = c.icon;
  const hours = SECTIONS.find((s) => s.id === c.id)?.hours?.dineIn; // e.g. "Lunch only" (5.16)
  return (
    <motion.section
      id={`course-${c.id}`}
      data-section
      aria-labelledby={`course-title-${c.id}`}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: EASE_OUT }}
      className={`grid scroll-mt-40 items-center gap-8 py-10 lg:gap-14 lg:py-12 ${flip ? 'lg:grid-cols-[1fr_0.72fr]' : 'lg:grid-cols-[0.72fr_1fr]'}`}
    >
      <div className={`no-print overflow-hidden rounded-[1.75rem] shadow-[0_30px_60px_-36px_rgba(120,50,10,0.55)] ${flip ? 'lg:order-2' : ''}`}>
        <Img
          src={c.image}
          alt=""
          sizes="(max-width: 1024px) 92vw, 440px"
          className="aspect-[4/3] w-full object-cover transition-transform duration-[1.2s] hover:scale-105"
          style={{ objectPosition: c.focus ?? '50% 50%' }}
        />
      </div>
      <div className={flip ? 'lg:order-1' : ''}>
        <div className="flex items-center gap-3">
          <Icon className="h-8 w-8 shrink-0 text-brand" strokeWidth={1.75} aria-hidden />
          <h2 id={`course-title-${c.id}`} className="font-serif text-3xl font-bold sm:text-[2.1rem]">
            {c.title}
          </h2>
        </div>
        {hours && <span className="mt-3 inline-block rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">{hours}</span>}
        <span className="mt-2 block h-[3px] w-12 rounded-full bg-brand" aria-hidden />
        <ul className="mt-6 space-y-5">
          {dishes.map((d) => (
            <Row key={d.id} dish={d} onOpen={onOpen} />
          ))}
        </ul>
      </div>
    </motion.section>
  );
}

/* ---------- dinner specials ---------- */
// Phones: one special at a time, with arrows, dots and a swipe hint. Wider screens: three across.
function DinnerSpecials() {
  // phones: the special in view centred, its neighbours peeking in; it pops forward as you move
  const { ref: row, active, swiped, onScroll, go } = useSnapRow<HTMLUListElement>();
  const count = WEEKLY_SPECIALS.length;

  return (
    <section className="relative no-print container-x pb-20" aria-labelledby="specials-title">
      <Garnish kind="mint" className="-top-6 right-[4%] w-40" rotate={8} />
      <div className={`mx-auto max-w-6xl rounded-[2rem] ${peach} px-5 pb-12 pt-10 text-center sm:px-10`}>
        <SectionTitle id="specials-title" sub="Chef's picks for a great dine-in experience.">
          Dinner <Accent>Specials</Accent>
        </SectionTitle>
        <div className="relative mt-10">
          <ul
            ref={row}
            onScroll={onScroll}
            className="-mx-5 flex snap-x snap-mandatory overflow-x-auto pt-4 [scrollbar-width:none] sm:pt-0 sm:mx-auto sm:grid sm:px-0 sm:max-w-5xl sm:grid-cols-3 sm:divide-x sm:divide-brand/15 sm:overflow-visible [&::-webkit-scrollbar]:hidden"
          >
            {WEEKLY_SPECIALS.map((s, k) => (
              <li key={s.day} className={`flex w-[54%] shrink-0 snap-center flex-col items-center px-1 first:ml-[23%] last:mr-[23%] sm:w-auto sm:px-4 sm:first:ml-0 sm:last:mr-0 ${popCls(k === active, 'sm')}`}>
                <span className="relative block">
                  <Garnish fixed kind={(['mint', 'anise', 'walnuts'] as const)[k % 3]} className="-right-4 -top-1 z-20 w-12 sm:hidden" rotate={[-14, 18, 6][k % 3]} />
                <span className="block aspect-square w-32 overflow-hidden rounded-full shadow-[0_16px_26px_-14px_rgba(0,0,0,0.45)]">
                  {s.image && <Img src={s.image} alt={s.name} sizes="128px" className="h-full w-full object-cover" />}
                </span>
                </span>
                <span className="mt-5 font-serif text-lg font-bold">{s.name}</span>
                <span className="mt-1.5 max-w-[15rem] text-xs leading-relaxed text-ink/70">{s.blurb}</span>
              </li>
            ))}
          </ul>
        </div>
        {count > 1 && (
          <div className="mt-6 flex flex-col items-center gap-3 sm:hidden">
            <div className="flex items-center gap-2">
              {WEEKLY_SPECIALS.map((s, k) => (
                <button
                  key={s.day}
                  type="button"
                  onClick={() => go(k)}
                  aria-label={`Show ${s.name}`}
                  aria-current={k === active}
                  className={`h-2.5 rounded-full transition-all duration-300 ${k === active ? 'w-7 bg-brand' : 'w-2.5 bg-brand/25 hover:bg-brand/50'}`}
                />
              ))}
            </div>
            <p className={`flex items-center gap-1.5 text-[13px] font-medium text-ink/60 transition-opacity duration-500 ${swiped ? 'opacity-0' : ''}`} aria-hidden>
              Swipe to see more <ChevronsRight className="h-4 w-4 animate-[nudge-x_1.4s_ease-in-out_infinite] text-brand motion-reduce:animate-none" />
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default function DineInMenu() {
  const all = useMemo(() => dishesFor('dineIn'), []);
  const [open, setOpen] = useState<Dish | null>(null);
  const f = useMenuFilter(all);

  /* courses in the section order staff choose (5.4), only those with matching dishes */
  const order = (id: Category) => SECTIONS.findIndex((x) => x.id === id);
  const shown = [...COURSES]
    .sort((a, b) => order(a.id) - order(b.id))
    .map((c) => ({ c, dishes: f.shown.filter((d) => d.category === c.id) }))
    .filter((x) => x.dishes.length);

  /* section links stay visible and highlight the course in view (5.12) */
  const listRef = useRef<HTMLDivElement>(null);
  const { active, jump } = useSectionSpy(listRef, [shown.length, f.q, f.diets.join()]);

  return (
    <Page>
      {/* ---------- header ---------- */}
      <PageHero
        kicker={PAGES.menu.dineInHero.kicker ?? ''}
        title={accented(PAGES.menu.dineInHero.title ?? '')}
        text={PAGES.menu.dineInHero.text}
        image={PAGES.menu.dineInHero.image?.src ?? "/images/menu/menu_DineInHero_img1"}
      >
        <p className="print-only text-sm">
          {SITE.address.full} · {SITE.phone}
        </p>
        <div className="no-print flex flex-wrap gap-4">
          <Link to={MENUS.takeaway.path} className={heroBtn.primary}>
            <ShoppingBag className="h-4 w-4" /> View Take-away Menu
          </Link>
          <Link to="/catering" className={heroBtn.ghost}>
            <CalendarDays className="h-4 w-4" /> Enquire for Catering
          </Link>
        </div>
      </PageHero>

      {/* ---------- course tabs ---------- */}
      <nav aria-label="Menu courses" className="sticky-sub no-print sticky z-30 border-b border-ink/5 bg-bg/95 backdrop-blur-md">
        <div className="container-x">
          <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto py-4 [scrollbar-width:none] lg:justify-between" data-lenis-prevent>
            {shown.map(({ c: t }) => {
              const on = active === `course-${t.id}`;
              return (
                <li key={t.id} className="shrink-0">
                  <a
                    href={`#course-${t.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      jump(`course-${t.id}`);
                    }}
                    aria-current={on ? 'true' : undefined}
                    className={`block rounded-full px-6 py-2.5 text-sm font-semibold transition-colors ${
                      on ? 'bg-brand text-on-brand shadow-[0_10px_20px_-10px_rgb(var(--brand)/0.8)]' : 'text-ink/85 hover:bg-brand/5 hover:text-brand'
                    }`}
                  >
                    {t.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* ---------- courses ---------- */}
      <div className="relative container-x py-6 lg:py-8">
        <Garnish kind="mint" className="-right-6 top-[24%] w-40" rotate={-14} />
        <Garnish kind="walnuts" className="-left-6 top-[48%] w-32" rotate={7} />
        <Garnish kind="mint" className="-left-4 top-[90%] w-32" rotate={-2} />
        <div className="mx-auto max-w-6xl">
          {/* search, dietary filter, print, allergy notice */}
          <div className="no-print flex flex-col gap-4 pt-4 lg:flex-row lg:items-center lg:justify-between">
            <MenuFilters f={f} />
            <div className="flex shrink-0 flex-wrap gap-2">
              <Link to={MENUS.takeaway.path} className="btn border border-ink/15 !px-4 !py-2.5 text-sm hover:border-brand hover:text-brand">
                <ArrowLeftRight className="h-4 w-4" /> {MENUS.takeaway.short} menu
              </Link>
              <PrintButton />
            </div>
          </div>
          <p className="mt-4 text-sm text-muted">{MENU_NOTE}</p>
          <div className="mt-4">
            <AllergyNotice />
          </div>
          <p className="sr-only" role="status">
            {f.filtering ? `${f.shown.length} dishes match` : ''}
          </p>

          <div ref={listRef} className="divide-y divide-ink/10">
            {shown.length === 0 ? (
              <div className="py-20 text-center">
                <p className="font-display text-2xl">No dishes match.</p>
                <p className="mt-2 text-muted">Try another search, or call us. We&apos;re happy to help.</p>
              </div>
            ) : (
              shown.map(({ c, dishes }) => <Course key={c.id} c={c} dishes={dishes} onOpen={setOpen} />)
            )}
          </div>
        </div>

        {/* note */}
        <div className={`mx-auto mt-6 flex max-w-2xl items-center gap-3 rounded-2xl ${peach} px-5 py-3.5`}>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-[1.5px] border-brand text-brand">
            <Info className="h-4 w-4" aria-hidden />
          </span>
          <p className="text-sm leading-relaxed text-ink/80">
            Menu items and prices are subject to change based on seasonality and availability. Allergies? Tell your server or call{' '}
            <a href={SITE.phoneHref} className="font-semibold text-brand hover:underline">
              {SITE.phone}
            </a>
            .
          </p>
        </div>
      </div>

      <div className="pt-8">
        <DinnerSpecials />
      </div>
      <DishModal dish={open} onClose={() => setOpen(null)} />
    </Page>
  );
}
