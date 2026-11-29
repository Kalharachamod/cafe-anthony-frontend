import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHero, { HeroAccent, heroBtn } from '../components/HeroFrame';
import { Page } from '../components/ui';

export default function NotFound() {
  return (
    <Page className="pb-16">
      <PageHero
        kicker="Page not found"
        title={
          <>
            This plate is <HeroAccent>empty.</HeroAccent>
          </>
        }
        text="Looks like this page got eaten. Let's get you back to the good stuff."
        image="/images/home/home_JourneyBanner_img1"
      >
        <Link to="/" className={heroBtn.primary}>
          Back home <ArrowRight className="h-4 w-4" />
        </Link>
      </PageHero>
    </Page>
  );
}
