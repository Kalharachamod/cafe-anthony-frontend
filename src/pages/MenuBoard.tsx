import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, ArrowRight } from 'lucide-react';
import { DishModal } from '../components/Dish';
import MenuItem from '../components/MenuItem';
import PageHero, { heroBtn, accented } from '../components/HeroFrame';
import { PAGES } from '../data/pages';
import { Accent, Page, SectionTitle, SideTitle } from '../components/ui';
import { SITE, type Dish, type MenuKind } from '../data/site';
import { MENUS, SECTIONS, dishesFor } from '../lib/menu';
import { AllergyNotice, MENU_NOTE, MenuFilters, PrintButton, useMenuFilter, useSectionSpy } from '../components/MenuTools';
import DineInMenu from './DineInMenu';
import Garnish from '../components/Garnish';
import Showcase from '../components/Showcase';

/** Take-away gets the order-focused board; dine-in gets the restaurant menu card. */
export default function MenuBoard({ menu }: { menu: MenuKind }) {
  return menu === 'dineIn' ? <DineInMenu /> : <TakeawayBoard menu={menu} />;
}

function TakeawayBoard({ menu }: { menu: MenuKind }) {
  const m = MENUS[menu];
  const other: MenuKind = menu === 'takeaway' ? 'dineIn' : 'takeaway';
  const all = useMemo(() => dishesFor(menu), [menu]);
  const [open, setOpen] = useState<Dish | null>(null);
  const f = useMenuFilter(all);
  const { shown, filtering } = f;

  const sections = SECTIONS.map((s) => ({ ...s, dishes: shown.filter((d) => d.category === s.id) })).filter((s) => s.dishes.length);

  /* highlight the section in view (5.12) */
  const listRef = useRef<HTMLDivElement>(null);
  const { active, jump } = useSectionSpy(listRef, [sections.length, f.q, f.diets.join()]);

  return (
    <Page className="slate-page">
      <div className="no-print">
        <PageHero
          kicker={PAGES.menu.takeawayHero.kicker ?? ''}
          title={accented(PAGES.menu.takeawayHero.title ?? '')}
          text={PAGES.menu.takeawayHero.text}
          image={PAGES.menu.takeawayHero.image?.src ?? "/images/hd/w-steak-frites"}
        >
          <div className="flex flex-wrap items-center gap-4">
            <a href={SITE.phoneHref} className={heroBtn.primary}>
              Order Now <ArrowRight className="h-4 w-4" />
            </a>
            <Link to={MENUS[other].path} className={heroBtn.ghost}>
              <ArrowLeftRight className="h-4 w-4" /> {MENUS[other].short} menu
            </Link>
          </div>
        </PageHero>
      </div>
      <div className="relative container-x pt-10 sm:pt-14">
        <Garnish kind="mint" className="-top-6 right-[2%] w-40" rotate={-12} />
        <SectionTitle sub={m.blurb}>
          {m.short} <Accent>Menu</Accent>
        </SectionTitle>
      </div>

      {/* "Food Zone" showcase: section tabs, dish on a plate, dish pills */}
      <section className="no-print relative container-x pb-10 pt-6" aria-label={`${m.title} showcase`}>
        <Garnish kind="mint" className="bottom-10 left-[1%] w-36" rotate={14} />
        <Showcase
          list={shown}
          label={m.title}
          onOpen={setOpen}
          onClear={f.clear}
          toolbar={
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div className="min-w-0 flex-1">
                <MenuFilters f={f} />
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Link to={MENUS[other].path} className="btn border border-ink/15 !px-4 !py-2.5 text-sm hover:border-brand hover:text-brand">
                  <ArrowLeftRight className="h-4 w-4" /> {MENUS[other].short} menu
                </Link>
                <PrintButton />
              </div>
            </div>
          }
        />
        <p className="mt-4 text-center text-sm text-muted">Tap a plate for the details · {MENU_NOTE}</p>
        <div className="mx-auto mt-6 max-w-[68rem]">
          <AllergyNotice />
        </div>
      </section>

      {/* ---------- full menu: printed only (Print / PDF, 5.20); on screen the showcase above shows every dish ---------- */}
      <section className="print-only relative pb-16 pt-4" aria-labelledby="full-menu">
        <Garnish kind="cinnamon" className="-top-20 right-[1%] w-44" rotate={21} />
        <Garnish kind="walnuts" className="left-[1%] top-[18%] w-32" rotate={1} />
        <Garnish kind="cinnamon" className="right-0 top-[36%] w-44" rotate={1} />
        <Garnish kind="walnuts" className="left-[1%] top-[54%] w-32" rotate={-9} />
        <Garnish kind="mint" className="right-[1%] top-[72%] w-40" rotate={22} />
        <Garnish kind="mint" className="left-[2%] top-[90%] w-32" rotate={-17} />
        <div className="container-x max-w-[68rem]">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-6">
            <div>
              <p className="print-only text-sm">Cafe Anthony · {SITE.address.full} · {SITE.phone}</p>
              <SideTitle kicker="Full menu" id="full-menu">
                {m.title}
              </SideTitle>
              <p className="mt-2 max-w-xl text-sm text-muted">{MENU_NOTE}</p>
            </div>
          </div>

          <div className="mt-6">
            <AllergyNotice />
          </div>
        </div>

        {/* sticky section links */}
        {sections.length > 0 && (
          <nav aria-label="Menu sections" className="sticky-sub no-print sticky z-30 mt-8 border-y border-ink/10 bg-bg/95 backdrop-blur-md">
            <div className="container-x max-w-[68rem]">
              <ul className="-mx-2 flex gap-1 overflow-x-auto px-2 py-2 [scrollbar-width:none]" data-lenis-prevent>
                {sections.map((s) => (
                  <li key={s.id} className="shrink-0">
                    <a
                      href={`#sec-${s.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        jump(`sec-${s.id}`);
                      }}
                      aria-current={active === `sec-${s.id}` ? 'true' : undefined}
                      className={`block rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                        active === `sec-${s.id}` ? 'bg-brand text-on-brand' : 'text-ink/75 hover:text-brand'
                      }`}
                    >
                      {s.label}
                      <span className="ml-1.5 text-xs opacity-70">{s.dishes.length}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        )}

        <div ref={listRef} className="container-x mt-6 max-w-[68rem]">
          <p className="sr-only" role="status">
            {filtering ? `${shown.length} dishes match` : ''}
          </p>
          {sections.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-display text-2xl">No dishes match.</p>
              <p className="mt-2 text-muted">Try another search, or call us. We&apos;re happy to help.</p>
            </div>
          ) : (
            sections.map((s) => (
              <section key={s.id} id={`sec-${s.id}`} data-section className="scroll-mt-40 pt-8">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h3 className="font-serif text-3xl font-bold">{s.label}</h3>
                  {s.hours?.[menu] && <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">{s.hours[menu]}</span>}
                </div>
                <ul className="mt-4 grid gap-y-1">
                  {s.dishes.map((d) => (
                    <MenuItem key={d.id} dish={d} onOpen={setOpen} />
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>
      </section>

      <DishModal dish={open} onClose={() => setOpen(null)} />
    </Page>
  );
}
