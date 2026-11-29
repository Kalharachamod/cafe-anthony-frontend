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
  full = false,
}: {
  kicker?: string;
  title: ReactNode;
  text?: ReactNode;
  /** optional photo on the right */
  image?: string;
  imageAlt?: string;
  /** buttons */
  children?: ReactNode;
  /** stretch edge to edge (no rounded corners); content stays aligned with the page */
  full?: boolean;
}) {
  return (
    <motion.div
      {...reveal()}
      className={`on-dark relative isolate overflow-hidden bg-gradient-to-r from-[#3a170c] via-[#4a1d0e] to-[#5a230f] text-white shadow-[0_40px_80px_-40px_rgba(90,35,15,0.9)] ${
        full ? '' : 'mx-auto max-w-5xl rounded-[1.5rem] sm:rounded-[2rem]'
      }`}
    >
      {/* orange sweep along the right edge */}
      <svg viewBox="0 0 600 300" preserveAspectRatio="none" className="pointer-events-none absolute bottom-0 right-0 -z-10 h-[38%] w-[75%] lg:inset-y-0 lg:h-full lg:w-[48%]" aria-hidden>
        <path d="M600 0 V300 H330 C 470 250 560 150 600 0 Z" fill="#f56424" />
        <path d="M600 0 C 560 150 470 250 330 300" fill="none" stroke="#ff9a4d" strokeWidth="3" />
        <path d="M0 300 C 160 250 320 240 460 200" fill="none" stroke="#f56424" strokeOpacity=".7" strokeWidth="3" />
      </svg>
      <div
        className={`grid items-center gap-5 sm:gap-8 ${full ? 'container-x py-7 sm:py-10 lg:py-12' : 'px-5 py-6 sm:px-10 sm:py-8 lg:py-9'} ${image ? 'lg:grid-cols-[1.2fr_0.8fr]' : ''}`}
      >
      <div>
        {kicker && <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/85 sm:text-sm">{kicker}</p>}
        <h2 className="mt-1.5 font-serif text-[1.6rem] font-bold leading-tight sm:mt-2 sm:text-[2.6rem]">{title}</h2>
        {text && <p className="mt-2 max-w-md text-[13px] leading-relaxed text-white/85 sm:mt-3 sm:text-sm">{text}</p>}
        {children && <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 sm:mt-6 sm:gap-4">{children}</div>}
      </div>
      {image && (
        <div className="relative mx-auto w-full sm:max-w-xs lg:mr-0">
          {/* phones: a short, wide strip so the band stays compact */}
          <Img
            src={image}
            alt={imageAlt}
            sizes="(max-width: 1024px) 90vw, 320px"
            className="aspect-[5/2] w-full rounded-2xl object-cover shadow-[0_30px_50px_-20px_rgba(0,0,0,0.7)] ring-2 ring-white/10 sm:aspect-[4/3] sm:rounded-[1.5rem] sm:ring-4"
          />
        </div>
      )}
      </div>
    </motion.div>
  );
}

/** Orange accent word on the dark band. */
export function BandAccent({ children }: { children: ReactNode }) {
  return <span className="italic text-[#ff8a3d]">{children}</span>;
}

/** Small orange button used on the dark band. */
export const bandBtn = 'btn-primary !px-5 !py-2.5 text-[13px] shadow-[0_12px_26px_-12px_rgba(245,100,36,0.9)]';
