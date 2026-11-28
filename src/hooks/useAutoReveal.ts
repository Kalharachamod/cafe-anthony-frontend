import { useEffect } from 'react';

/**
 * Scroll reveal for every page: headings, photos, cards and list items that
 * don't already have their own animation rise and fade in as they scroll
 * into view, siblings one after another.
 *
 * - Only touches things below the fold, so nothing on screen flashes.
 * - Skips elements Framer Motion animates themselves (they carry inline styles);
 *   their contents can still arrive one after another inside the moving block.
 * - Does nothing when the device asks for reduced motion (1.9) or when
 *   scripts don't run (the classes are only added here) (12.11).
 * - Mark a block with data-no-reveal to leave it and its contents alone.
 */
const TARGETS = 'h2, h3, img, figure, blockquote, form, ul > li, ol > li, [data-reveal]';

export function useAutoReveal(pathname: string) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    let io: IntersectionObserver | null = null;
    // wait for the page-change fade to finish and the new page to render
    const start = window.setTimeout(() => {
      const main = document.getElementById('main');
      if (!main) return;

      const animated = (el: HTMLElement) => {
        // the element itself is driven by Framer Motion, or sits in a block that runs its own motion
        const s = el.style;
        if (s.transform || s.opacity || s.clipPath) return true;
        return !!el.closest('[data-no-reveal], [aria-roledescription=carousel]');
      };

      const fold = window.innerHeight * 0.92;
      const picked: HTMLElement[] = [];
      main.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
        if (el.closest('header, nav, [role=dialog], .print-only, .no-print-reveal')) return;
        if (picked.some((p) => p.contains(el))) return; // a parent already reveals it
        if (animated(el)) return;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height || r.top < fold) return; // hidden, or already on screen
        picked.push(el);
      });

      // siblings come in one after another (max 5 steps)
      const order = new Map<Element, number>();
      picked.forEach((el) => {
        const parent = el.parentElement!;
        const k = order.get(parent) ?? 0;
        order.set(parent, k + 1);
        el.style.setProperty('--ar-d', `${Math.min(k, 5) * 80}ms`);
        el.classList.add('ar');
        if (el.tagName === 'IMG' || el.tagName === 'FIGURE') el.classList.add('ar-img');
      });

      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            e.target.classList.add('ar-in');
            io?.unobserve(e.target);
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
      );
      picked.forEach((el) => io!.observe(el));
    }, 700);

    return () => {
      window.clearTimeout(start);
      io?.disconnect();
      // show anything still waiting, so nothing stays hidden on the next page
      document.querySelectorAll('.ar').forEach((el) => el.classList.add('ar-in'));
    };
  }, [pathname]);
}
