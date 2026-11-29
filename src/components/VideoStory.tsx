import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Pause, Play, VolumeX } from 'lucide-react';
import { EASE_OUT } from './Motion';
import { FreshTicks } from './OrangeWave';

/* ----------------------------------------------------------------
   "Our Food Story": the cafe's TV ad playing silently across the
   whole left part of the hero, fading into the orange and white so
   it blends with the page. Visitors can turn the sound on or pause.
   Reduced-motion visitors see the still image until they press play.
---------------------------------------------------------------- */

export const SRC = '/videos/cafe-anthony-tvc-1080p.mp4';
export const POSTER = '/videos/tvc-poster-2.webp';

/** framed shape the video sits in on desktop (viewBox 1440x900, stretched to the hero) */
const SHAPE = 'M0 180 C 170 150 380 140 590 140 C 715 140 760 230 760 370 C 760 560 710 750 610 850 C 430 862 210 846 0 830 Z';
/** the same outline minus the left edge, drawn as the orange rim */
const RIM = 'M0 180 C 170 150 380 140 590 140 C 715 140 760 230 760 370 C 760 560 710 750 610 850 C 430 862 210 846 0 830';
/** big orange wave behind the video, the mirrored twin of the About page wave */
const WAVE = [
  'M0 0 H1440 V70 C1405 150 1320 175 1210 160 C1080 140 960 96 880 100 C 830 104 815 200 815 370 C 815 600 760 800 650 900 H0 Z',
  'M0 0 H1440 V84 C1398 168 1306 188 1196 170 C1066 150 950 108 872 112 C 826 116 812 210 812 378 C 812 606 756 806 644 900 H0 Z',
];
/** soft peach shape bottom-right (as on About) */
const SOFT = 'M1440 330 C1340 335 1250 400 1235 500 C1220 610 1265 700 1200 790 C1160 850 1130 900 1130 900 H1440 Z';
/** orange swooshes hugging the top-left and bottom-left of the curve ("rim" look) */
const RIM_TOP = 'M0 180 C 170 150 380 140 590 140 C 380 112 170 118 0 128 Z';
const RIM_BOTTOM = 'M0 830 C 210 846 430 862 610 850 C 440 900 210 912 0 902 Z';
/** "split" look (About template): orange across the top and down the right, the video fills the light part */
const SPLIT = [
  'M0 0 V70 C 60 150 140 175 230 160 C 360 140 480 92 610 96 C 740 100 820 150 860 240 C 900 340 880 470 900 590 C 920 720 960 820 1010 900 H1440 V0 Z',
  'M0 0 V84 C 62 168 150 188 244 170 C 374 150 492 104 622 108 C 750 112 828 164 866 254 C 908 352 888 482 910 602 C 930 732 966 826 1018 900 H1440 V0 Z',
];
const MASK_DESKTOP = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 900' preserveAspectRatio='none'%3E%3Cpath fill='white' d='${SHAPE}'/%3E%3C/svg%3E")`;
const MASK_MOBILE = 'none';

