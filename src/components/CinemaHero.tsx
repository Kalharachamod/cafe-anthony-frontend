import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Maximize, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { EASE_OUT } from './Motion';
import { PAGES } from '../data/pages';
import { HeroCurves, HeroShade } from './HeroFrame';
import { POSTER, SRC, useVideoControls } from './VideoStory';

/* ----------------------------------------------------------------
   Home hero, drawn from the approved mockup:
   - a cream curve across the top-left that the header sits on,
     sweeping up to the top edge on the right
   - the cafe's ad playing full width behind the words
   - kicker, three-line headline, two-line intro, two buttons
   - a slim video control bar near the bottom
   - bottom edge flat on the left, curving up on the right with an
     orange swoosh
   The video starts silent (6.4) and stays still for reduced motion (1.9).
---------------------------------------------------------------- */

const fmt = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

export default function CinemaHero() {
  const { video, reduce, playing, setPlaying, toggle } = useVideoControls();
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  // sound is off until the visitor turns it on (6.4)
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const t = () => setTime(v.currentTime);
    const d = () => setDur(v.duration);
    v.addEventListener('timeupdate', t);
    v.addEventListener('loadedmetadata', d);
    if (v.readyState >= 1) d();
    return () => {
      v.removeEventListener('timeupdate', t);
      v.removeEventListener('loadedmetadata', d);
    };
  }, [video]);

  const mute = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    if (!v.muted && v.paused) v.play().catch(() => {});
    setIsMuted(v.muted);
  };
  /** "Watch Our Story": play the ad from the start with sound */
  const watch = () => {
    const v = video.current;
    if (!v) return;
    v.currentTime = 0;
    v.muted = false;
    setIsMuted(false);
    v.play().catch(() => {});
  };
  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = video.current;
    if (!v || !dur) return;
    v.currentTime = (Number(e.target.value) / 1000) * dur;
  };
  const full = () => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!v) return;
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
    else v.webkitEnterFullscreen?.();
  };

  // headline, kicker and intro are edited in the admin under Pages > Home page
  const lines = PAGES.home.hero.lines;

  return (
    <section className="relative isolate overflow-hidden bg-[#1a0e09] text-white" aria-label="Welcome">
      {/* the film */}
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
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        aria-label="Cafe Anthony: our food story (video)"
      />
      <HeroShade />
      <HeroCurves />

      {/* words */}
      <div className="container-x relative pb-40 pt-[12rem] sm:pb-48 sm:pt-[12.5rem] lg:min-h-[max(90svh,40rem)] lg:pb-48 lg:pt-[13.5rem]">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7, ease: EASE_OUT }}
          className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.3em] text-white/90 sm:text-xs"
        >
          {PAGES.home.hero.kicker.split('•').map((w, k) => (
            <span key={k}>
              {k > 0 && <span aria-hidden>• </span>}
              {w.trim()}
            </span>
          ))}
          <span className="h-px w-16 bg-gradient-to-r from-brand to-brand/40 sm:w-36" aria-hidden />
        </motion.p>

        <h1 className="mt-4 font-serif text-[3rem] font-normal leading-[1.12] sm:text-[4.2rem] xl:text-[5.3rem]" aria-label={lines.join(' ')}>
          {lines.map((l, k) => (
            <span key={l} className="block overflow-hidden pb-[0.06em]" aria-hidden>
              <motion.span
                className={`block ${k === 1 ? 'text-[1.08em] font-semibold italic text-brand' : ''}`}
                initial={{ y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ delay: 0.45 + k * 0.12, duration: 1, ease: EASE_OUT }}
              >
                {l}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8, ease: EASE_OUT }}
          className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-white/90 sm:text-[17px]"
        >
          {PAGES.home.hero.text}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05, duration: 0.8, ease: EASE_OUT }}
          className="mt-8 flex flex-wrap items-center gap-4"
        >
          <Link to="/menu" className="btn-primary !px-8 !py-3.5 text-[15px] shadow-[0_16px_30px_-12px_rgb(var(--brand)/0.8)]">
            Explore Our Menu <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={watch}
            className="inline-flex items-center gap-3 rounded-full border-2 border-brand bg-black/10 py-2 pl-2.5 pr-6 text-[15px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-brand/20"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#1c1816]">
              <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
            </span>
            Watch Our Story
          </button>
        </motion.div>
      </div>

      {/* slim video controls, just above the bottom edge */}
      <div className="container-x absolute inset-x-0 flex items-center gap-4 text-white" style={{ bottom: 'clamp(3.6rem, 7.7vw, 8.5rem)' }}>
        <button type="button" onClick={toggle} aria-label={playing ? 'Pause video' : 'Play video'} className="grid h-9 w-9 shrink-0 place-items-center rounded-full transition hover:bg-white/15">
          {playing ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white" />}
        </button>
        <span className="shrink-0 text-xs tabular-nums text-white/90">
          {fmt(time)} / {fmt(dur)}
        </span>
        <input
          type="range"
          min={0}
          max={1000}
          value={dur ? Math.round((time / dur) * 1000) : 0}
          onChange={seek}
          aria-label="Video position"
          className="video-range h-[3px] min-w-0 flex-1 cursor-pointer"
          style={{ ['--p' as string]: `${dur ? (time / dur) * 100 : 0}%` }}
        />
        <button type="button" onClick={mute} aria-label={isMuted ? 'Turn sound on' : 'Mute'} className="grid h-9 w-9 shrink-0 place-items-center rounded-full transition hover:bg-white/15">
          {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        <button type="button" onClick={full} aria-label="Full screen" className="hidden h-9 w-9 shrink-0 place-items-center rounded-full transition hover:bg-white/15 sm:grid">
          <Maximize className="h-5 w-5" />
        </button>
      </div>

    </section>
  );
}
