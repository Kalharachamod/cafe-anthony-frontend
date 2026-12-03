import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Heart, Leaf, X } from 'lucide-react';
import type { Dish } from '../data/site';
import { CATEGORIES, SITE } from '../data/site';
import { SpiceMeter } from './Effects';
import { Burst } from './Motion';

const EASE = [0.23, 1, 0.32, 1] as const;

const PAGE_PHOTO = /^\/images\/(home|about-us|our-journey|menu|event-catering|contact-us)\/[^/]+$/;
/** page-folder photos that only have the normal and -sm files */
const SD_ONLY = new Set(['home_SocialShare_img1', 'aboutUs_OurStory_img1', 'aboutUs_Team_img1', 'aboutUs_Team_img2', 'aboutUs_Team_img3', 'contactUs_ContactInfo_img1']);

/** Responsive WebP image using the -sm variant on small screens. */
export function Img({
  src,
  alt,
  className = '',
  sizes = '(max-width: 768px) 100vw, 50vw',
  eager = false,
  // photos in the page folders (public/images/home, about-us, ...) also have -2k and -4k files, except the few in SD_ONLY
  hd = PAGE_PHOTO.test(src) && !SD_ONLY.has(src.slice(src.lastIndexOf('/') + 1)),
  style,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  eager?: boolean;
  /** the photo also has -2k (2560w) and -4k (3840w) files for big and high-density screens */
  hd?: boolean;
  style?: CSSProperties;
}) {
  return (
    <img
      src={`${src}.webp`}
      srcSet={`${src}-sm.webp 640w, ${src}.webp 1400w${hd ? `, ${src}-2k.webp 2560w, ${src}-4k.webp 3840w` : ''}`}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
      style={style}
    />
  );
}

const catLabel = (c: string) => CATEGORIES.find((x) => x.id === c)?.label ?? c;

/** Editorial dish card: tall photo, serif name, quiet meta line. */
export function DishCard({ dish, onOpen, index = 0 }: { dish: Dish; onOpen: (d: Dish) => void; index?: number }) {
  const [fav, setFav] = useState(false);
  const [burst, setBurst] = useState(0);
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
      transition={{ duration: 0.8, delay: (index % 6) * 0.06, ease: EASE }}
      className="group relative"
    >
      <button type="button" onClick={() => onOpen(dish)} className="block w-full text-left" aria-label={`View ${dish.name}`} data-cursor="View">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface">
          <Img
            src={dish.image!}
            alt={dish.name}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="h-full w-full object-cover transition-transform duration-[1.2s] [transition-timing-function:cubic-bezier(.23,1,.32,1)] group-hover:scale-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
            {dish.tag && (
              <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#18130f] backdrop-blur">{dish.tag}</span>
            )}
            {dish.veg && (
              <span className="inline-flex items-center gap-1 rounded-full bg-leaf px-2.5 py-1 text-[11px] font-semibold text-white">
                <Leaf className="h-3 w-3" /> Veg
              </span>
            )}
          </div>
        </div>
        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">{catLabel(dish.category)}</p>
            <h3 className="mt-1.5 text-[1.75rem] leading-tight transition-colors duration-300 group-hover:text-brand">{dish.name}</h3>
          </div>
          <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/15 transition-all duration-500 group-hover:rotate-45 group-hover:border-brand group-hover:bg-brand group-hover:text-on-brand">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 line-clamp-2 max-w-[34ch] text-sm leading-relaxed text-muted">{dish.description}</p>
        <div className="mt-3 flex items-center gap-3 text-sm">
          <SpiceMeter level={dish.spice} />
          {dish.price && <span className="font-semibold text-brand">{dish.price}</span>}
        </div>
      </button>
      <button
        type="button"
        onClick={() => {
          if (!fav) setBurst(Date.now());
          setFav((f) => !f);
        }}
        aria-label={fav ? `Remove ${dish.name} from favourites` : `Add ${dish.name} to favourites`}
        aria-pressed={fav}
        className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-black/35 text-white backdrop-blur-md transition-transform duration-200 hover:scale-110 active:scale-90"
      >
        <motion.span key={String(fav)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }}>
          <Heart className={`h-[18px] w-[18px] ${fav ? 'fill-brand text-brand' : ''}`} />
        </motion.span>
        <Burst fire={burst} />
      </button>
    </motion.article>
  );
}

/** Full dish detail sheet. */
export function DishModal({ dish, onClose }: { dish: Dish | null; onClose: () => void }) {
  useEffect(() => {
    if (!dish) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [dish, onClose]);

  // portal to <body> so the dialog sits above the footer (pages use `isolate`); nothing when pre-rendering
  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>
      {dish && (
        <motion.div
          className="safe-overlay fixed inset-0 z-[90] grid place-items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          data-lenis-prevent
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={dish.name}
            className={`relative max-h-[90vh] w-full supports-[height:100dvh]:max-h-[90dvh] overflow-hidden overflow-y-auto rounded-3xl bg-bg shadow-2xl ${dish.image ? 'max-w-5xl md:grid md:grid-cols-2' : 'max-w-xl'}`}
            initial={{ y: 60, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            {/* phones: photo above the words as plain blocks. A grid here squeezes the photo's row on short
                screens, and the photo then covers the words below it. */}
            {dish.image && <motion.div
              className="relative aspect-[4/3] overflow-hidden md:aspect-auto"
              initial={{ clipPath: 'inset(0 0 100% 0)' }}
              animate={{ clipPath: 'inset(0 0 0% 0)' }}
              transition={{ duration: 0.9, delay: 0.1, ease: [0.77, 0, 0.175, 1] }}
            >
              <Img src={dish.image} alt={dish.name} eager className="absolute inset-0 h-full w-full object-cover md:static" />
            </motion.div>}
            <div className="flex flex-col p-7 sm:p-10">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-black/40 text-white backdrop-blur transition hover:rotate-90 hover:bg-brand"
              >
                <X className="h-5 w-5" />
              </button>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
                {catLabel(dish.category)}
                {dish.tag && <span className="text-brand"> · {dish.tag}</span>}
              </p>
              <h3 className="mt-3 text-5xl leading-[0.95] sm:text-6xl">{dish.name}</h3>
              {dish.price && <p className="mt-3 text-2xl text-brand">{dish.price}</p>}
              <p className="mt-6 leading-relaxed text-muted">{dish.description}</p>
              <dl className="mt-8 grid grid-cols-2 border-y border-ink/10 text-sm">
                <div className="border-r border-ink/10 py-4 pr-4">
                  <dt className="text-[11px] uppercase tracking-[0.2em] text-muted">Heat</dt>
                  <dd className="mt-1.5">
                    <SpiceMeter level={dish.spice} />
                  </dd>
                </div>
                <div className="py-4 pl-4">
                  <dt className="text-[11px] uppercase tracking-[0.2em] text-muted">Diet</dt>
                  <dd className="mt-1.5 font-semibold">{dish.diet?.length ? dish.diet.map((t) => t.replace('-', ' ')).join(', ') : '—'}</dd>
                </div>
              </dl>
              <a href={SITE.phoneHref} className="btn-primary mt-auto w-full justify-between !mt-10 !py-4">
                Call to order · {SITE.phone} <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
