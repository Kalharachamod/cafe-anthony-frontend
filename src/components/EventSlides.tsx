import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import type { Slide } from '../data/catering';
import { Img } from './Dish';
import { EASE_OUT } from './Motion';
import { PhotoViewer } from './Gallery';
import Garnish from './Garnish';

/**
 * Past-events slideshow: photos and videos mixed. Swipe on phones,
 * arrow keys / buttons on desktop. Videos load only when played and
 * always start muted. Tapping a photo opens it larger (same viewer as
 * the About page gallery); a swipe does not.
 */
export default function EventSlides({ slides }: { slides: Slide[] }) {
  const [[i, dir], set] = useState<[number, number]>([0, 0]);
  const go = (d: number) => set(([v]) => [(v + d + slides.length) % slides.length, d]);
  const s = slides[i];

  // the larger view shows the photos only (videos play in place)
  const photos = slides.filter((x) => x.kind === 'photo').map((x) => ({ src: x.src, alt: x.caption, caption: x.caption }));
  const [view, setView] = useState<number | null>(null);
  /** where the finger or mouse went down: a tap opens the photo, a swipe changes the slide */
  const down = useRef<number | null>(null);
  const openPhoto = (e: React.MouseEvent) => {
    if (s.kind !== 'photo' || down.current == null || Math.abs(e.clientX - down.current) > 8) return;
    setView(photos.findIndex((x) => x.src === s.src));
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Past events"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }}
      className="relative rounded-[2rem] outline-none focus-visible:ring-4 focus-visible:ring-brand/40"
    >
      {/* phones and tablets: a garnish resting on the top-left corner */}
      <Garnish fixed kind="walnuts" className="-left-3 -top-5 z-20 w-14 sm:w-20 lg:hidden" rotate={-8} />
      <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-ink/5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.5)] sm:aspect-[16/9]">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.figure
            key={s.id}
            custom={dir}
            className={`absolute inset-0 active:cursor-grabbing ${s.kind === 'photo' ? 'cursor-zoom-in' : 'cursor-grab'}`}
            initial={{ x: dir >= 0 ? '100%' : '-100%' }}
            animate={{ x: '0%' }}
            exit={{ x: dir >= 0 ? '-100%' : '100%' }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={onDragEnd}
            onPointerDownCapture={(e) => (down.current = e.clientX)}
            onClick={openPhoto}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}: ${s.caption}`}
          >
            {s.kind === 'photo' ? (
              <Img src={s.src} alt={s.caption} sizes="(max-width: 1024px) 100vw, 900px" className="pointer-events-none h-full w-full select-none object-cover" />
            ) : (
              <video controls muted playsInline preload="none" poster={s.poster} className="h-full w-full bg-black object-cover">
                <source src={s.src} />
              </video>
            )}
            <figcaption
              className={`pointer-events-none absolute inset-x-0 px-6 text-white ${
                s.kind === 'video' ? 'top-0 bg-gradient-to-b from-black/70 to-transparent pb-16 pt-12' : 'bottom-0 bg-gradient-to-t from-black/70 to-transparent pb-5 pt-16'
              }`}
            >
              <span className="font-display text-xl font-semibold sm:text-2xl">{s.caption}</span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>

        {s.kind === 'photo' && (
          <button
            type="button"
            onClick={() => setView(photos.findIndex((x) => x.src === s.src))}
            aria-label={`View larger: ${s.caption}`}
            className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-[#f56424]"
          >
            <Expand className="h-4 w-4" />
          </button>
        )}
        <div className={`absolute right-4 flex gap-2 transition-[bottom] duration-500 ${s.kind === 'video' ? 'bottom-16' : 'bottom-4'}`}>
          <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="grid h-11 w-11 place-items-center rounded-full bg-white/90 text-[#1c1816] shadow-lg transition hover:bg-white active:scale-95">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next slide" className="grid h-11 w-11 place-items-center rounded-full bg-[#f56424] text-white shadow-lg transition hover:brightness-110 active:scale-95">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {slides.map((x, k) => (
          <button
            key={x.id}
            type="button"
            onClick={() => set([k, k > i ? 1 : -1])}
            aria-label={`Go to slide ${k + 1}`}
            aria-current={k === i ? 'true' : undefined}
            className={`tap-dot h-2 rounded-full transition-all duration-500 ${k === i ? 'w-7 bg-brand' : 'w-2 bg-ink/25 hover:bg-ink/50'}`}
          />
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Slide {i + 1} of {slides.length}: {s.caption}
      </p>
      <PhotoViewer photos={photos} open={view} onChange={setView} />
    </div>
  );
}
