import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { EASE_OUT } from './Motion';
import { FreshTicks } from './OrangeWave';
import { Plate } from './Plated';

/* ----------------------------------------------------------------
   Header for every inner page, drawn from the approved mockup:
   - a thin orange band under the navbar, full width
   - on the right it sweeps down into a large orange shape that
     holds a round plate, ending in a soft curve at the bottom right
   - left: small orange kicker, big serif title, short intro, then
     chips or buttons
   On phones the orange sits at the top with the plate on it.
---------------------------------------------------------------- */

/** viewBox 1440 x 900 */
const SHAPE =
  'M0 96 H1440 V860 C1340 870 1210 860 1120 815 C1040 775 995 715 985 640 C975 560 990 480 985 420 C980 330 965 260 935 215 C890 150 820 128 720 128 C520 130 260 172 0 190 Z';

export default function InnerHero({
  kicker,
  title,
  text,
  image,
  alt = '',
  children,
}: {
  kicker: string;
  title: ReactNode;
  text?: ReactNode;
  image: string;
  alt?: string;
  /** chips, buttons or anything else under the intro */
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden lg:min-h-[max(80svh,40rem)] lg:max-h-[50rem]">
      {/* orange shape (desktop) */}
      <motion.svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 -z-10 hidden h-full w-full lg:block"
        aria-hidden
        initial={{ clipPath: 'circle(0% at 100% 0%)' }}
        animate={{ clipPath: 'circle(150% at 100% 0%)' }}
        transition={{ duration: 1.3, ease: EASE_OUT }}
      >
        <path d={SHAPE} fill="rgb(var(--blob))" />
      </motion.svg>
      {/* orange top (phones and tablets) */}
      <motion.span
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-[24rem] rounded-b-[45%_22%] bg-[rgb(var(--blob))] sm:h-[28rem] lg:hidden"
        initial={{ y: '-100%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 1, ease: EASE_OUT }}
      />

      <div className="container-x grid items-center gap-10 pb-12 pt-28 lg:min-h-[max(80svh,40rem)] lg:max-h-[50rem] lg:grid-cols-[1.1fr_0.9fr] lg:pb-16 lg:pt-36">
        {/* words */}
        <div className="relative z-10 order-2 lg:order-1">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7, ease: EASE_OUT }}
            className="text-sm font-semibold uppercase tracking-[0.2em] text-brand"
          >
            {kicker}
          </motion.p>
          <h1 className="mt-4 overflow-hidden pb-[0.08em] font-serif text-[2.9rem] font-bold leading-[1.06] tracking-tight sm:text-6xl xl:text-[4.4rem]">
            <motion.span className="block" initial={{ y: '105%' }} animate={{ y: '0%' }} transition={{ delay: 0.3, duration: 1, ease: EASE_OUT }}>
              {title}
            </motion.span>
          </h1>
          {text && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.8, ease: EASE_OUT }}
              className="mt-5 max-w-md text-[16px] leading-[1.75] text-ink/80"
            >
              {text}
            </motion.div>
          )}
          {children && (
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.8, ease: EASE_OUT }} className="mt-8">
              {children}
            </motion.div>
          )}
        </div>

        {/* round plate on the orange */}
        <div className="relative order-1 mx-auto aspect-square w-[64vw] max-w-[19rem] lg:order-2 lg:ml-auto lg:mr-[3%] lg:mt-10 lg:w-[min(30vw,27rem)] lg:max-w-none">
          <motion.span
            className="absolute -inset-[6%] rounded-full border-2 border-white/80 lg:border-brand/40"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.7, duration: 1, ease: EASE_OUT }}
            aria-hidden
          />
          <motion.div
            className="h-full w-full"
            initial={{ opacity: 0, scale: 0.6, rotate: -120 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, duration: 1.4, ease: EASE_OUT }}
          >
            <div className="h-full w-full animate-[spin_90s_linear_infinite]">
              <Plate src={image} alt={alt} white eager sizes="(max-width: 1024px) 64vw, 30vw" className="h-full w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.3)]" />
            </div>
          </motion.div>
          <FreshTicks className="absolute -left-[16%] -top-[6%] w-[20%] text-white lg:-right-[12%] lg:left-auto lg:-top-[10%] lg:-scale-x-100" />
        </div>
      </div>
    </section>
  );
}

/** Small rounded chips under a hero intro, e.g. "Since 2016". */
export function HeroChips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2 text-xs font-semibold">
      {items.map((b) => (
        <li key={b} className="rounded-full bg-brand/10 px-3.5 py-1.5 text-brand">
          {b}
        </li>
      ))}
    </ul>
  );
}
