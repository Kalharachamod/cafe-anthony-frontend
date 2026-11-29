import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ChevronRight, Leaf } from 'lucide-react';
import { Img } from './Dish';
import { HatMark } from './Logo';
import Garnish from './Garnish';
import { EASE_OUT } from './Motion';
import { SITE, type Category, type Dish } from '../data/site';
import { BADGES, SECTIONS } from '../lib/menu';

const HEAT = ['Mild', 'Mild', 'Medium', 'Hot'];

/** A dish photo on a round white plate. */
function PlatePhoto({ src, alt, sizes, eager, className = '' }: { src?: string; alt: string; sizes: string; eager?: boolean; className?: string }) {
  return (
    <span
      className={`block aspect-square rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff_55%,#efe9e4_100%)] p-[8%] shadow-[0_30px_50px_-22px_rgba(0,0,0,0.35),inset_0_-6px_14px_rgba(0,0,0,0.06)] ${className}`}
    >
      {src ? (
        <Img src={src} alt={alt} sizes={sizes} eager={eager} className="h-full w-full rounded-full object-cover shadow-[inset_0_0_0_1px_rgba(0,0,0,0.04)]" />
      ) : (
        // dishes without a photo: an empty plate with the cafe mark (5.6)
        <span role={alt ? 'img' : undefined} aria-label={alt || undefined} className="grid h-full w-full place-items-center rounded-full bg-[#fbf4ee] ring-1 ring-black/5">
          <HatMark className="h-1/4 w-1/3 text-brand/60" />
        </span>
      )}
    </span>
  );
}

/** Size options from the price label ("250g $28.00 · 400g $36.00"); empty when the dish has one price. */
function sizesOf(price = '') {
  const parts = price.split(' · ');
  return parts.length > 1 ? parts : [];
}
/** Short price for pills: the single price, or "from $28.00" when there are sizes. */
function shortPrice(price = '') {
  const sizes = sizesOf(price);
  if (!sizes.length) return price || 'Price TBC';
  const nums = sizes.map((x) => Number(x.match(/\$(\d+(?:\.\d+)?)/)?.[1])).filter((n) => !Number.isNaN(n));
  return nums.length ? `from $${Math.min(...nums).toFixed(2)}` : 'Price TBC';
}

/** "Pasta & Pizza" → ["Pasta &", "Pizza"]; one word stays on one line. */
function twoLines(label: string): string[] {
  const w = label.split(' ');
  if (w.length < 2) return [label];
  const cut = Math.ceil(w.length / 2);
  return [w.slice(0, cut).join(' '), w.slice(cut).join(' ')];
}

/**
 * "Food Zone" showcase: section tabs, big serif section name on the left,
 * the dish on a turning plate in the middle, and dish pills on the right.
 * Uses the menu's own sections, dishes, descriptions and prices.
 */
