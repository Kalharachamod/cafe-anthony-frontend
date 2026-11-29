import { motion } from 'framer-motion';
import { useState } from 'react';
import { popCls, useSnapRow } from '../hooks/useSnapRow';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, ChevronDown, ChevronsRight, MapPin, Phone, Quote, Truck, Users, Wallet } from 'lucide-react';
import EventSlides from '../components/EventSlides';
import CtaBand, { BandAccent, bandBtn } from '../components/CtaBand';
import PageHero, { heroBtn, accented } from '../components/HeroFrame';
import { PAGES } from '../data/pages';
import { withAccent } from '../lib/accent';

/** Text on this page is edited in the admin under Pages > Event Catering page. */
const C = PAGES.catering;
import { Accent, Page, SectionTitle, SideTitle, reveal as view } from '../components/ui';
import { CATERING_FAQ, CATERING_SETTINGS, CATERING_TESTIMONIALS, EVENT_TYPES, PACKAGES, SERVICE_STYLES, SLIDES } from '../data/catering';
import { SITE } from '../data/site';
import { aud } from '../lib/menu';
import Garnish from '../components/Garnish';


function QuoteButton({ className = '' }: { className?: string }) {
  return (
    <Link to="/catering/quote" className={`btn-primary !px-8 !py-3.5 text-[14px] shadow-[0_16px_30px_-12px_rgb(var(--brand)/0.8)] ${className}`}>
      Request a quote <ArrowUpRight className="h-4 w-4" />
    </Link>
  );
}

