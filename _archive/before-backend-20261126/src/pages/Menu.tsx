import { Phone, ShieldAlert } from 'lucide-react';
import PageHero, { HeroAccent } from '../components/HeroFrame';
import MenuChoiceCards from '../components/MenuChoiceCards';
import { Accent, Page, SectionTitle } from '../components/ui';
import { SITE } from '../data/site';
import Garnish from '../components/Garnish';

/** Menu landing page: exactly two equal choices, Take-away and Dine-in. */
export default function Menu() {
  return (
    <Page className="pb-20 lg:pb-28">
      <PageHero
        kicker="Our menus"
        title={
          <>
            How would you like to <HeroAccent>eat?</HeroAccent>
          </>
        }
        text={<>Choose a menu below. Our take-away and dine-in menus can differ in dishes and prices, so each one shows the right price for how you&apos;re eating. All prices are in Australian dollars and include GST.</>}
        image="/images/hd/w-mixed-grill"
      />

      <section className="relative container-x pt-6" aria-labelledby="menus-h">
        <Garnish kind="mint" className="-top-20 right-0 w-40" rotate={8} />
        <Garnish kind="walnuts" className="-left-4 top-0 w-32" rotate={11} />
        <Garnish kind="mint" className="-bottom-28 -left-4 w-40" rotate={3} />
        <Garnish kind="cinnamon" className="-bottom-24 -right-4 w-44" rotate={6} />
        <SectionTitle id="menus-h" sub="Dine in or take away, your choice.">
          Two Ways to <Accent>Enjoy</Accent>
        </SectionTitle>
        <MenuChoiceCards headingLevel="h2" className="mt-10" />

        <div className="mx-auto mt-12 flex max-w-[78rem] items-start gap-3 rounded-[1.75rem] bg-white/70 p-5 text-sm leading-relaxed text-ink/80 shadow-[0_30px_60px_-40px_rgba(120,50,10,0.55)] ring-1 ring-white/80">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <p>
            <strong>Allergies?</strong> Please tell us before you order. For serious allergies, call us on{' '}
            <a href={SITE.phoneHref} className="tap-line font-semibold text-brand underline-offset-2 hover:underline">
              <Phone className="mb-0.5 inline h-3.5 w-3.5" /> {SITE.phone}
            </a>{' '}
            so the kitchen can advise you.
          </p>
        </div>
      </section>
    </Page>
  );
}