export default function Showcase({
  list: all,
  label,
  onOpen,
  toolbar,
  onClear,
}: {
  list: Dish[];
  label: string;
  onOpen: (d: Dish) => void;
  /** filters and buttons shown under the section tabs */
  toolbar?: ReactNode;
  /** clears the filters (shown when nothing matches) */
  onClear?: () => void;
}) {
  const cats = useMemo(() => SECTIONS.filter((s) => all.some((d) => d.category === s.id)), [all]);
  const [cat, setCat] = useState<Category | undefined>(cats[0]?.id);
  const [i, setI] = useState(0);
  const list = useMemo(() => all.filter((d) => d.category === cat), [all, cat]);
  const dish = list[Math.min(i, list.length - 1)];
  const section = cats.find((c) => c.id === cat);

  useEffect(() => setI(0), [cat]);
  // filters can remove the open section: fall back to the first one left
  useEffect(() => {
    if (!cats.some((c) => c.id === cat)) setCat(cats[0]?.id);
  }, [cats, cat]);
  const lines = section ? twoLines(section.label) : [];
  const sizes = sizesOf(dish?.price);

  return (
    <div data-no-reveal className="relative overflow-hidden rounded-[2rem] bg-surface text-ink shadow-[0_40px_80px_-50px_rgba(120,50,10,0.55)] ring-1 ring-ink/5">
      {/* top bar: label + section tabs */}
      <div className="relative z-20 flex flex-col gap-4 px-6 pt-6 sm:px-10 sm:pt-8 lg:flex-row lg:items-center lg:justify-between">
        <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-muted">
          <HatMark className="h-5 w-6 text-brand" /> {label}
        </span>
        <LayoutGroup>
          <nav aria-label="Showcase sections" className="-mx-2 flex gap-1 overflow-x-auto px-2 [scrollbar-width:none]" data-lenis-prevent>
            {cats.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(c.id)}
                aria-pressed={cat === c.id}
                className={`relative shrink-0 px-3.5 py-2 text-[15px] transition-colors ${cat === c.id ? 'text-brand' : 'text-muted hover:text-ink'}`}
              >
                {c.label}
                {cat === c.id && (
                  <motion.span layoutId="zone-tab" className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-brand" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
                )}
              </button>
            ))}
          </nav>
        </LayoutGroup>
      </div>

      {toolbar && <div className="relative z-20 mt-5 border-t border-ink/10 px-6 pt-5 sm:px-10">{toolbar}</div>}

      {!dish || !section ? (
        <div className="px-6 py-20 text-center">
          <p className="font-display text-2xl">No dishes match.</p>
          <p className="mt-2 text-muted">Try another filter, or call us. We&apos;re happy to help.</p>
          {onClear && (
            <button type="button" onClick={onClear} className="btn-primary mt-6 !px-6 !py-2.5 text-sm">
              Clear filters
            </button>
          )}
        </div>
      ) : (
      <div className="grid items-center gap-10 pb-10 pt-6 lg:grid-cols-[1fr_1.2fr_1fr] lg:gap-4 lg:pb-14">
        {/* left: big serif section name + the dish's own description */}
        <div className="px-6 sm:px-10 lg:pl-14 lg:pr-0">
          <AnimatePresence mode="wait">
            <motion.div key={cat} exit={{ opacity: 0, x: -30, transition: { duration: 0.25 } }}>
              <h2 className="font-serif text-[3.2rem] leading-[0.98] sm:text-7xl xl:text-[5.4rem]" aria-label={section.label}>
                {lines.map((w, k) => (
                  <span key={w} className="block overflow-hidden pb-[0.08em]" aria-hidden>
                    <motion.span className={`block ${k ? 'pl-[0.5em]' : ''}`} initial={{ y: '105%' }} animate={{ y: '0%' }} transition={{ delay: k * 0.1, duration: 0.9, ease: EASE_OUT }}>
                      {w}
                    </motion.span>
                  </span>
                ))}
              </h2>
            </motion.div>
          </AnimatePresence>
          <AnimatePresence mode="wait">
            <motion.p
              key={dish.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ delay: 0.2, duration: 0.6, ease: EASE_OUT }}
              className="mt-6 flex items-start gap-4 text-muted"
            >
              <span className="mt-3 h-0.5 w-14 shrink-0 bg-ink" />
              <span className="line-clamp-3 max-w-[16rem] text-[15px] leading-snug">{dish.description}</span>
            </motion.p>
          </AnimatePresence>
        </div>

        {/* centre: plate with vertical ghost text, order pill, dots */}
        <div className="relative flex flex-col items-center px-6">
          <span
            aria-hidden
            className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 select-none font-sans text-[3.2rem] font-black uppercase leading-none tracking-[0.06em] text-brand/[0.09] [writing-mode:vertical-rl] lg:left-[4%] lg:text-[6rem] xl:text-[7.5rem]"
          >
            {lines[lines.length - 1].replace(/&/g, '')}
          </span>
          <div className="relative w-[74vw] max-w-[21rem] lg:w-full lg:max-w-[24rem]">
            {/* phones and tablets: garnish resting on the plate rim (the page has no free edges for the usual ones) */}
            <Garnish fixed kind="mint" className="-right-4 -top-2 w-[5.5rem] lg:hidden" rotate={-18} />
            <Garnish fixed kind="anise" className="-left-7 bottom-8 w-24 lg:hidden" rotate={14} />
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
                <PlatePhoto src={dish.image} alt={dish.name} eager sizes="(max-width: 1024px) 74vw, 384px" />
              </motion.button>
            </AnimatePresence>
          </div>

          <a
            href={SITE.phoneHref}
            className="relative z-10 -mt-6 inline-flex items-center gap-3 rounded-full bg-brand px-7 py-3 text-on-brand shadow-[0_16px_30px_-12px_rgb(var(--brand)/0.9)] transition-transform duration-300 hover:-translate-y-0.5 active:scale-95"
          >
            <span className="font-display text-xl tabular-nums">{shortPrice(dish.price)}</span>
            <span className="text-sm font-semibold uppercase tracking-[0.12em]">Order</span>
            <ChevronRight className="h-5 w-5" />
          </a>
          {dish.badges?.length ? (
            <span className="mt-4 flex flex-wrap justify-center gap-1.5">
              {dish.badges.map((b) => (
                <span key={b} className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand">
                  {BADGES[b]}
                </span>
              ))}
            </span>
          ) : null}
          <p className={`${dish.badges?.length ? 'mt-2' : 'mt-3'} text-center text-sm font-medium`}>{dish.name}</p>
          {sizes.length > 0 && (
            <ul className="mt-3 flex flex-wrap justify-center gap-2" aria-label="Sizes">
              {sizes.map((x) => (
                <li key={x} className="rounded-full border border-brand/30 px-3 py-1 text-xs font-semibold tabular-nums text-ink/80">
                  {x}
                </li>
              ))}
            </ul>
          )}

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
                  className={`flex w-full items-center gap-4 rounded-l-full py-3 pl-3 pr-6 text-left transition-colors duration-500 ${
                    on
                      ? 'bg-brand text-on-brand shadow-[0_20px_40px_-20px_rgb(var(--brand)/0.9)]'
                      : 'bg-surface shadow-[0_14px_34px_-18px_rgba(0,0,0,0.35)] ring-1 ring-ink/5 hover:ring-brand/40'
                  }`}
                >
                  <span className={`block shrink-0 transition-all duration-500 ${on ? 'w-20' : 'w-16'}`}>
                    <PlatePhoto src={d.image} alt="" sizes="80px" />
                  </span>
                  <span className="min-w-0">
                    <span className={`flex items-center gap-1.5 text-[11px] font-semibold uppercase leading-tight tracking-[0.08em] ${on ? '' : 'text-brand'}`}>
                      {d.name}
                      {d.diet?.includes('vegetarian') && <Leaf className="h-3 w-3 shrink-0" />}
                    </span>
                    <span className={`mt-1 block font-display tabular-nums ${on ? 'text-2xl' : 'text-xl text-brand'}`}>{shortPrice(d.price)}</span>
                    {d.badges?.length ? (
                      <span className={`mt-1 block text-[10px] font-bold uppercase tracking-wide ${on ? 'text-white/90' : 'text-brand/80'}`}>
                        {d.badges.map((b) => BADGES[b]).join(' · ')}
                      </span>
                    ) : null}
                    {on && d.spice > 0 && <span className="mt-0.5 block text-[11px] opacity-85">{HEAT[d.spice]} spice</span>}
                  </span>
                </button>
              </motion.li>
            );
          })}
        </ul>
      </div>
      )}
    </div>
  );
}