/** the visitor's phone or browser asks sites to save data (Data Saver / Lite mode) */
export const saveData = () =>
  typeof navigator !== 'undefined' && (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** play / pause / sound for the silent hero loop (shared by both hero designs) */
export function useVideoControls() {
  const video = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  // silent background loop (skipped for reduced motion, and in data-saver mode so the film isn't downloaded)
  useEffect(() => {
    const v = video.current;
    if (!v || reduce) return;
    if (saveData()) {
      v.preload = 'none';
      return;
    }
    v.muted = true;
    v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [reduce]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().then(() => setPlaying(true)).catch(() => {});
    else {
      v.pause();
      setPlaying(false);
    }
  };
  const sound = () => {
    const v = video.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    if (!next) {
      // turning the sound on starts the ad from the beginning
      v.currentTime = 0;
      v.play().then(() => setPlaying(true)).catch(() => {});
    }
    setMuted(next);
  };

  return { video, reduce, playing, setPlaying, muted, toggle, sound };
}

/**
 * Curved video hero.
 * - look "rim": the video fills the curve, edged with an orange rim and two orange swooshes
 * - look "wave": the video framed on the big orange wave (mirrored About hero)
 */
export default function VideoStory({ look = 'rim' }: { look?: 'rim' | 'wave' | 'split' }) {
  const wave = look === 'wave';
  const split = look === 'split';
  const { video, reduce, playing, setPlaying, muted, toggle, sound } = useVideoControls();
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const mask = wide && !split ? MASK_DESKTOP : MASK_MOBILE;

  return (
    <>
      {/* keeps the left grid column on desktop */}
      <div className="hidden lg:block" aria-hidden />

      <motion.div
        className="relative -mx-[var(--cx-pad,1.25rem)] h-[22rem] [container-type:size] sm:h-[28rem] lg:absolute lg:inset-0 lg:mx-0 lg:h-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 1.4, ease: EASE_OUT }}
      >
        {/* orange wave + soft peach shape (desktop, "wave" look) */}
        {wave && (
        <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block" aria-hidden>
          <path d={SOFT} fill="rgb(var(--blob) / 0.08)" />
          <motion.path d={WAVE[0]} fill="rgb(var(--blob))" animate={{ d: WAVE }} transition={{ duration: 8, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} />
        </svg>
        )}

        <div
          className="absolute inset-0 overflow-hidden rounded-b-[2.5rem] lg:rounded-none"
          style={{ WebkitMaskImage: mask, maskImage: mask, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }}
        >
          {/* blurred, orange-tinted poster filling the shape around the video */}
          <img src={POSTER} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl lg:hidden" />
          <span className="absolute inset-0 bg-[rgb(var(--blob)/0.35)] mix-blend-multiply lg:hidden" aria-hidden />

          {/* the whole 16:9 frame, never cropped */}
          <video
            ref={video}
            src={SRC}
            poster={POSTER}
            muted
            loop
            playsInline
            preload={reduce ? 'none' : 'auto'}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className={`absolute inset-x-0 top-0 aspect-video w-full object-contain shadow-[0_20px_40px_-20px_rgba(0,0,0,0.7)] lg:inset-x-auto lg:left-0 lg:aspect-auto lg:object-cover lg:object-[50%_40%] lg:shadow-none ${split ? 'lg:top-[6%] lg:h-[94%] lg:w-[75%]' : 'lg:top-[15%] lg:h-[80%] lg:w-[53%]'}`}
            aria-label="Cafe Anthony: our food story (video)"
          />
          {/* soft shade so the caption stays readable on the footage (desktop) */}
          <span className="absolute inset-0 hidden bg-gradient-to-t from-black/55 via-black/5 to-transparent lg:block" aria-hidden />
        </div>

        {split ? (
          /* orange wave over the top and right of the video (desktop, About template) */
          <>
            <motion.svg
              viewBox="0 0 1440 900"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
              aria-hidden
              initial={{ clipPath: 'circle(0% at 100% 0%)' }}
              animate={{ clipPath: 'circle(150% at 100% 0%)' }}
              transition={{ duration: 1.4, ease: EASE_OUT }}
            >
              <motion.path d={SPLIT[0]} fill="rgb(var(--blob))" animate={{ d: SPLIT }} transition={{ duration: 8, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} />
            </motion.svg>
            <FreshTicks className="pointer-events-none absolute right-[1.2%] top-[10%] hidden w-10 text-white lg:block" />
          </>
        ) : wave ? (
          <>
            {/* thin white rings around the framed video, like the plate on About (desktop) */}
            <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block" aria-hidden>
              <path d={RIM} fill="none" stroke="white" strokeOpacity=".95" strokeWidth="4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              <path d="M430 128 C 560 118 700 128 755 230 C 800 320 790 500 750 640 C 720 740 680 800 640 838" transform="translate(22 -10)" fill="none" stroke="white" strokeOpacity=".7" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            </svg>
            <FreshTicks className="pointer-events-none absolute left-[50%] top-[9%] hidden w-14 -scale-x-100 text-white lg:block" />
          </>
        ) : (
          /* orange rim + swooshes top-left and bottom-left (desktop) */
          <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block" aria-hidden>
            <defs>
              <linearGradient id="vs-rim" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ff8a3d" />
                <stop offset="1" stopColor="#f2600f" />
              </linearGradient>
            </defs>
            <path d={RIM_TOP} fill="url(#vs-rim)" />
            <path d={RIM_BOTTOM} fill="url(#vs-rim)" />
            <path d={RIM} fill="none" stroke="url(#vs-rim)" strokeWidth="7" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </svg>
        )}

        {/* caption + controls */}
        <div className={`absolute bottom-6 left-[var(--cx-pad,1.25rem)] right-6 flex items-center gap-4 text-white lg:left-[4%] lg:right-auto ${split ? 'lg:bottom-[24%]' : 'lg:bottom-[17%]'}`}>
          <button
            type="button"
            onClick={sound}
            aria-label={muted ? 'Watch with sound' : 'Mute video'}
            className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand text-white shadow-[0_12px_26px_-10px_rgba(0,0,0,0.6)] transition hover:scale-105"
          >
            {muted ? <Play className="ml-1 h-6 w-6 fill-white" /> : <VolumeX className="h-6 w-6" />}
          </button>
          <div>
            <p className="flex items-center gap-3 text-2xl font-semibold sm:text-[1.9rem]">
              Our Food Story
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? 'Pause video' : 'Play video'}
                className="grid h-8 w-8 place-items-center rounded-full border border-white/60 bg-black/25 backdrop-blur-sm transition hover:bg-black/40"
              >
                {playing ? <Pause className="h-3.5 w-3.5 fill-white" /> : <Play className="ml-0.5 h-3.5 w-3.5 fill-white" />}
              </button>
            </p>
            <p className="mt-1 max-w-[16rem] text-sm leading-snug text-white/90">Watch how we bring fresh ingredients to your table.</p>
          </div>
        </div>
      </motion.div>
    </>
  );
}

/**
 * Round "plate" video for the classic blob hero (orange blob left, headline on white):
 * the ad plays inside a white-rimmed circle with a thin offset ring, and a small
 * "Our Food Story" pill underneath holds the sound and pause buttons.
 */
export function VideoPlate() {
  const { video, reduce, playing, setPlaying, muted, toggle, sound } = useVideoControls();
  return (
    <div className="relative mx-auto mb-10 aspect-square w-[74vw] max-w-[21rem] lg:mx-0 lg:mb-0 lg:ml-[4%] lg:mt-14 lg:w-[min(31vw,29rem)] lg:max-w-none">
      {/* thin ring, offset like the reference */}
      <motion.span
        className="absolute -inset-[5%] translate-x-[4%] rounded-full border-2 border-white/80 lg:border-brand"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.7, duration: 1, ease: EASE_OUT }}
        aria-hidden
      />
      <motion.div
        className="absolute inset-0 rounded-full bg-white p-[4.5%] shadow-[0_40px_70px_-30px_rgba(60,20,0,0.6)]"
        initial={{ opacity: 0, scale: 0.7, rotate: -40 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ delay: 0.3, duration: 1.3, ease: EASE_OUT }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-full bg-black">
          <video
            ref={video}
            src={SRC}
            poster={POSTER}
            muted
            loop
            playsInline
            preload={reduce ? 'none' : 'auto'}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="h-full w-full object-cover object-[50%_35%]"
            aria-label="Cafe Anthony: our food story (video)"
          />
        </div>
      </motion.div>

      {/* caption pill with sound + pause */}
      <div className="absolute -bottom-9 left-1/2 flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full bg-white py-1.5 pl-1.5 pr-2 text-[#1c1816] shadow-[0_10px_26px_-10px_rgba(0,0,0,0.35)] lg:-bottom-12">
        <button
          type="button"
          onClick={sound}
          aria-label={muted ? 'Watch with sound' : 'Mute video'}
          className="grid h-9 w-9 place-items-center rounded-full bg-brand text-white transition hover:scale-105"
        >
          {muted ? <Play className="ml-0.5 h-4 w-4 fill-white" /> : <VolumeX className="h-4 w-4" />}
        </button>
        <span className="text-[13px] font-semibold">Our Food Story</span>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? 'Pause video' : 'Play video'}
          className="grid h-7 w-7 place-items-center rounded-full border border-ink/15 transition hover:bg-ink/5"
        >
          {playing ? <Pause className="h-3 w-3 fill-current" /> : <Play className="ml-0.5 h-3 w-3 fill-current" />}
        </button>
      </div>
    </div>
  );
}
