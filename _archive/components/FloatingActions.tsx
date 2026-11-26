import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useState } from 'react';
import { ArrowUp, Phone } from 'lucide-react';
import { SITE } from '../data/site';
import { scrollToTop } from '../hooks/useSmoothScroll';

export default function FloatingActions() {
  const { scrollY } = useScroll();
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, 'change', (y) => setShow(y > 600));

  return (
    <div className="fixed right-4 z-40 flex flex-col items-end gap-3 md:right-8" style={{ bottom: 'calc(var(--fab-bottom, 6rem) + var(--sab))' }}>
      <AnimatePresence>
        {show && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            onClick={() => scrollToTop(false)}
            aria-label="Back to top"
            className="glass grid h-12 w-12 place-items-center rounded-full text-ink transition hover:text-brand"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>
      <a
        href={SITE.phoneHref}
        aria-label={`Call Cafe Anthony on ${SITE.phone}`}
        className="relative hidden h-14 w-14 place-items-center md:grid rounded-full text-white shadow-2xl shadow-brand/40"
        style={{ background: 'linear-gradient(135deg, rgb(var(--brand)), rgb(var(--chili)))' }}
      >
        <span className="absolute inset-0 animate-pulse-ring rounded-full bg-brand" />
        <Phone className="relative h-6 w-6" />
      </a>
    </div>
  );
}
