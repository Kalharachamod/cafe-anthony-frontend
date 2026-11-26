import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { Img } from './Dish';
import { reveal } from './ui';

/**
 * Dark brown band with the orange sweep on the right (the Home
 * "Feeding a crowd?" block). Used as the closing call to action on pages.
 */
export default function CtaBand({
  kicker,
  title,
  text,
  image,
  imageAlt = '',
  children,
}: {
  kicker?: string;
  title: ReactNode;
  text?: ReactNode;
  /** optional photo on the right */
  image?: string;
  imageAlt?: string;
  /** buttons */
  children?: ReactNode;
}) {
  return (
    <motion.div
      {...reveal()}
      className={`on-dark relative isolate mx-auto grid max-w-5xl items-center gap-8 overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#3a170c] via-[#4a1d0e] to-[#5a230f] px-8 py-8 text-white shadow-[0_40px_80px_-40px_rgba(90,35,15,0.9)] sm:px-10 lg:py-9 ${
        image ? 'lg:grid-cols-[1.2fr_0.8fr]' : ''
      }`}
    >
      {/* orange sweep along the right edge */}
      <svg viewBox="0 0 600 300" preserveAspectRatio="none" className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden h-full w-[48%] lg:block" aria-hidden>
        <path d="M600 0 V300 H330 C 470 250 560 150 600 0 Z" fill="#f56424" />
        <path d="M600 0 C 560 150 470 250 330 300" fill="none" stroke="#ff9a4d" strokeWidth="3" />
        <path d="M0 300 C 160 250 320 240 460 200" fill="none" stroke="#f56424" strokeOpacity=".7" strokeWidth="3" />
      </svg>
      <div>
        {kicker && <p className="text-sm font-bold uppercase tracking-[0.2em] text-white/85">{kicker}</p>}
        <h2 className="mt-2 font-serif text-3xl font-bold leading-tight sm:text-[2.6rem]">{title}</h2>
        {text && <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85">{text}</p>}
        {children && <div className="mt-6 flex flex-wrap items-center gap-4">{children}</div>}
      </div>
      {image && (
        <div className="relative mx-auto w-full max-w-xs lg:mr-0">
          <Img
            src={image}
            alt={imageAlt}
            sizes="(max-width: 1024px) 90vw, 320px"
            className="aspect-[4/3] w-full rounded-[1.5rem] object-cover shadow-[0_30px_50px_-20px_rgba(0,0,0,0.7)] ring-4 ring-white/10"
          />
        </div>
      )}
    </motion.div>
  );
}

/** Orange accent word on the dark band. */
export function BandAccent({ children }: { children: ReactNode }) {
  return <span className="italic text-[#ff8a3d]">{children}</span>;
}

/** Small orange button used on the dark band. */
export const bandBtn = 'btn-primary !px-5 !py-2.5 text-[13px] shadow-[0_12px_26px_-12px_rgba(245,100,36,0.9)]';
