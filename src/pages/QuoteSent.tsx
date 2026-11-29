import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Phone } from 'lucide-react';
import PageHero, { HeroAccent } from '../components/HeroFrame';
import { Card, Page } from '../components/ui';
import { CATERING_SETTINGS } from '../data/catering';
import { SITE } from '../data/site';
import Garnish from '../components/Garnish';
import { PushOptIn } from '../components/AppShell';

export default function QuoteSent() {
  const { ref = '' } = useParams();
  return (
    <Page className="pb-24">
      <PageHero
        kicker="Event catering"
        title={
          <>
            Thank you, request <HeroAccent>received</HeroAccent>
          </>
        }
        image="/images/our-journey/ourJourney_Milestones_img3"
      />
      <div className="relative container-x pt-6">
        <Garnish kind="cinnamon" className="left-[4%] top-4 w-44" rotate={-10} />
        <Garnish kind="anise" className="right-[4%] top-0 w-48" rotate={-24} />
        <Card className="mx-auto max-w-2xl text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-leaf" strokeWidth={1.6} />
          <p className="mt-5 text-lg text-ink/80">
            Your reference number is <strong className="whitespace-nowrap text-brand">{ref}</strong>.
          </p>
          <p className="mt-3 text-ink/75">
            This is a quote request. Nothing is confirmed until our team contacts you. {CATERING_SETTINGS.replyTime} We&apos;ve emailed you a copy of your answers. If anything is wrong,
            just reply to that email or call us.
          </p>
          <PushOptIn className="mt-6 flex flex-col items-center" reference={ref} label="Get a notification when we reply" />
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/menu" className="btn-primary !px-7 !py-3 shadow-[0_16px_30px_-12px_rgb(var(--brand)/0.8)]">
              See the menu <ArrowRight className="h-4 w-4" />
            </Link>
            <a href={SITE.phoneHref} className="btn border-2 border-brand !px-6 !py-3 text-brand hover:bg-brand hover:text-white">
              <Phone className="h-4 w-4" /> {SITE.phone}
            </a>
          </div>
        </Card>
      </div>
    </Page>
  );
}
