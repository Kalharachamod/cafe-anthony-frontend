import { motion } from 'framer-motion';
import { EASE_OUT } from './Motion';

/* Curved orange band at the top of a page (behind the white navbar text).
   Same shape as the menu page. */
const TOP_WAVE = [
  'M0 0 H1440 V120 C1300 170 1160 96 980 112 C800 128 700 190 520 176 C340 162 200 104 0 140 Z',
  'M0 0 H1440 V138 C1290 182 1150 110 972 120 C794 130 690 196 512 186 C334 176 190 116 0 128 Z',
];
const TOP_WAVE_B = [
  'M0 0 H1440 V150 C1300 200 1140 126 960 142 C780 158 680 216 500 204 C320 192 190 136 0 170 Z',
  'M0 0 H1440 V166 C1290 210 1130 140 952 150 C774 160 670 220 492 212 C314 204 180 146 0 158 Z',
];

export default function TopWave({ className = 'h-36 sm:h-44' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 1440 220"
      preserveAspectRatio="none"
      className={`no-print absolute inset-x-0 top-0 -z-10 w-full ${className}`}
      aria-hidden
      initial={{ clipPath: 'inset(0 0 100% 0)' }}
      animate={{ clipPath: 'inset(0 0 0% 0)' }}
      transition={{ duration: 1, ease: EASE_OUT }}
    >
      <motion.path
        d={TOP_WAVE_B[0]}
        fill="rgb(var(--blob) / 0.14)"
        animate={{ d: TOP_WAVE_B }}
        transition={{ duration: 10, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
      />
      <motion.path
        d={TOP_WAVE[0]}
        fill="rgb(var(--blob))"
        animate={{ d: TOP_WAVE }}
        transition={{ duration: 8, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
      />
    </motion.svg>
  );
}

/** Small orange kicker line, e.g. "— CONTACT US". */
export function Kicker({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`flex items-center gap-3 text-sm font-bold uppercase tracking-[0.08em] text-brand ${className}`}>
      <span className="h-0.5 w-10 bg-brand" aria-hidden />
      {children}
    </p>
  );
}
