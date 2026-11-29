import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronRight, Clock, MapPin, Phone, Truck } from 'lucide-react';
import { Img } from './Dish';
import { HOURS, SISTER_BRANDS, SITE } from '../data/site';
import { fmtHour, useOpenStatus } from '../hooks/useOpenStatus';
import CtaBand, { BandAccent, bandBtn } from './CtaBand';
import MenuChoiceCards from './MenuChoiceCards';
import { reveal as view, SectionTitle } from './ui';

export { SectionTitle };


/** "Open now · until 9 PM" pill. */
export function OpenBadge({ className = '' }: { className?: string }) {
  const s = useOpenStatus();
  return (
    <span className={`inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-[13px] font-semibold text-[#1c1816] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.3)] ${className}`}>
      <span className={`h-2 w-2 rounded-full ${s.open ? 'animate-pulse bg-[#2e823c]' : 'bg-[#be321e]'}`} aria-hidden />
      {s.label}
    </span>
  );
}

/** Address · today's hours (with open / closed dot) · tap-to-call, right under the hero (2.5, 1.6). */
export function InfoStrip() {
  const s = useOpenStatus();
  const h = HOURS[s.day];
  const cls = 'flex items-center gap-3 py-2 text-[14px] text-ink/85 transition-colors hover:text-brand';
  const sep = <span className="hidden h-8 w-px bg-ink/20 sm:block" aria-hidden />;
  return (
    <div className="container-x relative z-10 pb-2" style={{ marginTop: 'calc(-1 * clamp(1.25rem, 6.6vw, 7rem))' }}>
      <ul className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-10 lg:pl-[1%]">
        <li>
          <a href={SITE.mapsLink} target="_blank" rel="noreferrer" className={cls}>
            <MapPin className="h-5 w-5 shrink-0 text-brand" />
            <span className="leading-snug">
              {SITE.address.line1},
              <br />
              {SITE.address.line2}
            </span>
          </a>
        </li>
        <li className="flex items-center gap-10">
          {sep}
          <Link to="/contact" className={cls} aria-label={`${h ? `Today ${fmtHour(h.open)} to ${fmtHour(h.close)}` : 'Closed today'}. ${s.label}`}>
            <Clock className="h-5 w-5 shrink-0 text-brand" />
            {h ? `Today ${fmtHour(h.open)} – ${fmtHour(h.close)}` : 'Closed today'}
            <span className={`h-2 w-2 rounded-full ${s.open ? 'bg-[#2e823c]' : 'bg-[#be321e]'}`} title={s.label} aria-hidden />
          </Link>
        </li>
        <li className="flex items-center gap-10">
          {sep}
          <a href={SITE.phoneHref} className={cls}>
            <Phone className="h-5 w-5 shrink-0 text-brand" /> Call {SITE.phone}
          </a>
        </li>
      </ul>
    </div>
  );
}

/** Take-away and Dine-in, side by side with equal weight. */
export function MenuChoice() {
  return (
    <section className="relative isolate overflow-hidden pb-20 pt-4" aria-labelledby="menus-h">
      {/* soft peach curves behind the section */}
      <span className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_55%,transparent)]" aria-hidden>
        <span className="absolute -left-[30%] -top-[55%] aspect-square w-[55%] rounded-full bg-[#ffe9d9]" />
        <span className="pointer-events-none absolute -left-[12%] -top-[10%] aspect-square w-[40%] rounded-full bg-[radial-gradient(closest-side,rgba(255,214,180,0.55),transparent)]" aria-hidden />
        <span className="pointer-events-none absolute -right-[10%] top-[10%] aspect-square w-[34%] rounded-full bg-[radial-gradient(closest-side,rgba(255,200,160,0.4),transparent)]" aria-hidden />
      </span>
      <div className="container-x">
        <SectionTitle id="menus-h" sub="Dine in or take away, your choice.">
          Two Ways to <span className="italic text-brand">Enjoy</span>
        </SectionTitle>
        <MenuChoiceCards home className="mt-10" />
      </div>
    </section>
  );
}

/** Dark catering band with an orange sweep and the buffet photo. */
export function CateringTeaser() {
  return (
    <section className="bg-bg pb-12">
      <div>
        <CtaBand
          full
          kicker="Event catering"
          title={
            <>
              Feeding a <BandAccent>crowd?</BandAccent>
            </>
          }
          text="Weddings, birthdays, office lunches and cultural celebrations. We bring the Sri Lankan feast, from drop-off trays to our food truck on site."
          image="/images/event-catering/eventCatering_Hero_img1"
          imageAlt="Catering trays of grilled meats and sides"
        >
          <Link to="/catering" className={bandBtn}>
            Explore Catering <ArrowUpRight className="h-4 w-4" />
          </Link>
        </CtaBand>
      </div>
    </section>
  );
}

/** Our Journey teaser (2.6). */
export function JourneyTeaser() {
  return (
    <section className="bg-bg pb-12">
      {/* full width, edge to edge */}
      <motion.div {...view()}>
        <Link to="/our-journey" className="group relative flex min-h-[16rem] items-end overflow-hidden text-white sm:min-h-[19rem]">
          <Img src="/images/home/home_JourneyBanner_img1" alt="" sizes="100vw" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.5s] group-hover:scale-105" />
          <span className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" aria-hidden />
          <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" aria-hidden />
          <span className="container-x relative block pb-8 sm:pb-10">
            <span className="font-serif text-5xl font-bold text-[#ff8a50]">10</span>
            <span className="ml-2 text-sm font-bold uppercase tracking-[0.14em]">years on Magill Road</span>
            <span className="mt-1 block font-serif text-2xl font-bold sm:text-3xl">Our Journey, {SITE.since} – 2026</span>
            <span className="mt-3 inline-flex items-center gap-2 font-semibold">
              See the timeline <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </span>
        </Link>
      </motion.div>
    </section>
  );
}

/** Links to the two food-truck brands (2.8). */
export function FoodTrucks() {
  return (
    <section className="bg-bg pb-20">
      <div className="container-x mx-auto max-w-5xl">
        <motion.div {...view()} className="rounded-[1.6rem] border border-ink/10 bg-bg-soft/60 p-6">
          <h2 className="flex items-center gap-2.5 font-serif text-2xl font-bold">
            <Truck className="h-6 w-6 shrink-0 text-brand" strokeWidth={1.8} aria-hidden /> Find us on the road
          </h2>
          <p className="mt-2 text-sm text-muted">Our two food trucks bring Sri Lankan street food to markets and events.</p>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {SISTER_BRANDS.map((b) => {
              const inner = (
                <>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                    <Truck className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{b.name}</span>
                    <span className="block text-sm text-muted">{b.url ? 'Visit website' : 'Website coming soon'}</span>
                  </span>
                  {b.url ? <ArrowUpRight className="h-5 w-5 text-brand" /> : <ChevronRight className="h-5 w-5 text-ink/50" />}
                </>
              );
              return (
                <li key={b.name}>
                  {b.url ? (
                    <a href={b.url} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-2xl bg-surface p-3 ring-1 ring-ink/5 transition hover:ring-brand">
                      {inner}
                    </a>
                  ) : (
                    <div className="flex items-center gap-4 rounded-2xl bg-surface p-3 ring-1 ring-ink/5">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
