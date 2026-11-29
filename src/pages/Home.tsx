import { motion } from 'framer-motion';
import { useState } from 'react';
import { popCls, useSnapRow } from '../hooks/useSnapRow';
import { ChevronsRight } from 'lucide-react';
import { DishModal, Img } from '../components/Dish';
import { EASE_OUT } from '../components/Motion';
import CinemaHero from '../components/CinemaHero';
import { MENU, type Dish } from '../data/site';
import { CateringTeaser, InfoStrip, JourneyTeaser, MenuChoice, SectionTitle } from '../components/HomeSections';
import GoogleReviews from '../components/GoogleReviews';
import { priceLabel } from '../lib/menu';
import { Leaf } from '../components/ui';
import Garnish from '../components/Garnish';
import { PAGES } from '../data/pages';


/* ================================================================
   2.3 · FEATURED DISHES: round plates, name, description, price
================================================================ */
/** Featured dishes: tick "Show in Featured Dishes" on a dish in the admin. Price shown is the take-away price. */
const POPULAR = MENU.filter((d) => d.featured && d.image).map((d) => ({ ...d, price: priceLabel(d, 'takeaway') }));

/** Short price for the round badge: "$20", "$18.50", or "TBC" (sizes show the first price). */
function badgePrice(price?: string) {
  const m = price?.match(/\$\d+(?:\.\d{2})?/);
  return m ? m[0].replace(/\.00$/, '') : 'TBC';
}

/** Tall pill card: round photo, orange price badge over its edge, name, description. */
function DishCard({ dish, index, onOpen }: { dish: Dish; index: number; onOpen: (d: Dish) => void }) {
  const price = badgePrice(dish.price);
  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px 0px' }} // vertical only, so a dish peeking in from the side still shows
      transition={{ delay: index * 0.12, duration: 0.9, ease: EASE_OUT }}
      className="group mx-auto w-full max-w-[16.5rem]"
    >
      <div className="relative flex h-full flex-col items-center rounded-[999px] border-2 border-brand/70 bg-white/60 p-3 pb-12 text-center shadow-[0_24px_50px_-30px_rgb(var(--brand)/0.55)] transition-all duration-500 [transition-timing-function:cubic-bezier(.23,1,.32,1)] group-hover:-translate-y-2 group-hover:border-brand group-hover:shadow-[0_34px_60px_-28px_rgb(var(--brand)/0.7)]">
        {/* phones and tablets: a garnish resting on the photo rim */}
        <Garnish fixed kind={index % 2 ? 'cinnamon' : 'mint'} className="right-0 top-3 z-20 w-14 lg:hidden" rotate={index % 2 ? 24 : -16} />
        <button type="button" onClick={() => onOpen(dish)} aria-label={`View ${dish.name}`} className="block w-full">
          <span className="block aspect-square overflow-hidden rounded-full">
            <Img
              src={dish.image!}
              alt={dish.name}
              sizes="(max-width: 640px) 70vw, 250px"
              className="h-full w-full object-cover transition-transform duration-[1.2s] [transition-timing-function:cubic-bezier(.23,1,.32,1)] group-hover:scale-110"
            />
          </span>
        </button>
        <span
          className={`relative -mt-8 grid h-16 w-16 place-items-center rounded-full border-4 border-bg bg-brand font-semibold text-white shadow-[0_10px_20px_-8px_rgb(var(--brand)/0.8)] ${price === 'TBC' ? 'text-sm' : 'text-lg'}`}
        >
          {price === 'TBC' ? <span aria-label="Price to be confirmed">TBC</span> : price}
        </span>
        <h3 className="mt-4 px-3 font-serif text-xl font-semibold leading-tight">{dish.name.replace('Chicken / Lamb / Beef ', '')}</h3>
        <p className="mt-2 line-clamp-3 px-5 text-[13px] leading-relaxed text-ink/70">{dish.description}</p>
      </div>
    </motion.article>
  );
}

function Featured() {
  const [open, setOpen] = useState<Dish | null>(null);
  // phones: a swipeable row, the dish in view centred with its neighbours peeking in
  const { ref: row, active, swiped, onScroll, go } = useSnapRow<HTMLDivElement>();
  const count = POPULAR.length;

  return (
    <section className="relative pb-20 pt-16 lg:pt-20" aria-labelledby="featured-h">
      <Leaf className="absolute left-[2%] top-6 w-9 -rotate-[25deg] md:left-[3%] md:top-24 md:w-16" />
      <Leaf className="absolute right-[2%] top-[58%] w-8 rotate-[30deg] md:right-[3%] md:top-[55%] md:w-14" />
      <div className="container-x">
        <SectionTitle id="featured-h" sub={PAGES.home.featured.sub}>
          {PAGES.home.featured.title}
        </SectionTitle>
        <div className="relative mt-10 md:mt-12">
          {/* phones only: one dish centred per swipe, neighbours peeking in, the one in view pops forward;
              tablets and desktop: the usual grid (two, then three across) */}
          <div
            ref={row}
            onScroll={onScroll}
            className="-mx-[var(--cx-pad)] flex snap-x snap-mandatory overflow-x-auto pb-2 pt-2 [scrollbar-width:none] md:mx-auto md:grid md:max-w-5xl md:grid-cols-2 md:gap-14 md:overflow-visible md:p-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden"
          >
            {POPULAR.map((dish, k) => (
              <div key={dish.id} className={`w-[64%] shrink-0 snap-center first:ml-[18%] last:mr-[18%] md:w-auto md:first:ml-0 md:last:mr-0 ${popCls(k === active)}`}>
                <DishCard dish={dish} index={k} onOpen={setOpen} />
              </div>
            ))}
          </div>
        </div>

        {/* where you are, and a hint that there are more dishes to the side */}
        {count > 1 && (
          <div className="mt-6 flex flex-col items-center gap-3 md:hidden">
            <div className="flex items-center gap-2">
              {POPULAR.map((d, k) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => go(k)}
                  aria-label={`Show ${d.name}`}
                  aria-current={k === active}
                  className={`h-2.5 rounded-full transition-all duration-300 ${k === active ? 'w-7 bg-brand' : 'w-2.5 bg-brand/25 hover:bg-brand/50'}`}
                />
              ))}
            </div>
            <p className={`flex items-center gap-1.5 text-[13px] font-medium text-ink/60 transition-opacity duration-500 ${swiped ? 'opacity-0' : 'opacity-100'}`} aria-hidden>
              Swipe to see more <ChevronsRight className="h-4 w-4 animate-[nudge-x_1.4s_ease-in-out_infinite] text-brand motion-reduce:animate-none" />
            </p>
          </div>
        )}
      </div>
      <DishModal dish={open} onClose={() => setOpen(null)} />
    </section>
  );
}

export default function Home() {
  return (
    <div className="home-warm bg-bg">
      {/* 2.1 headline, intro, open status · 2.2 menu + catering buttons */}
      <CinemaHero />
      {/* 2.5 address, hours, tap-to-call near the top */}
      <InfoStrip />
      {/* 2.3 featured dishes: photo, description, price */}
      <Featured />
      {/* 2.6 Our Journey teaser */}
      <JourneyTeaser />
      {/* 2.4 Take-away and Dine-in menus, equal weight */}
      <MenuChoice />
      {/* 2.7 catering teaser */}
      <CateringTeaser />
      {/* Google reviews (in place of the food-truck strip; the trucks stay in the footer, 1.4) */}
      <GoogleReviews />
    </div>
  );
}
