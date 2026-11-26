import { motion } from 'framer-motion';
import { Pause, Play, VolumeX } from 'lucide-react';
import { EASE_OUT } from './Motion';
import { FreshTicks } from './OrangeWave';
import { POSTER, SRC, useVideoControls } from './VideoStory';
import { SITE } from '../data/site';

/* ----------------------------------------------------------------
   Design B for the home hero: the café's TV ad in a rounded white-
   edged card, tilted over an orange tile, with a dotted accent,
   "fresh" ticks and a years-on-Magill-Road badge. The whole 16:9
   frame shows (nothing cropped).
---------------------------------------------------------------- */

export default function VideoCard() {
  const { video, reduce, playing, setPlaying, muted, toggle, sound } = useVideoControls();
  const years = new Date().getFullYear() - SITE.since;

  return (
    <motion.div
      className="relative mx-auto mt-6 w-full max-w-[46rem] lg:mt-12 lg:pr-8"
      initial={{ opacity: 0, y: 30, rotate: -4 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ delay: 0.2, duration: 1.2, ease: EASE_OUT }}
    >
      {/* dotted accent top-left */}
      <span
        className="pointer-events-none absolute -left-6 -top-8 h-28 w-36 bg-[radial-gradient(rgb(var(--brand))_1.6px,transparent_1.7px)] [background-size:14px_14px] opacity-40"
        aria-hidden
      />
      {/* orange tile behind the card */}
      <span
        className="pointer-events-none absolute inset-0 translate-x-4 translate-y-5 rotate-[3deg] rounded-[2rem] bg-gradient-to-br from-[#ff8a3d] to-[#f2600f] shadow-[0_40px_70px_-30px_rgba(214,78,22,0.7)] sm:translate-x-6 sm:translate-y-7 lg:right-8"
        aria-hidden
      />
      <FreshTicks className="pointer-events-none absolute -right-1 -top-9 w-12 -scale-x-100 text-brand sm:w-14 lg:right-4" />

      {/* the video card */}
      <div className="relative -rotate-[1.5deg] overflow-hidden rounded-[2rem] border-[5px] border-white bg-black shadow-[0_30px_60px_-28px_rgba(0,0,0,0.6)]">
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
          className="block aspect-video w-full object-cover"
          aria-label="Cafe Anthony: our food story (video)"
        />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent" aria-hidden />

        {/* caption + controls */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center gap-3 text-white sm:bottom-5 sm:left-5 sm:gap-4">
          <button
            type="button"
            onClick={sound}
            aria-label={muted ? 'Watch with sound' : 'Mute video'}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white shadow-[0_12px_26px_-10px_rgba(0,0,0,0.6)] transition hover:scale-105 sm:h-14 sm:w-14"
          >
            {muted ? <Play className="ml-0.5 h-5 w-5 fill-white sm:h-6 sm:w-6" /> : <VolumeX className="h-5 w-5 sm:h-6 sm:w-6" />}
          </button>
          <div className="min-w-0">
            <p className="flex items-center gap-2.5 text-lg font-semibold sm:text-2xl">
              Our Food Story
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? 'Pause video' : 'Play video'}
                className="grid h-7 w-7 place-items-center rounded-full border border-white/60 bg-black/25 backdrop-blur-sm transition hover:bg-black/40"
              >
                {playing ? <Pause className="h-3 w-3 fill-white" /> : <Play className="ml-0.5 h-3 w-3 fill-white" />}
              </button>
            </p>
            <p className="mt-0.5 hidden text-sm leading-snug text-white/90 sm:block">Watch how we bring fresh ingredients to your table.</p>
          </div>
        </div>
      </div>

      {/* years badge */}
      <div className="absolute -bottom-7 right-6 hidden items-center gap-3 rounded-2xl bg-surface px-4 py-3 shadow-[0_18px_36px_-16px_rgba(120,50,10,0.55)] ring-1 ring-ink/5 sm:flex lg:right-14">
        <span className="font-serif text-3xl font-bold leading-none text-brand">{years}+</span>
        <span className="text-[11px] font-bold uppercase leading-tight tracking-[0.12em] text-ink/70">
          Years on
          <br />
          Magill Road
        </span>
      </div>
    </motion.div>
  );
}
