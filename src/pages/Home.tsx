import { motion } from 'framer-motion';
import { useState } from 'react';
import { DishModal, Img } from '../components/Dish';
import { EASE_OUT } from '../components/Motion';
import CinemaHero from '../components/CinemaHero';
import { MENU, type Dish } from '../data/site';
import { CateringTeaser, FoodTrucks, InfoStrip, JourneyTeaser, MenuChoice, SectionTitle } from '../components/HomeSections';
import { priceLabel } from '../lib/menu';
import { Leaf } from '../components/ui';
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
      viewport={{ once: true, margin: '-60px' }}
      transition={{ delay: index * 0.12, duration: 0.9, ease: EASE_OUT }}
      className="group mx-auto w-full max-w-[16.5rem]"
    >
      <div className="flex h-full flex-col items-center rounded-[999px] border-2 border-brand/70 bg-white/60 p-3 pb-12 text-center shadow-[0_24px_50px_-30px_rgb(var(--brand)/0.55)] transition-all duration-500 [transition-timing-function:cubic-bezier(.23,1,.32,1)] group-hover:-translate-y-2 group-hover:border-brand group-hover:shadow-[0_34px_60px_-28px_rgb(var(--brand)/0.7)]">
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
  return (
    <section className="relative pb-20 pt-16 lg:pt-20" aria-labelledby="featured-h">
      <Leaf className="absolute left-[3%] top-24 hidden w-16 -rotate-[25deg] md:block" />
      <Leaf className="absolute right-[3%] top-[55%] hidden w-14 rotate-[30deg] md:block" />
      <div className="container-x">
        <SectionTitle id="featured-h" sub={PAGES.home.featured.sub}>
          {PAGES.home.featured.title}
        </SectionTitle>
        <div className="mx-auto mt-12 grid max-w-5xl gap-14 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR.map((dish, k) => (
            <DishCard key={dish.id} dish={dish} index={k} onOpen={setOpen} />
          ))}
        </div>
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
      {/* 2.8 the two food truck brands */}
      <FoodTrucks />
    </div>
  );
}
