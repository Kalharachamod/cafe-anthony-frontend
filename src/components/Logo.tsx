import { motion } from 'framer-motion';

const HAT =
  'M19 42c-8-2-10-14-3-18 0-8 10-12 16-7 4-7 16-6 18 2 8-2 14 8 8 16-1 3-4 5-4 5v6c-10-3-25-3-35 0z';
const BAND = 'M22 37c8-2 18-2 26 0';

/** Chef-hat mark (vector redraw of the Cafe Anthony logo). */
export function HatMark({ className = '', draw = false }: { className?: string; draw?: boolean }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <svg viewBox="8 6 56 40" className={className} aria-hidden>
      <motion.path
        d={HAT}
        strokeWidth={3.4}
        {...common}
        initial={draw ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: 'easeInOut' }}
      />
      <motion.path
        d={BAND}
        strokeWidth={3}
        {...common}
        initial={draw ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: draw ? 1 : 0, ease: 'easeOut' }}
      />
    </svg>
  );
}

/** Chilli "moustache" from the logo. */
export function ChilliStache({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 22" className={className} aria-hidden fill="currentColor">
      <path d="M58 6c-2 6-10 12-24 13C20 20 8 14 2 4c8 6 18 9 30 8 10-1 18-5 22-10l4 4z" />
      <path d="M62 6c2 6 10 12 24 13 14 1 26-5 32-15-8 6-18 9-30 8-10-1-18-5-22-10l-4 4z" />
      <path d="M56 3l4 4 4-4-4-3z" />
    </svg>
  );
}

/**
 * The cafe's logo, exactly as supplied (public/images/logo/cafe-anthony-logo.png,
 * only the white background removed). `light` = on a dark background (footer):
 * the same logo sits on a small cream card so the brown lettering stays readable.
 */
export default function Logo({ light = false }: { compact?: boolean; light?: boolean }) {
  const img = (
    <img
      src="/images/logo/cafe-anthony-logo.png"
      alt="Cafe Anthony"
      width={273}
      height={359}
      className={light ? 'h-20 w-auto' : 'h-11 w-auto lg:h-14'}
    />
  );
  return light ? <span className="inline-block rounded-2xl bg-[#fff6ef] px-4 py-3">{img}</span> : <span className="-my-1 inline-block leading-none lg:-mb-3">{img}</span>;
}