export default function Catering() {
  const S = CATERING_SETTINGS;
  /** phones: hide the "swipe to see more" hint once the visitor has swiped the service styles */
  const [swiped, setSwiped] = useState(false);
  /** phones: the package row (which card is in view, for the dots and the pop) */
  const { ref: pkgRow, active: pkgActive, onScroll: onPkgScroll, go: goPkg } = useSnapRow<HTMLUListElement>();
  const practical = [
    { icon: MapPin, label: 'Service area', value: S.serviceArea },
    { icon: Truck, label: 'Travel', value: S.travel },
    { icon: Wallet, label: 'Minimum spend', value: S.minimumSpend },
  ];

  return (
    <Page className="pb-20 lg:pb-28">
      {/* 1 · hero */}
      <PageHero
        kicker={PAGES.catering.hero.kicker ?? ''}
        title={accented(PAGES.catering.hero.title ?? '')}
        text={PAGES.catering.hero.text}
        image={PAGES.catering.hero.image?.src ?? "/images/event-catering/eventCatering_Hero_img1"}
      >
        <div className="flex flex-wrap items-center gap-4">
          <QuoteButton />
          <a href={SITE.phoneHref} className={heroBtn.ghost}>
            <Phone className="h-4 w-4" /> {SITE.phone}
          </a>
        </div>
      </PageHero>

      {/* 2 · what we cater + slideshow */}
      <div className="relative container-x mt-14 grid items-start gap-10 lg:mt-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <Garnish kind="mint" className="-top-24 right-[2%] w-36" rotate={-15} />
        {/* min-w-0: keeps this column screen-wide so the service-style row can scroll on phones */}
        <motion.div {...view()} className="min-w-0">
          <SideTitle kicker={C.occasions.kicker}>{withAccent(C.occasions.title, Accent)}</SideTitle>
          <ul className="mt-6 flex flex-wrap gap-2">
            {EVENT_TYPES.filter((t) => t !== 'Other').map((t) => (
              <li key={t} className="rounded-full bg-brand/10 px-4 py-2 text-sm font-semibold text-brand">
                {t}
              </li>
            ))}
          </ul>
          <h3 className="mt-10 font-serif text-2xl font-semibold">{C.occasions.serveTitle}</h3>
          {/* phones: a swipeable row (about two at a time); wider screens: the usual grid */}
          <ul
            onScroll={(e) => e.currentTarget.scrollLeft > 10 && setSwiped(true)}
            className="-mx-[var(--cx-pad)] mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-[var(--cx-pad)] px-[var(--cx-pad)] pb-4 pt-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 sm:pt-0 lg:grid-cols-1 xl:grid-cols-2 [&::-webkit-scrollbar]:hidden"
          >
            {SERVICE_STYLES.map((s) => (
              // phones: small equal tiles (tick on top, then title and note); wider screens: tick beside the words
              <li
                key={s.id}
                className="flex w-[36%] shrink-0 snap-start flex-col gap-2 rounded-2xl bg-white/70 p-3 shadow-[0_16px_30px_-24px_rgba(120,50,10,0.5)] ring-1 ring-white/80 sm:w-auto sm:flex-row sm:items-start sm:gap-3 sm:p-4 sm:shadow-[0_20px_40px_-30px_rgba(120,50,10,0.5)]"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand/10 sm:h-auto sm:w-auto sm:bg-transparent">
                  <Check className="h-4 w-4 text-brand sm:mt-0.5 sm:h-5 sm:w-5" />
                </span>
                <span>
                  <span className="block text-[13px] font-semibold leading-snug sm:text-base">{s.label}</span>
                  <span className="mt-0.5 block text-[11.5px] leading-snug text-muted sm:mt-0 sm:text-sm">{s.note}</span>
                </span>
              </li>
            ))}
          </ul>
          {SERVICE_STYLES.length > 2 && (
            <p className={`mt-1 flex items-center gap-1.5 text-[13px] font-medium text-ink/60 transition-opacity duration-500 sm:hidden ${swiped ? 'opacity-0' : ''}`} aria-hidden>
              Swipe to see more <ChevronsRight className="h-4 w-4 animate-[nudge-x_1.4s_ease-in-out_infinite] text-brand motion-reduce:animate-none" />
            </p>
          )}
        </motion.div>
        <motion.div {...view(0.1)}>
          <EventSlides slides={SLIDES} />
        </motion.div>
      </div>

      {/* 3 · packages */}
      <div className="relative container-x mt-24">
        <Garnish kind="walnuts" className="-left-4 -top-6 w-32" rotate={-23} />
        <Garnish kind="anise" className="-right-8 top-[6%] w-48" rotate={-2} />
        <Garnish kind="mint" className="-bottom-24 -left-6 w-40" rotate={-13} />
        <SectionTitle sub={C.packages.sub}>{withAccent(C.packages.title, Accent)}</SectionTitle>
        {C.packages.sample && (
          <p className="mt-3 text-center">
            <span className="inline-block rounded-full bg-ink/5 px-3 py-1 text-xs font-semibold text-muted">{C.packages.note}</span>
          </p>
        )}
        {/* phones: a swipeable row, one package at a time (the next peeks in); tablets and desktop: three across */}
        <ul
          ref={pkgRow}
          onScroll={onPkgScroll}
          className="-mx-[var(--cx-pad)] mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-10 pt-4 [scrollbar-width:none] md:mx-0 md:mt-12 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:p-0 lg:gap-8 [&::-webkit-scrollbar]:hidden"
        >
          {PACKAGES.map((p, k) => {
            const hot = k === 1;
            return (
              <motion.li
                key={p.id}
                {...view(k * 0.1)}
                // phones: the package in view pops forward with a little bounce, the ones beside it sit back
                // (the separate CSS `scale` property, so it works alongside the appear animation's transform)
                className={`relative flex w-[76%] shrink-0 snap-center flex-col rounded-[2rem] p-6 first:ml-[12%] last:mr-[12%] sm:p-8 md:w-auto md:first:ml-0 md:last:mr-0 ${popCls(k === pkgActive)} ${
                  hot ? 'on-orange bg-[rgb(var(--blob))] shadow-[0_40px_80px_-40px_rgb(var(--brand)/0.9)] md:-translate-y-4' : 'bg-white/70 ring-1 ring-white/80 shadow-[0_30px_60px_-36px_rgba(120,50,10,0.55)]'
                }`}
              >
                {/* phones and tablets: a garnish on the top-right corner of each package */}
                <Garnish fixed kind={(['mint', 'anise', 'walnuts'] as const)[k % 3]} className="-right-1 top-0 z-20 w-14 md:hidden" rotate={[-16, 14, 6][k % 3]} />
                <h3 className="font-serif text-3xl font-bold">{p.name}</h3>
                <p className={`mt-2 text-sm ${hot ? 'text-white/85' : 'text-muted'}`}>{p.blurb}</p>
                <p className="mt-6 font-display text-4xl font-semibold">
                  {p.pricePerHead != null ? aud(p.pricePerHead) : 'Price TBC'}
                  <span className={`ml-1 font-sans text-sm font-medium ${hot ? 'text-white/80' : 'text-muted'}`}>per guest</span>
                </p>
                <p className={`mt-2 flex items-center gap-2 text-sm font-semibold ${hot ? 'text-white/90' : 'text-ink/80'}`}>
                  <Users className="h-4 w-4" /> Minimum {p.minGuests ?? 'TBC'} guests
                </p>
                <ul className="mt-6 space-y-2.5 text-[14px]">
                  {p.includes.map((x) => (
                    <li key={x} className="flex items-start gap-2.5">
                      <Check className={`mt-0.5 h-4 w-4 shrink-0 ${hot ? 'text-white' : 'text-brand'}`} /> {x}
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/catering/quote?package=${p.id}`}
                  className={`btn mt-8 justify-center !py-3.5 ${hot ? 'bg-white text-[#f56424] hover:!text-white' : 'btn-primary'}`}
                >
                  Get a quote for {p.name} <ArrowUpRight className="h-4 w-4" />
                </Link>
              </motion.li>
            );
          })}
        </ul>
        {PACKAGES.length > 1 && (
          <div className="-mt-4 flex flex-col items-center gap-3 md:hidden">
            <div className="flex items-center gap-2">
              {PACKAGES.map((p, k) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => goPkg(k)}
                  aria-label={`Show ${p.name}`}
                  aria-current={k === pkgActive}
                  className={`h-2.5 rounded-full transition-all duration-300 ${k === pkgActive ? 'w-7 bg-brand' : 'w-2.5 bg-brand/25 hover:bg-brand/50'}`}
                />
              ))}
            </div>
            <p className={`flex items-center gap-1.5 text-[13px] font-medium text-ink/60 transition-opacity duration-500 ${pkgActive > 0 ? 'opacity-0' : ''}`} aria-hidden>
              Swipe to see more <ChevronsRight className="h-4 w-4 animate-[nudge-x_1.4s_ease-in-out_infinite] text-brand motion-reduce:animate-none" />
            </p>
          </div>
        )}
      </div>

      {/* 4 · practical details */}
      <div className="container-x mt-20">
        <motion.ul {...view()} className="grid gap-4 rounded-[1.75rem] bg-white/70 p-6 shadow-[0_30px_60px_-36px_rgba(120,50,10,0.55)] ring-1 ring-white/80 sm:grid-cols-3 sm:p-8">
          {practical.map(({ icon: Icon, label, value }) => (
            <li key={label} className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand">
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-bold">{label}</span>
                <span className="block text-sm text-muted">{value ?? `Details coming soon, call ${SITE.phone} to check.`}</span>
              </span>
            </li>
          ))}
        </motion.ul>
      </div>

      {/* 5 · testimonials (shown once the cafe supplies real ones) */}
      {CATERING_TESTIMONIALS.length > 0 && (
        <div className="container-x mt-24">
          <SectionTitle sub={C.testimonials.sub}>{withAccent(C.testimonials.title, Accent)}</SectionTitle>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {CATERING_TESTIMONIALS.map((t, k) => (
              <motion.li key={t.name + k} {...view(k * 0.1)} className="flex flex-col rounded-[1.75rem] bg-white/70 p-7 shadow-[0_30px_60px_-36px_rgba(120,50,10,0.55)] ring-1 ring-white/80">
                <Quote className="h-7 w-7 text-brand" aria-hidden />
                <blockquote className="mt-4 flex-1 leading-relaxed text-ink/80">{t.quote}</blockquote>
                <p className="mt-5 font-semibold">
                  {t.name}
                  {t.event && <span className="block text-sm font-normal text-muted">{t.event}</span>}
                </p>
              </motion.li>
            ))}
          </ul>
        </div>
      )}

      {/* 6 · FAQ */}
      {CATERING_FAQ.length > 0 && (
        <div className="relative container-x mt-24">
          <SectionTitle sub={C.faq.sub}>{withAccent(C.faq.title, Accent)}</SectionTitle>
          <ul className="mx-auto mt-10 max-w-3xl space-y-3">
            {CATERING_FAQ.map((f) => (
              <li key={f.q}>
                <details className="group rounded-2xl bg-white/70 shadow-[0_20px_40px_-30px_rgba(120,50,10,0.5)] ring-1 ring-white/80">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown className="h-5 w-5 shrink-0 text-brand transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-relaxed text-muted">{f.a}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 7 · closing call to action */}
      <div className="container-x mt-20">
        <CtaBand
          kicker={C.cta.kicker}
          title={withAccent(C.cta.title, BandAccent)}
          text={C.cta.text}
          image="/images/menu/menu_Hero_img1"
          imageAlt="Mixed grill platter"
        >
          <Link to="/catering/quote" className={bandBtn}>
            Request a quote <ArrowUpRight className="h-4 w-4" />
          </Link>
          <a href={SITE.phoneHref} className="inline-flex items-center gap-2 text-sm font-semibold text-white/90 hover:text-white">
            <Phone className="h-4 w-4" /> or call {SITE.phone}
          </a>
        </CtaBand>
      </div>
    </Page>
  );
}
