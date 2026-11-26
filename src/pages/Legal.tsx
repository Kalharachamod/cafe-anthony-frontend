import PageHero from '../components/HeroFrame';
import { Card, Page } from '../components/ui';
import { SITE } from '../data/site';
import Garnish from '../components/Garnish';
import { PAGES as ALL } from '../data/pages';

/** Terms and privacy text: edited in the admin under Pages > Terms and Privacy. */
const PAGES = ALL.legal;

/** Terms and privacy pages. The wording must come from Cafe Anthony. */
export default function Legal({ page }: { page: keyof typeof PAGES }) {
  const p = PAGES[page];
  return (
    <Page className="pb-24">
      <PageHero kicker={p.kicker} title={p.title} image="/images/hd/w-latte" />
      <div className="relative container-x pt-6">
        <Garnish kind="walnuts" className="left-[4%] top-4 w-32" rotate={-5} />
        <Garnish kind="mint" className="right-[4%] top-[40%] w-40" rotate={7} />
        <Card className="mx-auto max-w-3xl">
          {p.body.split(/\n\s*\n/).map((para, k) => (
            <p key={k} className={`${k ? 'mt-4' : ''} whitespace-pre-line text-lg leading-relaxed text-ink/80`}>
              {para}
            </p>
          ))}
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
