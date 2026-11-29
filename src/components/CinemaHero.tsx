import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { EASE_OUT } from './Motion';
import { PAGES } from '../data/pages';
import { HeroCurves, HeroShade } from './HeroFrame';
import { SRC, saveData, useVideoControls } from './VideoStory';
import { Img } from './Dish';

/** backup photo: hidden normally, covers the film only when it can't play (failed, slow connection, data saver) */
const BACKUP = '/images/home/home_Hero_img1';
/** how long the film may take to start before the photo covers it */
const START_MS = 3000;
/** how long the film may sit buffering before the photo covers it */
const STALL_MS = 2500;

/* ----------------------------------------------------------------
   Home hero, drawn from the approved mockup:
   - a cream curve across the top-left that the header sits on,
     sweeping up to the top edge on the right
   - the cafe's ad playing full width behind the words
   - kicker, three-line headline, two-line intro, two buttons
   - a sound button near the bottom (pause is there for keyboard users)
   - bottom edge flat on the left, curving up on the right with an
     orange swoosh
   Browsers only let a video start silent, so the sound comes on at the
   visitor's first tap, click or key press (while the video is on screen),
   unless they have used the sound button themselves. A backup photo stays
   hidden while the film plays, and covers it only when the film fails, is
   slow to start or keeps buffering (or in data-saver mode). It stays still for
   reduced motion (1.9).
---------------------------------------------------------------- */

export default function CinemaHero() {
  const { video, reduce, playing, setPlaying, toggle } = useVideoControls();
  // browsers start it silent; see the effect below for turning sound on
  const [isMuted, setIsMuted] = useState(true);
  /** the visitor used the sound button: never change the sound for them again */
  const chose = useRef(false);
  /** the film can't play right now: the backup photo covers it */
  const [backup, setBackup] = useState(false);

  // Backup photo. Normally only the film shows. The photo covers it when the film
  // fails, takes too long to start or stops to buffer, and goes away again once it
  // plays. A failed film is tried again (sooner when the connection comes back).
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let stallTimer: number | undefined;
    let retryTimer: number | undefined;
    let tries = 0;
    const coverAfter = (ms: number) => {
      clearTimeout(stallTimer);
      stallTimer = window.setTimeout(() => setBackup(true), ms);
    };
    const retry = () => {
      if (!navigator.onLine) return; // 'online' below tries again
      v.load();
      if (!reduce && !saveData()) v.play().catch(() => {});
    };
    const onPlaying = () => {
      clearTimeout(stallTimer);
      setBackup(false);
    };
    const onWaiting = () => coverAfter(STALL_MS);
    const onError = () => {
      clearTimeout(stallTimer);
      setBackup(true);
      if (tries < 3) retryTimer = window.setTimeout(retry, 15_000 * ++tries);
    };
    const onOnline = () => {
      if (v.error || v.readyState < 3) retry();
    };
    v.addEventListener('playing', onPlaying);
    v.addEventListener('waiting', onWaiting);
    v.addEventListener('error', onError);
    window.addEventListener('online', onOnline);
    if (v.error) onError();
    else if (reduce || saveData()) setBackup(true); // the film doesn't autoplay for them
    else if (v.paused || v.readyState < 3) coverAfter(START_MS); // not playing yet: give it a moment
    return () => {
      clearTimeout(stallTimer);
      clearTimeout(retryTimer);
      v.removeEventListener('playing', onPlaying);
      v.removeEventListener('waiting', onWaiting);
      v.removeEventListener('error', onError);
      window.removeEventListener('online', onOnline);
    };
  }, [video, reduce]);

  // Sound on at the first interaction. Browsers block sound until the visitor
  // has tapped, clicked or pressed a key, so this is the earliest it can start.
  useEffect(() => {
    if (reduce) return;
    const events = ['pointerdown', 'keydown'] as const;
    const stop = () => events.forEach((e) => window.removeEventListener(e, onFirst, true));
    function onFirst(e: Event) {
      const v = video.current;
      // the sound / play buttons handle themselves
      if (!v || chose.current || (e.target as Element | null)?.closest?.('[data-hero-controls]')) return stop();
      stop();
      const r = v.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= window.innerHeight) return; // scrolled away: stay quiet
      v.muted = false;
      if (v.paused) v.play().catch(() => {});
      setIsMuted(false);
    }
    events.forEach((e) => window.addEventListener(e, onFirst, true));
    return stop;
  }, [video, reduce]);

  const mute = () => {
    const v = video.current;
    if (!v) return;
    chose.current = true;
    v.muted = !v.muted;
    if (!v.muted && v.paused) v.play().catch(() => {});
    setIsMuted(v.muted);
  };
  /** "Watch Our Story": play the ad from the start with sound */
  const watch = () => {
    const v = video.current;
    if (!v) return;
    v.currentTime = 0;
    chose.current = true;
    v.muted = false;
    setIsMuted(false);
    if (v.error) v.load(); // it failed earlier: try again now the visitor asks for it
    v.play().catch(() => {});
  };

  // headline, kicker and intro are edited in the admin under Pages > Home page
  const lines = PAGES.home.hero.lines;

  return (
    <section className="relative isolate overflow-hidden bg-[#1a0e09] text-white" aria-label="Welcome">
      {/* the film */}
      <video
        ref={video}
        src={SRC}
        muted
        loop
        playsInline
        preload={reduce ? 'none' : 'auto'}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        aria-label="Cafe Anthony: our food story (video)"
      />
      {/* backup photo over the film: invisible unless the film can't play (loaded early so it's ready offline) */}
      <Img
        src={BACKUP}
        alt=""
        eager
        sizes="100vw"
        className={`absolute inset-0 -z-20 h-full w-full object-cover object-[72%_center] transition-opacity duration-700 ${backup ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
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

      {/* slim video controls, just above the bottom edge (hidden while the backup photo covers the film) */}
      <div data-hero-controls className={`container-x absolute inset-x-0 items-center gap-4 text-white ${backup ? 'hidden' : 'flex'}`} style={{ bottom: 'clamp(3.6rem, 7.7vw, 8.5rem)' }}>
        {/* pause stays for keyboard users only (WCAG 2.2.2): hidden until it gets keyboard focus */}
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? 'Pause video' : 'Play video'}
          className="sr-only shrink-0 place-items-center rounded-full bg-black/40 transition focus:not-sr-only focus:grid focus:h-9 focus:w-9 hover:bg-white/15"
        >
          {playing ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white" />}
        </button>
        <span className="flex-1" aria-hidden />
        <button
          type="button"
          onClick={mute}
          aria-label={isMuted ? 'Turn sound on' : 'Mute'}
          className={`flex h-9 shrink-0 items-center justify-center gap-2 rounded-full transition hover:bg-white/15 ${isMuted ? 'bg-white/15 px-3 ring-1 ring-white/40 backdrop-blur-sm' : 'w-9'}`}
        >
          {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          {isMuted && <span className="text-xs font-semibold">Tap for sound</span>}
        </button>
      </div>

    </section>
  );
}
