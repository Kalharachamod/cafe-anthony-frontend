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
  takeaway: { image: '/images/home/home_MenuChoice_img1', focus: '50% 55%', line: 'Delicious food, ready when you are.', action: 'Order Now' },
  dineIn: { image: '/images/home/home_MenuChoice_img2', focus: '35% 60%', line: 'Relax and enjoy our warm atmosphere.', action: 'Book a Table' },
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
  const linkCls = 'mt-3 inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold sm:mt-7 sm:gap-2.5 sm:text-[16px] text-brand transition-colors hover:text-[#c4470f]';
  return (
    <motion.li
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ delay: k * 0.1, duration: 0.8, ease: EASE_OUT }}
      className="group grid h-full content-start gap-3 rounded-[1.25rem] bg-white/55 p-2 shadow-[0_28px_60px_-34px_rgba(160,80,25,0.45)] ring-1 ring-white/80 backdrop-blur-sm transition-all duration-500 hover:-translate-y-1 sm:gap-6 sm:rounded-[1.75rem] sm:p-3 md:grid-cols-[1.08fr_1fr] md:items-center lg:gap-10"
    >
      <Link to={m.path} tabIndex={-1} aria-hidden className="relative block aspect-[4/3] overflow-hidden rounded-[1rem] sm:rounded-[1.4rem] shadow-[0_12px_28px_-16px_rgba(80,35,10,0.45)]">
        <Img src={c.image} alt="" sizes="(max-width: 640px) 46vw, 420px" className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" style={{ objectPosition: c.focus }} />
      </Link>
      <div className="flex flex-col px-2 pb-3 sm:px-4 sm:pb-5 md:px-0 md:pb-0">
        <H className="font-serif text-xl font-semibold leading-tight sm:text-[1.75rem] lg:text-[2rem]">
          <Link to={m.path} className="hover:text-brand">
            {m.short}
          </Link>
        </H>
        <p className="mt-2 text-[13px] leading-snug text-ink/80 sm:mt-4 sm:text-[16px] sm:leading-relaxed md:max-w-[11.5rem]">{c.line}</p>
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
  // side by side on every screen size, phones included
  return (
    <ul className={`mx-auto grid max-w-[78rem] grid-cols-2 gap-3 sm:gap-6 lg:gap-9 ${className}`}>
      {kinds.map((kind, k) => (
        <Card key={kind} kind={kind} k={k} headingLevel={headingLevel} home={home} />
      ))}
    </ul>
  );
}
