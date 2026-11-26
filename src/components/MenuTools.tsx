import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Printer, Search, ShieldAlert, X } from 'lucide-react';
import { SITE, type Diet, type Dish } from '../data/site';
import { PAGES } from '../data/pages';
import { getLenis } from '../hooks/useSmoothScroll';
import { DIETS } from '../lib/menu';

/* ----------------------------------------------------------------
   Shared by the Take-away and Dine-in menus:
   - search by dish name (5.19) and dietary filter (5.15), kept in the URL
   - allergy notice pointing serious allergies to the phone (5.17)
   - print / PDF button (5.20)
   - section links that highlight the section in view (5.12)
---------------------------------------------------------------- */

/** Search text and dietary filter, read from and written to the URL (?q=…&diet=vegan,halal). */
export function useMenuFilter(all: Dish[]) {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const diets = (params.get('diet')?.split(',').filter(Boolean) ?? []) as Diet[];
  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const toggleDiet = (d: Diet) => setParam('diet', (diets.includes(d) ? diets.filter((x) => x !== d) : [...diets, d]).join(','));
  const clear = () => setParams(new URLSearchParams(), { replace: true });
  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return all.filter((d) => (!term || d.name.toLowerCase().includes(term)) && diets.every((t) => d.diet?.includes(t)));
  }, [all, q, diets.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  return { q, diets, shown, filtering: !!q || diets.length > 0, setQ: (v: string) => setParam('q', v), toggleDiet, clear };
}

/** Search box and dietary filter chips. */
export function MenuFilters({ f }: { f: ReturnType<typeof useMenuFilter> }) {
  return (
    <div className="no-print flex flex-col gap-4 lg:flex-row lg:items-center">
      <label className="relative block lg:w-80">
        <span className="sr-only">Search dishes by name</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={f.q}
          onChange={(e) => f.setQ(e.target.value)}
          placeholder="Search dishes…"
          className="w-full rounded-full border border-ink/10 bg-white/80 py-3 pl-11 pr-4 text-base outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by dietary need">
        {DIETS.map((t) => {
          const on = f.diets.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={on}
              onClick={() => f.toggleDiet(t.id)}
              className={`rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                on ? 'border-leaf bg-leaf text-white' : 'border-ink/15 text-ink/80 hover:border-leaf hover:text-leaf'
              }`}
            >
              {t.label}
            </button>
          );
        })}
        {f.filtering && (
          <button type="button" onClick={f.clear} className="inline-flex items-center gap-1 px-2 py-2 text-[13px] font-semibold text-brand">
            <X className="h-4 w-4" /> Clear
          </button>
        )}
      </div>
    </div>
  );
}

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="no-print btn border border-ink/15 !px-4 !py-2.5 text-sm hover:border-brand hover:text-brand">
      <Printer className="h-4 w-4" /> Print / PDF
    </button>
  );
}

export function AllergyNotice() {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-brand/25 bg-brand/5 p-4 text-sm leading-relaxed text-ink/80 sm:p-5">
      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
      <p>
        <strong>Allergy notice:</strong>{' '}
        {PAGES.menu.allergyNotice || "Dietary tags are a guide only and we can't guarantee any dish is free from allergens. If you have a serious allergy, please call us before ordering:"}{' '}
        <a href={SITE.phoneHref} className="tap-line inline-block py-1 font-semibold text-brand underline-offset-2 hover:underline">
          {SITE.phone}
        </a>
      </p>
    </div>
  );
}

/** Note shown on both menus: the two menus can differ (5.3) and prices are A$ incl. GST (5.18). */
export const MENU_NOTE = 'All prices are in Australian dollars and include GST. Dishes and prices can differ between our take-away and dine-in menus.';

/** Tracks which section (elements with `data-section` inside `root`) is in view, and scrolls to one. */
export function useSectionSpy(root: React.RefObject<HTMLElement>, deps: unknown[]) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const els = Array.from(root.current?.querySelectorAll<HTMLElement>('[data-section]') ?? []);
    if (!els.length) return;
    // the active section is the last one whose top has passed 40% of the screen
    const onScroll = () => {
      const line = window.innerHeight * 0.4;
      let id = els[0].id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) id = el.id;
      setActive(id);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const offset = -(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 0) - 70;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(el, { offset });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: 'smooth' });
    setActive(id);
  };
  return { active, jump };
}
