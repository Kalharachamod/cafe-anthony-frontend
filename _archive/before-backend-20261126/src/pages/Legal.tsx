import PageHero from '../components/HeroFrame';
import { Card, Page } from '../components/ui';
import { SITE } from '../data/site';
import Garnish from '../components/Garnish';

const PAGES = {
  terms: {
    kicker: 'Catering',
    title: 'Terms & cancellation policy',
    body: 'Cafe Anthony will publish its catering terms, deposit and cancellation policy here before online quote requests open.',
  },
  privacy: {
    kicker: 'Your information',
    title: 'Privacy policy',
    body: 'Cafe Anthony will publish how it collects, stores and uses personal information here before online quote requests open.',
  },
} as const;

/** Placeholder legal pages: the wording must come from Cafe Anthony. */
export default function Legal({ page }: { page: keyof typeof PAGES }) {
  const p = PAGES[page];
  return (
    <Page className="pb-24">
      <PageHero kicker={p.kicker} title={p.title} image="/images/hd/w-latte" />
      <div className="relative container-x pt-6">
        <Garnish kind="walnuts" className="left-[4%] top-4 w-32" rotate={-5} />
        <Garnish kind="mint" className="right-[4%] top-[40%] w-40" rotate={7} />
        <Card className="mx-auto max-w-3xl">
          <p className="text-lg leading-relaxed text-ink/80">{p.body}</p>
          <p className="mt-4 text-ink/80">
            In the meantime, please call us on{' '}
            <a href={SITE.phoneHref} className="font-semibold text-brand">
              {SITE.phone}
            </a>{' '}
            or email{' '}
            <a href={`mailto:${SITE.email}`} className="font-semibold text-brand [overflow-wrap:anywhere]">
              {SITE.email}
            </a>
            .
          </p>
        </Card>
      </div>
    </Page>
  );
}
