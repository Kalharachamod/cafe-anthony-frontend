import { motion } from 'framer-motion';
import { EASE_OUT } from './Motion';

/* Same organic wave as the home hero (viewBox 1440x900), drawn mirrored so the
   orange side sits behind the plate on the right. Paths morph slowly.
   Used by the About and Contact heroes. */
const WAVE_A = [
  'M0 0 H1440 V70 C1405 150 1320 175 1210 160 C1080 140 960 92 830 96 C700 100 600 150 560 240 C515 340 540 470 515 590 C490 720 400 800 260 830 C160 850 70 845 0 838 Z',
  'M0 0 H1440 V84 C1398 168 1306 188 1196 170 C1066 150 948 104 818 108 C690 112 612 164 574 254 C530 352 550 482 524 602 C498 732 410 814 268 842 C168 860 74 854 0 848 Z',
];
const WAVE_B = [
  'M1440 330 C1340 335 1250 400 1235 500 C1220 610 1265 700 1200 790 C1160 850 1130 900 1130 900 H1440 Z',
  'M1440 316 C1332 324 1238 394 1226 498 C1214 604 1254 706 1190 796 C1150 852 1118 900 1118 900 H1440 Z',
];

/**
 * Orange hero background: the mirrored wave on desktop, and an orange top
 * with a soft rounded bottom on phones/tablets. Place inside a
 * `relative isolate overflow-hidden` hero.
 */
export function OrangeWave({ mobileClassName = 'h-[26rem] sm:h-[31rem]' }: { mobileClassName?: string }) {
  return (
    <>
      <motion.svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 -z-10 hidden h-full w-full lg:block"
        aria-hidden
        initial={{ clipPath: 'circle(0% at 100% 0%)' }}
        animate={{ clipPath: 'circle(150% at 100% 0%)' }}
        transition={{ duration: 1.4, ease: EASE_OUT }}
      >
        <g transform="translate(1440 0) scale(-1 1)">
          <motion.path
            d={WAVE_B[0]}
            fill="rgb(var(--blob) / 0.08)"
            animate={{ d: WAVE_B }}
            transition={{ duration: 9, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
          />
          <motion.path
            d={WAVE_A[0]}
            fill="rgb(var(--blob))"
            animate={{ d: WAVE_A }}
            transition={{ duration: 8, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
          />
        </g>
      </motion.svg>
      {/* mobile: orange top with a soft rounded bottom (like the home page) */}
      <motion.div
        aria-hidden
        className={`absolute inset-x-0 top-0 -z-10 rounded-b-[45%_22%] bg-[rgb(var(--blob))] lg:hidden ${mobileClassName}`}
        initial={{ y: '-100%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 1, ease: EASE_OUT }}
      />
    </>
  );
}

/** Three little white "fresh" ticks beside a hero plate. */
export function FreshTicks({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden>
      {['M34 6 L42 22', 'M20 14 L34 28', 'M10 30 L28 36'].map((d, k) => (
        <motion.path
          key={d}
          d={d}
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 1.2 + k * 0.12, duration: 0.4 }}
        />
      ))}
    </svg>
  );
}
