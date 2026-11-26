import { AnimatePresence, animate, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { HatMark } from './Logo';

const EASE = [0.23, 1, 0.32, 1] as const;

/**
 * Intro, once per visit: a counter runs to 100 while the name rises,
 * then the dark panel lifts away like a curtain. ~1.9s total.
 */
export default function Preloader() {
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem('ca-intro');
    } catch {
      return true;
    }
  });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!show) return;
    document.documentElement.style.overflow = 'hidden';
    const c = animate(0, 100, { duration: 1.5, ease: [0.65, 0, 0.35, 1], onUpdate: (v) => setN(Math.round(v)) });
    const t = window.setTimeout(() => {
      setShow(false);
      document.documentElement.style.overflow = '';
      try {
        sessionStorage.setItem('ca-intro', '1');
      } catch {
        /* ignore */
      }
    }, 1900);
    return () => {
      c.stop();
      window.clearTimeout(t);
      document.documentElement.style.overflow = '';
    };
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="preloader fixed inset-0 z-[100] flex flex-col justify-between bg-[#0b1f18] p-6 text-[#f3ecdb] sm:p-10"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 1, ease: [0.77, 0, 0.175, 1] }}
        >
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.22em] text-white/50">
            <span>St Morris · Adelaide</span>
            <span>Est. 2016</span>
          </div>

          <div className="flex flex-col items-center">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
              <HatMark draw className="h-12 w-16 text-[#deac54]" />
            </motion.div>
            <h2 className="mt-4 overflow-hidden font-display text-6xl leading-none sm:text-8xl">
              <motion.span
                className="inline-block"
                initial={{ y: '110%' }}
                animate={{ y: '0%' }}
                transition={{ delay: 0.25, duration: 1, ease: EASE }}
              >
                Cafe <em className="text-[#deac54]">Anthony</em>
              </motion.span>
            </h2>
          </div>

          <div>
            <div className="flex items-end justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/50">Warming the kitchen</span>
              <span className="font-display text-6xl leading-none tabular-nums sm:text-7xl">{n}</span>
            </div>
            <div className="mt-4 h-px w-full bg-white/10">
              <div className="h-px bg-[#deac54]" style={{ width: `${n}%` }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
