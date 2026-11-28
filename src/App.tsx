import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AppShell from './components/AppShell';
import { scrollToTop, useSmoothScroll } from './hooks/useSmoothScroll';
import { useAutoReveal } from './hooks/useAutoReveal';
import Home from './pages/Home';
import Menu from './pages/Menu';
import MenuBoard from './pages/MenuBoard';
import About from './pages/About';
import Journey from './pages/Journey';
import Catering from './pages/Catering';
import Quote from './pages/Quote';
import QuoteSent from './pages/QuoteSent';
import Contact from './pages/Contact';
import Legal from './pages/Legal';
import NotFound from './pages/NotFound';

/** Title + Google description for each page. */
export const META: Record<string, [string, string]> = {
  '/': [
    'Cafe Anthony · Authentic Sri Lankan Cuisine in Adelaide',
    'Family-run Sri Lankan cafe on Magill Road, St Morris since 2016. Steaks, pasta, burgers and desserts for take-away, dine-in and event catering.',
  ],
  '/about': ['About Us · Cafe Anthony', 'Meet the family behind Cafe Anthony, serving authentic Sri Lankan food on Magill Road, St Morris since 2016.'],
  '/our-journey': ['Our Journey · Cafe Anthony', 'Ten years of Cafe Anthony: the milestones from opening on Magill Road in 2016 to our tenth anniversary in 2026.'],
  '/menu': ['Menu · Cafe Anthony', 'Choose the Cafe Anthony take-away or dine-in menu: grills, pasta and pizza, burgers, starters and desserts.'],
  '/menu/takeaway': ['Take-away Menu · Cafe Anthony', 'Cafe Anthony take-away menu with prices. Call ahead and collect hot, fresh food from Magill Road, St Morris.'],
  '/menu/dine-in': ['Dine-in Menu · Cafe Anthony', 'Cafe Anthony dine-in menu with prices. Lunch and dinner served at our cafe in St Morris, Adelaide.'],
  '/catering': ['Event Catering · Cafe Anthony', 'Sri Lankan catering in Adelaide for weddings, birthdays, corporate and cultural events. See packages and request a quote.'],
  '/catering/quote': ['Request a Catering Quote · Cafe Anthony', 'Tell us about your event in seven short steps and Cafe Anthony will send you a catering quote.'],
  '/contact': ['Contact Us · Cafe Anthony', 'Call, email or visit Cafe Anthony at 2/437 Magill Rd, St Morris SA 5068. Opening hours, map and directions.'],
  '/terms': ['Terms & Cancellation Policy · Cafe Anthony', 'Cafe Anthony catering terms and cancellation policy.'],
  '/privacy': ['Privacy Policy · Cafe Anthony', 'How Cafe Anthony handles your personal information.'],
};

function useMeta(pathname: string) {
  useEffect(() => {
    const key = pathname.startsWith('/catering/quote/sent') ? '/catering/quote' : pathname.replace(/\/$/, '') || '/';
    const [title, description] = META[key] ?? ['Page not found · Cafe Anthony', 'This page could not be found.'];
    document.title = title;
    let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.name = 'description';
      document.head.appendChild(tag);
    }
    tag.content = description;
    document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.setAttribute('content', description);
  }, [pathname]);
}

/** Page wrapper: a calm fade between routes. */
function Page({ children }: { children: React.ReactNode }) {
  return (
    <motion.main
      id="main"
      tabIndex={-1}
      className="outline-none"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.23, 1, 0.32, 1] } }}
      exit={{ opacity: 0, y: -8, transition: { duration: 0.2, ease: [0.23, 1, 0.32, 1] } }}
    >
      {children}
    </motion.main>
  );
}

export default function App() {
  const location = useLocation();
  useSmoothScroll();
  useMeta(location.pathname);
  useAutoReveal(location.pathname);

  return (
    <MotionConfig reducedMotion="user">
      <div className="grain">
        <Navbar />
        <AnimatePresence mode="wait" onExitComplete={() => scrollToTop(true)}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Page><Home /></Page>} />
            <Route path="/about" element={<Page><About /></Page>} />
            <Route path="/our-journey" element={<Page><Journey /></Page>} />
            <Route path="/menu" element={<Page><Menu /></Page>} />
            <Route path="/menu/takeaway" element={<Page><MenuBoard menu="takeaway" /></Page>} />
            <Route path="/menu/dine-in" element={<Page><MenuBoard menu="dineIn" /></Page>} />
            <Route path="/catering" element={<Page><Catering /></Page>} />
            <Route path="/catering/quote" element={<Page><Quote /></Page>} />
            <Route path="/catering/quote/sent/:ref" element={<Page><QuoteSent /></Page>} />
            <Route path="/contact" element={<Page><Contact /></Page>} />
            <Route path="/terms" element={<Page><Legal page="terms" /></Page>} />
            <Route path="/privacy" element={<Page><Legal page="privacy" /></Page>} />
            <Route path="*" element={<Page><NotFound /></Page>} />
          </Routes>
        </AnimatePresence>
        <Footer />
        <AppShell />
      </div>
    </MotionConfig>
  );
}
