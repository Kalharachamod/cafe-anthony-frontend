import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Leaf } from 'lucide-react';
import { HatMark } from './Logo';
import { EASE_OUT } from './Motion';
import { Plate } from './Plated';
import { CATEGORIES, MENU, SITE, type Category, type Dish } from '../data/site';

export const HEAT = ['Mild', 'Mild', 'Medium', 'Hot'];
const CATS = CATEGORIES.filter((c) => c.id !== 'all') as { id: Category; label: string }[];

/** Two-line headline + tagline per category (the "Food / Zone" block). */
const TITLES: Record<Category, [string, string, string]> = {
  grills: ['Off the', 'Grill', 'Char-grilled over high heat, rested and served hot.'],
  pasta: ['Pasta &', 'Pizza', 'Fresh pasta and stone-baked pizza, made to order.'],
  burgers: ['Stacked', 'Burgers', 'Toasted buns, juicy fillings, golden chips.'],
  starters: ['Starters &', 'Salads', 'Crispy bites and fresh plates to share.'],
  desserts: ['Sweet', 'Endings', 'A little something to finish the meal.'],
};

const no = (d: Dish) => String(MENU.findIndex((m) => m.id === d.id) + 1).padStart(2, '0');

/* ------------------------------------------------------------------
   Showcase panel — title left, big plate centre, dish pills right
------------------------------------------------------------------- */
export function Showcase({ list: all, label, onOpen }: { list: Dish[]; label: string; onOpen: (d: Dish) => void }) {
  const cats = useMemo(() => CATS.filter((c) => all.some((d) => d.category === c.id && d.image)), [all]);
  const [cat, setCat] = useState<Category>(cats[0]?.id ?? 'grills');
  const [i, setI] = useState(0);
  const list = useMemo(() => all.filter((d) => d.category === cat && d.image), [all, cat]);
  const dish = list[Math.min(i, list.length - 1)];
  const [t1, t2, tag] = TITLES[cat];

  useEffect(() => {
    setI(0);
  }, [cat]);
  if (!dish) return null;

  return (
    <div className="relative overflow-hidden text-ink">
      {/* top bar: label + category tabs */}
      <div className="relative z-20 flex flex-col gap-4 px-6 pt-6 sm:px-10 sm:pt-8 lg:flex-row lg:items-center lg:justify-between">
        <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-muted">
          <HatMark className="h-5 w-6 text-brand" /> {label}
        </span>
        <LayoutGroup>
          <nav aria-label="Menu categories" className="-mx-2 flex gap-1 overflow-x-auto px-2 [scrollbar-width:none]" data-lenis-prevent>
            {cats.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(c.id)}
                aria-pressed={cat === c.id}
                className={`relative shrink-0 px-3.5 py-2 text-[14px] transition-colors ${cat === c.id ? 'text-brand' : 'text-muted hover:text-ink'}`}
              >
                {c.label}
                {cat === c.id && (
                  <motion.span
                    layoutId="zone-tab"
                    className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-brand"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
              </button>
            ))}
          </nav>
        </LayoutGroup>
      </div>

      <div className="grid items-center gap-10 pb-10 pt-6 lg:grid-cols-[1fr_1.2fr_1fr] lg:gap-4 lg:pb-14">
        {/* left: big serif title */}
        <div className="px-6 sm:px-10 lg:pl-14 lg:pr-0">
          <AnimatePresence mode="wait">
            <motion.div key={cat} exit={{ opacity: 0, x: -30, transition: { duration: 0.25 } }}>
              <h2 className="font-serif text-[3.6rem] leading-[0.95] sm:text-7xl xl:text-[6.2rem]" aria-label={`${t1} ${t2}`}>
                {[t1, t2].map((w, k) => (
                  <span key={w} className="block overflow-hidden pb-[0.08em]" aria-hidden>
                    <motion.span
                      className={`block ${k ? 'pl-[0.5em]' : ''}`}
                      initial={{ y: '105%' }}
                      animate={{ y: '0%' }}
                      transition={{ delay: k * 0.1, duration: 0.9, ease: EASE_OUT }}
                    >
                      {w}
                    </motion.span>
                  </span>
                ))}
              </h2>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.7, ease: EASE_OUT }}
                className="mt-6 flex items-start gap-4 text-muted"
              >
                <span className="mt-3 h-0.5 w-14 shrink-0 bg-ink" />
                <span className="max-w-[15rem] text-[14px] leading-snug">{tag}</span>
              </motion.p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* centre: plate with vertical ghost text, order pill, dots */}
        <div className="relative flex flex-col items-center px-6">
          <span
            aria-hidden
            className="pointer-events-none absolute left-[4%] top-1/2 hidden -translate-y-1/2 select-none font-sans lg:block text-[6rem] font-black uppercase leading-none tracking-[0.06em] text-brand/[0.09] [writing-mode:vertical-rl] sm:text-[8.5rem]"
          >
            {t2}
          </span>
          <div className="relative w-[78vw] max-w-[22rem] lg:w-full lg:max-w-[25rem]">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.button
                key={dish.id}
                type="button"
                onClick={() => onOpen(dish)}
                aria-label={`View ${dish.name}`}
                data-cursor="View"
                className="block w-full"
                initial={{ opacity: 0, rotate: -90, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.8 }}
                transition={{ duration: 0.9, ease: EASE_OUT }}
              >
                <Plate
                  src={dish.image!}
                  alt={dish.name}
                  white
                  eager
                  sizes="(max-width: 1024px) 78vw, 400px"
                  className="w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.25)]"
                />
              </motion.button>
            </AnimatePresence>
          </div>

          <a
            href={SITE.phoneHref}
            className="relative z-10 -mt-6 inline-flex items-center gap-3 rounded-full bg-brand px-7 py-3 text-on-brand shadow-[0_16px_30px_-12px_rgb(var(--brand)/0.9)] transition-transform duration-300 hover:-translate-y-0.5 active:scale-95"
          >
            <span className="font-display text-xl tabular-nums">{dish.price || `No. ${no(dish)}`}</span>
            <span className="text-sm font-semibold uppercase tracking-[0.12em]">Order</span>
            <ChevronRight className="h-5 w-5" />
          </a>
          <p className="mt-3 text-center text-sm font-medium">{dish.name}</p>

          <div className="mt-4 flex gap-3">
            {list.map((d, k) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setI(k)}
                aria-label={`Show ${d.name}`}
                className={`tap-dot h-2 rounded-full transition-all duration-500 ${d.id === dish.id ? 'w-6 bg-brand' : 'w-2 bg-ink/25 hover:bg-ink/50'}`}
              />
            ))}
          </div>
        </div>

        {/* right: dish pills that run off the panel edge */}
        <ul className="flex flex-col items-end gap-4 pl-6 sm:pl-10 lg:pl-0">
          {list.map((d, k) => {
            const on = d.id === dish.id;
            return (
              <motion.li
                key={d.id}
                initial={{ opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: k * 0.07, duration: 0.7, ease: EASE_OUT }}
                className={`transition-[width] duration-500 [transition-timing-function:cubic-bezier(.23,1,.32,1)] ${on ? 'w-full' : 'w-[90%]'}`}
              >
                <button
                  type="button"
                  onClick={() => setI(k)}
                  aria-pressed={on}
                  className={`flex w-full items-center gap-4 rounded-full py-3 pl-3 pr-6 text-left transition-colors duration-500 ${
                    on
                      ? 'bg-brand text-on-brand shadow-[0_20px_40px_-20px_rgb(var(--brand)/0.9)]'
                      : 'bg-surface shadow-[0_14px_34px_-18px_rgba(0,0,0,0.35)] ring-1 ring-ink/5 hover:ring-brand/40'
                  }`}
                >
                  <span className={`block shrink-0 transition-all duration-500 ${on ? 'w-20' : 'w-16'}`}>
                    <Plate src={d.image!} alt="" white sizes="80px" className="w-full" />
                  </span>
                  <span className="min-w-0">
                    <span className={`flex items-center gap-1.5 text-[11px] font-semibold uppercase leading-tight tracking-[0.08em] ${on ? '' : 'text-brand'}`}>
                      {d.name}
                      {d.veg && <Leaf className="h-3 w-3 shrink-0" />}
                    </span>
                    <span className={`mt-1 block font-display tabular-nums ${on ? 'text-2xl' : 'text-xl text-brand'}`}>{d.price || `No. ${no(d)}`}</span>
                    {on && <span className="mt-0.5 block text-[11px] opacity-85">{HEAT[d.spice]} spice</span>}
                  </span>
                </button>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

