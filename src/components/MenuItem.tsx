import { ArrowUpRight } from 'lucide-react';
import type { Dish } from '../data/site';
import { BADGES, DIETS } from '../lib/menu';
import { Img } from './Dish';
import { SpiceMeter } from './Effects';

/** Small coloured dietary chips (V, VG, GF …) with full names for screen readers. */
export function DietChips({ dish, className = '' }: { dish: Dish; className?: string }) {
  if (!dish.diet?.length) return null;
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label="Dietary">
      {DIETS.filter((t) => dish.diet!.includes(t.id)).map((t) => (
        <li key={t.id} title={t.label} className="rounded-full border border-leaf/40 bg-leaf/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-leaf">
          <span aria-hidden>{t.abbr}</span>
          <span className="sr-only">{t.label}</span>
        </li>
      ))}
    </ul>
  );
}

/** Price, with each size option on its own line ("250g $28.00 · 400g $36.00"). */
export function PriceLines({ price = '' }: { price?: string }) {
  const parts = price.split(' · ');
  if (parts.length < 2) return <>{price}</>;
  return (
    <>
      {parts.map((x) => (
        <span key={x} className="block whitespace-nowrap">
          {x}
        </span>
      ))}
    </>
  );
}

/**
 * One line on a printed-style menu: optional round photo, name, price,
 * description, dietary chips and heat. Dishes with a photo open the
 * detail view; dishes without one look complete without it.
 */
export default function MenuItem({ dish, onOpen }: { dish: Dish; onOpen: (d: Dish) => void }) {
  const out = !!dish.soldOut;
  const body = (
    <>
      {dish.image && (
        <span className="relative block h-20 w-20 shrink-0 overflow-hidden rounded-full shadow-[0_10px_24px_-12px_rgba(0,0,0,0.45)] ring-4 ring-surface sm:h-24 sm:w-24">
          <Img src={dish.image} alt="" sizes="96px" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-3">
          <span className="font-display text-xl font-semibold leading-tight transition-colors group-hover:text-brand sm:text-[1.35rem]">{dish.name}</span>
          <span aria-hidden className="mb-1 hidden flex-1 border-b border-dotted border-ink/25 sm:block" />
          <span className={`ml-auto shrink-0 text-right font-display text-lg tabular-nums ${dish.price === 'Price TBC' ? 'text-sm font-sans font-semibold text-muted' : 'text-brand'}`}>
            <PriceLines price={dish.price} />
          </span>
        </span>
        {(dish.badges?.length || out) && (
          <span className="mt-1.5 flex flex-wrap gap-1.5">
            {out && <span className="rounded-full bg-ink/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-bg">Sold out · {dish.soldOut}</span>}
            {dish.badges?.map((b) => (
              <span key={b} className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand">
                {BADGES[b]}
              </span>
            ))}
          </span>
        )}
        <span className="mt-2 block text-sm leading-relaxed text-muted">{dish.description}</span>
        <span className="mt-3 flex flex-wrap items-center gap-3">
          <SpiceMeter level={dish.spice} />
          <DietChips dish={dish} />
          {dish.image && !out && (
            <span className="no-print ml-auto inline-flex items-center gap-1 text-xs font-semibold text-brand opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              Details <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          )}
        </span>
      </span>
    </>
  );

  const cls = `group flex w-full items-start gap-4 rounded-2xl p-3 text-left transition-colors sm:gap-5 sm:p-4 ${
    out ? 'opacity-55 grayscale' : dish.image ? 'hover:bg-bg-soft' : ''
  }`;

  return (
    <li className="menu-item">
      {dish.image && !out ? (
        <button type="button" onClick={() => onOpen(dish)} className={cls} aria-label={`${dish.name}, ${dish.price}. View details`} data-cursor="View">
          {body}
        </button>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </li>
  );
}
