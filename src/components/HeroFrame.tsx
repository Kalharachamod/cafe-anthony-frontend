import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { Img } from './Dish';
import { EASE_OUT } from './Motion';
import { Kicker } from './ui';

/* ----------------------------------------------------------------
   The Home hero frame, shared by every page:
   - a cream curve across the top-left that the header sits on
   - a photo (or the Home video) full width behind the words
   - the bottom edge: flat on the left, curving up on the right
     with an orange swoosh
---------------------------------------------------------------- */

/** cream shape behind the header (viewBox 1440 x 170) */
const TOP = 'M0 0 H1083 C 1075 32 1035 55 980 70 C 865 84 750 80 625 68 C 505 56 395 52 290 64 C 180 78 85 98 0 118 Z';
/** cream under the photo, curving up on the right (viewBox 1440 x 140) */
const BOTTOM = 'M0 38 C 200 34 400 30 580 31 C 700 32 800 24 918 24 C 970 24 1000 30 1020 36 C 1090 60 1150 86 1210 90 C 1290 94 1390 80 1440 65 V141 H0 Z';
/** thin orange light along the flat left part of the bottom edge */
const EDGE = 'M0 38 C 200 34 400 30 580 31 C 700 32 800 24 918 24 C 960 24 990 28 1010 33';
/** orange swoosh hugging that curve on the right */
const SWOOSH = 'M1000 31 C 1080 40 1140 60 1208 72 C 1290 82 1380 64 1440 43 V65 C 1390 80 1290 94 1210 90 C 1150 86 1090 60 1020 36 Z';

/** bottom curve height; also used to lift things that sit just above it */
export const BOTTOM_H = 'clamp(4.5rem, 9.7vw, 11rem)';

/** The top and bottom curves. Place inside a `relative isolate overflow-hidden` section. */
export function HeroCurves() {
  return (
    <>
      <svg
        viewBox="0 0 1440 170"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-0 w-full"
        style={{ height: 'clamp(10.5rem, 11.8vw, 14rem)' }}
        aria-hidden
      >
        <path d={TOP} fill="rgb(var(--bg))" style={{ filter: 'drop-shadow(0 6px 10px rgba(40,15,5,0.35))' }} />
      </svg>
      <svg viewBox="0 0 1440 140" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -bottom-px w-full" style={{ height: BOTTOM_H }} aria-hidden>
        <path d={BOTTOM} fill="rgb(var(--bg))" />
        <path d={EDGE} fill="none" stroke="rgb(var(--brand))" strokeOpacity=".55" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <path d={SWOOSH} fill="rgb(var(--brand))" />
      </svg>
    </>
  );
}

/** Warm dark fades so white words read well on the photo or video. */
export function HeroShade() {
  return (
    <>
      <span className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1c0d06]/90 via-[#1c0d06]/55 to-transparent" aria-hidden />
      <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1c0d06]/55 via-transparent to-transparent" aria-hidden />
    </>
  );
}

/**
 * Header for every page except Home: same frame as the Home hero, with a
 * still photo, a kicker, a serif title (orange italic accent word), a short
 * intro and any buttons or chips.
 */
export default function PageHero({
  kicker,
  title,
  text,
  image,
  focus = '50% 50%',
  children,
}: {
  kicker: string;
  title: ReactNode;
  text?: ReactNode;
  image: string;
  /** object-position of the photo */
  focus?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-[#1a0e09] text-white">
      <motion.div className="absolute inset-0 -z-20" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease: EASE_OUT }}>
        <Img src={image} alt="" eager sizes="100vw" className="h-full w-full object-cover" style={{ objectPosition: focus }} />
      </motion.div>
      <HeroShade />
      <HeroCurves />

      <div className="container-x relative pb-32 pt-[11.5rem] sm:pb-40 sm:pt-[12rem] lg:flex lg:min-h-[max(70svh,36rem)] lg:flex-col lg:justify-center lg:pb-44 lg:pt-[13rem]">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.7, ease: EASE_OUT }}>
          <Kicker light>{kicker}</Kicker>
        </motion.div>
        <h1 className="mt-4 max-w-3xl overflow-hidden pb-[0.06em] font-serif text-[2.8rem] font-normal leading-[1.1] sm:text-[3.8rem] xl:text-[4.6rem]">
          <motion.span className="block" initial={{ y: '105%' }} animate={{ y: '0%' }} transition={{ delay: 0.45, duration: 1, ease: EASE_OUT }}>
            {title}
          </motion.span>
        </h1>
        {text && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8, ease: EASE_OUT }}
            className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/90 sm:text-[17px]"
          >
            {text}
          </motion.div>
        )}
        {children && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8, ease: EASE_OUT }} className="mt-8">
            {children}
          </motion.div>
        )}
      </div>
    </section>
  );
}

/** Orange italic word in a hero title (slightly larger, as on Home). */
export function HeroAccent({ children }: { children: ReactNode }) {
  return <span className="text-[1.04em] font-semibold italic text-brand">{children}</span>;
}

/** Hero buttons: solid orange primary and the outlined secondary from Home. */
export const heroBtn = {
  primary: 'btn-primary !px-8 !py-3.5 text-[15px] shadow-[0_16px_30px_-12px_rgb(var(--brand)/0.8)]',
  ghost:
    'inline-flex items-center gap-2 rounded-full border-2 border-brand bg-black/10 px-6 py-3 text-[15px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-brand/20',
};

/** "Only *Quality* Food" -> Only <HeroAccent>Quality</HeroAccent> Food (stars mark the orange words, set in the admin). */
export function accented(title: string): ReactNode {
  return title.split(/(\*[^*]+\*)/).map((part, k) =>
    part.startsWith('*') && part.endsWith('*') && part.length > 2 ? <HeroAccent key={k}>{part.slice(1, -1)}</HeroAccent> : part,
  );
}
