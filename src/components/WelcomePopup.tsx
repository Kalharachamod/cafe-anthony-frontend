import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { useOpenStatus } from '../hooks/useOpenStatus';
import { Img } from './Dish';
import { EASE_OUT } from './Motion';

/* ----------------------------------------------------------------
   Small welcome pop-up, shown every time the site is opened or refreshed.
   The button goes to the take-away menu. Not shown when the visitor opens
   the take-away menu itself, or an admin draft preview.
   Closes with ×, "Maybe later", Esc or a tap outside.
---------------------------------------------------------------- */

const DELAY_MS = 1200;

export default function WelcomePopup() {
  const [open, setOpen] = useState(false);
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const status = useOpenStatus();
  const cta = useRef<HTMLButtonElement>(null);
  const landing = useRef({ pathname, search }); // the page the site was opened on

  useEffect(() => {
    const first = landing.current;
    if (first.pathname === '/menu/takeaway' || first.search.includes('preview=')) return;
    const t = window.setTimeout(() => setOpen(true), DELAY_MS);
    return () => window.clearTimeout(t);
  }, []);

  // the visitor went to the take-away menu on their own: close it
  useEffect(() => {
    if (pathname === '/menu/takeaway') setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => cta.current?.focus({ preventScroll: true }), 450);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
    };
  }, [open]);

  const go = () => {
    setOpen(false);
    navigate('/menu/takeaway');
  };

  if (typeof document === 'undefined') return null; // pre-rendering
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[95] grid place-items-center p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <div className="absolute inset-0 bg-[#1a0c06]/40 backdrop-blur-[3px]" onClick={() => setOpen(false)} />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-title"
            className="relative w-full max-w-[18.5rem] rounded-[1.5rem] bg-[#fff6ef] px-5 pb-5 pt-14 text-center text-[#2a1a12] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)]"
            initial={{ y: 30, scale: 0.85, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 16, scale: 0.94, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          >
            {/* round dish photo peeking over the top, gently spinning in */}
            <div className="absolute left-1/2 top-0 h-24 w-24 -translate-x-1/2 -translate-y-1/2">
              <motion.div
                className="h-full w-full overflow-hidden rounded-full shadow-[0_14px_28px_-10px_rgba(0,0,0,0.5)] ring-4 ring-[#fff6ef]"
                initial={{ rotate: -40, scale: 0.6 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.1 }}
              >
                <Img src="/images/home/home_MenuChoice_img1" alt="" sizes="96px" eager className="h-full w-full object-cover" />
              </motion.div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full text-[#2a1a12]/50 transition hover:rotate-90 hover:bg-[#ff6b2c] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5, ease: EASE_OUT }}>
              <h2 id="welcome-title" className="font-serif text-[1.45rem] font-bold leading-tight">
                You seek food?
                <br />
                <span className="text-[#ff6b2c]">We&apos;ve got you.</span>
              </h2>
              <p className={`mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium ${status.open ? 'text-[#1f7a3d]' : 'text-[#2a1a12]/55'}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${status.open ? 'animate-pulse bg-[#22c55e]' : 'bg-[#2a1a12]/35'}`} aria-hidden />
                {status.label}
              </p>
            </motion.div>

            <motion.div className="mt-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32, duration: 0.5, ease: EASE_OUT }}>
              <button
                ref={cta}
                type="button"
                onClick={go}
                className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#ff6b2c] px-5 py-3 text-[14px] font-semibold text-white shadow-[0_12px_24px_-10px_rgba(255,107,44,0.8)] transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ff6b2c]/30"
              >
                <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/30 blur-sm transition-[left] duration-700 group-hover:left-[120%]" aria-hidden />
                Take-away menu
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </button>
              <button type="button" onClick={() => setOpen(false)} className="mt-1.5 py-1 text-[12px] text-[#2a1a12]/50 transition hover:text-[#2a1a12]">
                Maybe later
              </button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
