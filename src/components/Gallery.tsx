import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { GalleryPhoto } from '../data/about';
import { Img } from './Dish';
import { EASE_OUT } from './Motion';
import { reveal } from './ui';

/** A photo shown in the larger view. */
export type ViewerPhoto = { src: string; alt: string; caption?: string };

/**
 * Larger view of a set of photos (About gallery, catering slideshow): arrow buttons,
 * arrow keys, swipe on phones, Esc or ✕ to close. `open` is the index shown, or null.
 */
export function PhotoViewer({ photos, open, onChange }: { photos: ViewerPhoto[]; open: number | null; onChange: (i: number | null) => void }) {
  const [dir, setDir] = useState(0);
  const go = (d: number) => {
    setDir(d);
    if (open != null) onChange((open + d + photos.length) % photos.length);
  };
  // closed: the next photo opened fades in instead of sliding
  useEffect(() => {
    if (open == null) setDir(0);
  }, [open]);

  useEffect(() => {
    if (open == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onChange(null);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
  };

  const p = open == null ? null : photos[open];
  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>
      {p && (
        <motion.div className="safe-overlay fixed inset-0 z-[90] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} data-lenis-prevent>
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" onClick={() => onChange(null)} />
          <div role="dialog" aria-modal="true" aria-label="Photo gallery" className="relative w-full max-w-5xl">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#1c1410] sm:aspect-[16/10]">
              <AnimatePresence initial={false} mode="popLayout" custom={dir}>
                <motion.figure
                  key={p.src}
                  className="absolute inset-0 cursor-grab active:cursor-grabbing"
                  initial={{ x: dir > 0 ? '100%' : dir < 0 ? '-100%' : 0, opacity: dir ? 1 : 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: dir > 0 ? '-100%' : '100%' }}
                  transition={{ duration: 0.5, ease: EASE_OUT }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={onDragEnd}
                >
                  {/* the same photo, blurred, fills the space around it instead of black bars (small file: it is blurred anyway) */}
                  <img src={`${p.src}-sm.webp`} alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full scale-110 select-none object-cover opacity-80 blur-2xl brightness-75" />
                  <Img src={p.src} alt={p.alt} eager sizes="(max-width: 1100px) 100vw, 1024px" className="pointer-events-none relative h-full w-full select-none object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.45)]" />
                </motion.figure>
              </AnimatePresence>
            </div>
            <div className="mt-3 flex items-center justify-between gap-4 text-white">
              <p className="text-sm">
                <span className="font-semibold">{p.caption ?? p.alt}</span>
                <span className="ml-2 text-white/60">
                  {open! + 1} / {photos.length}
                </span>
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="grid h-11 w-11 place-items-center rounded-full bg-white/90 text-[#1c1816] transition hover:bg-white">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next photo" className="grid h-11 w-11 place-items-center rounded-full bg-[#f56424] text-white transition hover:brightness-110">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label="Close"
              autoFocus
              className="absolute -top-3 right-0 grid h-10 w-10 -translate-y-full place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-[#f56424]"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="sr-only" aria-live="polite">
              Photo {open! + 1} of {photos.length}: {p.alt}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/**
 * Photo grid; tapping a photo opens the larger view.
 */
export default function Gallery({ photos, note }: { photos: GalleryPhoto[]; note?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {photos.map((ph, k) => (
          <motion.li key={ph.src} {...reveal(0.05 + (k % 3) * 0.08)} className={k === 0 ? 'lg:col-span-2 lg:row-span-2' : ''}>
            <button
              type="button"
              onClick={() => {
                setOpen(k);
              }}
              aria-label={`Open photo: ${ph.alt}`}
              className={`group relative block h-full w-full overflow-hidden ${k === 0 ? 'aspect-[4/3] lg:aspect-auto' : 'aspect-[4/3]'} rounded-[1.5rem] shadow-[0_30px_60px_-36px_rgba(120,50,10,0.6)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/40`}
            >
              <Img src={ph.src} alt="" sizes={k === 0 ? '(max-width: 1024px) 50vw, 800px' : '(max-width: 1024px) 50vw, 400px'} className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
              {ph.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-4 pb-3 pt-10 text-left text-sm font-semibold text-white">{ph.caption}</span>
              )}
              <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/85 text-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden>
                <Expand className="h-4 w-4" />
              </span>
            </button>
          </motion.li>
        ))}
      </ul>
      {note && <p className="mt-3 text-center text-xs text-muted">{note}</p>}

      <PhotoViewer photos={photos} open={open} onChange={setOpen} />
    </>
  );
}
