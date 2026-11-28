import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShoppingBag, UtensilsCrossed, type LucideIcon } from 'lucide-react';
import { Img } from './Dish';
import { EASE_OUT } from './Motion';
import { MENUS } from '../lib/menu';
import { SITE, type MenuKind } from '../data/site';

/* ----------------------------------------------------------------
   Take-away / Dine-in choice cards (Home "Two Ways to Enjoy" and the
   Menu page). Photo on the left with an orange accent, icon, title,
   short text and a "View Menu" button on the right.
---------------------------------------------------------------- */

/** icon shown before the card link: a bag for take-away, knife and fork for dine-in */
const ICONS: Record<MenuKind, LucideIcon> = { takeaway: ShoppingBag, dineIn: UtensilsCrossed };

const CARDS: Record<MenuKind, { image: string; focus: string; line: string; action: string }> = {
  takeaway: { image: '/images/hd/w-takeaway-box', focus: '50% 55%', line: 'Delicious food, ready when you are.', action: 'Order Now' },
  dineIn: { image: '/images/hd/w-dine-in-plate', focus: '35% 60%', line: 'Relax and enjoy our warm atmosphere.', action: 'Book a Table' },
};

/**
 * One card. On the home page (`home`) the orange link reads "Order Now" / "Book a Table"
 * and calls the cafe (orders and bookings are taken by phone); the photo and title
 * still open that menu (2.4). Elsewhere the link reads "View Menu".
 */
function Card({ kind, k, headingLevel, home }: { kind: MenuKind; k: number; headingLevel: 'h2' | 'h3'; home: boolean }) {
  const m = MENUS[kind];
  const c = CARDS[kind];
  const H = headingLevel;
  const Icon = ICONS[kind];
  const icon = <Icon className="h-[18px] w-[18px] shrink-0 transition-transform group-hover:scale-110" aria-hidden />;
  const linkCls = 'mt-7 inline-flex w-fit items-center gap-2.5 text-[16px] font-semibold text-brand transition-colors hover:text-[#c4470f]';
  return (
    <motion.li
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ delay: k * 0.1, duration: 0.8, ease: EASE_OUT }}
      className="group grid h-full items-center gap-6 rounded-[1.75rem] bg-white/55 p-3 shadow-[0_28px_60px_-34px_rgba(160,80,25,0.45)] ring-1 ring-white/80 backdrop-blur-sm transition-all duration-500 hover:-translate-y-1 sm:grid-cols-[1.08fr_1fr] lg:gap-10"
    >
      <Link to={m.path} tabIndex={-1} aria-hidden className="relative block aspect-[4/3] overflow-hidden rounded-[1.4rem] shadow-[0_12px_28px_-16px_rgba(80,35,10,0.45)]">
        <Img src={c.image} alt="" sizes="(max-width: 640px) 92vw, 420px" className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" style={{ objectPosition: c.focus }} />
      </Link>
      <div className="flex flex-col px-4 pb-5 sm:px-0 sm:pb-0">
        <H className="font-serif text-[1.75rem] font-semibold leading-tight lg:text-[2rem]">
          <Link to={m.path} className="hover:text-brand">
            {m.short}
          </Link>
        </H>
        <p className="mt-4 max-w-[11.5rem] text-[16px] leading-relaxed text-ink/80">{c.line}</p>
        {home ? (
          <a href={SITE.phoneHref} className={linkCls} aria-label={`${c.action}: call ${SITE.phone}`}>
            {icon} {c.action}
          </a>
        ) : (
          <Link to={m.path} className={linkCls}>
            {icon} View Menu
          </Link>
        )}
      </div>
    </motion.li>
  );
}

export default function MenuChoiceCards({ headingLevel = 'h3', className = '', home = false }: { headingLevel?: 'h2' | 'h3'; className?: string; home?: boolean }) {
  const kinds: MenuKind[] = ['takeaway', 'dineIn'];
  return (
    <ul className={`mx-auto grid max-w-[78rem] gap-6 md:grid-cols-2 lg:gap-9 ${className}`}>
      {kinds.map((kind, k) => (
        <Card key={kind} kind={kind} k={k} headingLevel={headingLevel} home={home} />
      ))}
    </ul>
  );
}
