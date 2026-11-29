import { useRef, useState } from 'react';

/**
 * A swipeable row of cards on phones (Featured Dishes, Dinner Specials, catering packages):
 * - `active`: the card nearest the middle (for the dots and the "pop" of the card in view)
 * - `swiped`: the visitor has moved along (hides the "Swipe to see more" hint)
 * - `go(i)`: bring card i to the middle (arrows and dots)
 * Put `ref` and `onScroll` on the scrolling list; each direct child is one card.
 */
export function useSnapRow<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [active, setActive] = useState(0);
  const [swiped, setSwiped] = useState(false);

  const cards = () => [...(ref.current?.children ?? [])] as HTMLElement[];

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    const dist = (c: HTMLElement) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
    const list = cards();
    setActive(list.reduce((best, c, i) => (dist(c) < dist(list[best]) ? i : best), 0));
    if (el.scrollLeft > 10) setSwiped(true);
  };

  const go = (i: number) => {
    const el = ref.current;
    const list = cards();
    const c = list[Math.max(0, Math.min(list.length - 1, i))];
    if (el && c) el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' });
  };

  return { ref, active, swiped, onScroll, go };
}

/**
 * The card in view pops forward with a little bounce; the ones beside it sit back.
 * Only while the row is swipeable: below `md` (default) or below `sm` for rows that turn into a grid at `sm`.
 * Uses the separate CSS `scale` property, so it works alongside framer-motion's transform.
 */
export const popCls = (on: boolean, below: 'sm' | 'md' = 'md') =>
  `transition-[scale] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none ${
    on ? '' : below === 'sm' ? 'max-sm:[scale:0.88]' : 'max-md:[scale:0.88]'
  }`;
