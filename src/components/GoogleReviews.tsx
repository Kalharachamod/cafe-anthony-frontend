import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronsRight, PencilLine, Quote, Star } from 'lucide-react';
import { SITE } from '../data/site';
import { GOOGLE_REVIEWS, GOOGLE_SUMMARY } from '../data/reviews';
import { popCls, useSnapRow } from '../hooks/useSnapRow';
import { SectionTitle, reveal } from './ui';

/* ----------------------------------------------------------------
   Home "Google reviews" section.

   Live reviews come straight from Google (Maps JavaScript API, Places
   library) once these are set (in .env.local, or on the host):
     VITE_GOOGLE_MAPS_KEY   a browser key from the cafe's Google Cloud
                            account (Maps JavaScript API + Places API (New)
                            enabled, restricted to the website's address)
     VITE_GOOGLE_PLACE_ID   Cafe Anthony's Google place ID
   Google then supplies the star rating, the number of reviews and up to
   5 reviews (Google chooses which). They are shown with Google's
   attribution, as Google requires, and never stored or edited here.

   Without them (or offline, or if Google can't be reached) it shows the
   rating and reviews copied by hand from Google Maps in src/data/reviews.ts,
   with buttons to read all reviews on Google Maps (and to write one when the
   place ID is set). If that list is empty too, a short invitation shows.
   Nothing here is made up: no rating or review text is ever shown
   unless it comes from Google.
---------------------------------------------------------------- */

const KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY as string | undefined;
const PLACE_ID = import.meta.env.VITE_GOOGLE_PLACE_ID as string | undefined;

type Review = { author: string; photo?: string; profile?: string; rating: number; when?: string; text: string; partial?: boolean };
type Info = { rating?: number; count?: number; url?: string; asOf?: string; reviews: Review[] };

/** copied from Google Maps by hand (src/data/reviews.ts): shown until live data arrives */
const COPIED: Info = { rating: GOOGLE_SUMMARY.rating, count: GOOGLE_SUMMARY.count, asOf: GOOGLE_SUMMARY.asOf, reviews: GOOGLE_REVIEWS };

/** load Google's Maps script once, and return its Places library */
let mapsReady: Promise<any> | null = null; // eslint-disable-line @typescript-eslint/no-explicit-any
function loadPlaces() {
  if (!mapsReady) {
    mapsReady = new Promise((resolve, reject) => {
      const w = window as any; // eslint-disable-line @typescript-eslint/no-explicit-any
      w.__caMapsReady = () => w.google.maps.importLibrary('places').then(resolve, reject);
      const s = document.createElement('script');
      s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY!)}&v=weekly&loading=async&callback=__caMapsReady`;
      s.async = true;
      s.onerror = () => reject(new Error('Google Maps could not be loaded'));
      document.head.appendChild(s);
    });
  }
  return mapsReady;
}

async function fetchReviews(): Promise<Info> {
  const { Place } = await loadPlaces();
  const place = new Place({ id: PLACE_ID });
  await place.fetchFields({ fields: ['rating', 'userRatingCount', 'reviews', 'googleMapsURI'] });
  return {
    rating: place.rating ?? undefined,
    count: place.userRatingCount ?? undefined,
    url: place.googleMapsURI ?? undefined,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    reviews: (place.reviews ?? []).map((r: any) => ({
      author: r.authorAttribution?.displayName ?? 'Google user',
      photo: r.authorAttribution?.photoURI ?? undefined,
      profile: r.authorAttribution?.uri ?? undefined,
      rating: r.rating ?? 0,
      when: r.relativePublishTimeDescription ?? undefined,
      text: typeof r.text === 'string' ? r.text : (r.text?.text ?? ''),
    })),
  };
}

/** gold stars; they pop in one by one when they first come into view (after `delay` seconds) */
function Stars({ value, className = 'h-4 w-4', delay = 0 }: { value: number; className?: string; delay?: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <motion.span
          key={n}
          className="inline-flex"
          initial={{ scale: 0, rotate: -60, opacity: 0 }}
          whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 420, damping: 14, delay: delay + n * 0.08 }}
        >
          <Star className={`${className} ${value >= n - 0.5 ? 'fill-[#f5a623] text-[#f5a623]' : 'fill-ink/10 text-ink/15'}`} aria-hidden />
        </motion.span>
      ))}
    </span>
  );
}

/** the rating counts up from 0.0 when the badge comes into view */
function CountUp({ to }: { to: number }) {
  const el = useRef<HTMLSpanElement>(null);
  const seen = useInView(el, { once: true });
  const still = useReducedMotion();
  const [v, setV] = useState(still ? to : 0);
  useEffect(() => {
    if (!seen) return;
    if (still) return setV(to);
    const c = animate(0, to, { duration: 1.4, ease: [0.22, 1, 0.36, 1], onUpdate: setV });
    return () => c.stop();
  }, [seen, to, still]);
  return <span ref={el}>{v.toFixed(1)}</span>;
}

/** devices with a mouse: the card tilts gently towards the pointer */
const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
function tilt(e: React.MouseEvent<HTMLDivElement>) {
  if (!canHover() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = e.currentTarget;
  const r = c.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5; // -0.5 … 0.5
  const y = (e.clientY - r.top) / r.height - 0.5;
  c.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg)`;
  c.style.setProperty('--shine-x', `${Math.round((x + 0.5) * 100)}%`);
}
function untilt(e: React.MouseEvent<HTMLDivElement>) {
  e.currentTarget.style.transform = '';
}

/** Google "G" mark, shown with "Google" as the attribution Google asks for */
function GoogleG({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/** warm initial badges, one colour per reviewer (picked from the name) */
const AVATARS = ['from-[#f56424] to-[#ff9a4d]', 'from-[#7a2e14] to-[#b4532a]', 'from-[#d9822b] to-[#f2b25c]', 'from-[#9c3d1c] to-[#e0703a]'];
const avatar = (name: string) => AVATARS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATARS.length];

export default function GoogleReviews() {
  const live = !!(KEY && PLACE_ID);
  const box = useRef<HTMLElement>(null);
  const [info, setInfo] = useState<Info | null>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'failed'>('idle');
  const { ref: row, active, swiped, onScroll, go } = useSnapRow<HTMLUListElement>();

  // only load Google's script when the section is about to come on screen
  useEffect(() => {
    if (!live || !box.current || state !== 'idle') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (!navigator.onLine) return setState('failed');
        setState('loading');
        fetchReviews()
          .then((d) => {
            setInfo(d);
            setState('done');
          })
          .catch(() => setState('failed'));
      },
      { rootMargin: '400px 0px' },
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, [live, state]);

  // live Google data when it has arrived, otherwise the copied rating and reviews
  const shown: Info | null = info && info.reviews.length ? info : COPIED.reviews.length || COPIED.rating != null ? COPIED : info;
  const mapsUrl = info?.url ?? SITE.mapsLink;
  const writeUrl = PLACE_ID ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(PLACE_ID)}` : null;
  const reviews = (shown?.reviews ?? []).filter((r) => r.text.trim());
  const few = reviews.length < 3; // centre one or two cards instead of a part-filled grid

  const buttons = (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <a href={mapsUrl} target="_blank" rel="noreferrer" className="btn-primary !px-6 !py-3 text-sm">
        Read our Google reviews <ArrowUpRight className="h-4 w-4" />
      </a>
      {writeUrl && (
        <a href={writeUrl} target="_blank" rel="noreferrer" className="btn border border-ink/15 !px-5 !py-3 text-sm hover:border-brand hover:text-brand">
          <PencilLine className="h-4 w-4" /> Write a review
        </a>
      )}
    </div>
  );

  return (
    <section ref={box} className="relative isolate overflow-hidden bg-bg py-16 sm:py-20" aria-labelledby="reviews-h">
      {/* soft warm band and glow behind the section */}
      <span className="absolute inset-x-0 top-[22%] -z-10 h-[62%] bg-gradient-to-b from-[#fde7d6]/0 via-[#fde3cf]/70 to-[#fde7d6]/0" aria-hidden />
      <span className="absolute left-1/2 top-[38%] -z-10 h-72 w-[60rem] max-w-[140vw] -translate-x-1/2 rounded-full bg-brand/10 blur-3xl" aria-hidden />
      <div className="container-x">
        <SectionTitle id="reviews-h" sub="What our guests say about us on Google.">
          Guest Reviews
        </SectionTitle>

        {/* rating summary badge */}
        {shown?.rating != null && (
          <motion.div {...reveal()} className="mt-7 flex justify-center">
            <div className="flex items-center gap-3 rounded-full bg-white/85 py-2.5 pl-2.5 pr-5 shadow-[0_20px_40px_-26px_rgba(120,50,10,0.6)] ring-1 ring-white sm:gap-4 sm:pr-6">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white shadow-[0_6px_14px_-6px_rgba(0,0,0,0.3)] ring-1 ring-ink/5 sm:h-12 sm:w-12">
                <GoogleG className="h-6 w-6" />
              </span>
              <span className="font-serif text-[2.2rem] font-bold leading-none sm:text-[2.4rem]"><CountUp to={shown.rating} /></span>
              <span className="flex flex-col gap-1">
                <Stars value={shown.rating} className="h-[17px] w-[17px]" delay={0.5} />
                {shown.count != null && (
                  <span className="text-[12px] font-medium text-muted">
                    {shown.count.toLocaleString('en-AU')} Google reviews
                    {shown.asOf && <span className="hidden sm:inline"> · {shown.asOf}</span>}
                  </span>
                )}
              </span>
            </div>
          </motion.div>
        )}

        {/* live reviews: three across on desktop, a swipeable row on phones */}
        {reviews.length > 0 ? (
          <>
            <ul
              ref={row}
              onScroll={onScroll}
              className={`-mx-[var(--cx-pad)] mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-8 pt-3 [scrollbar-width:none] items-start md:mx-auto md:max-w-6xl md:items-stretch md:gap-5 md:overflow-visible md:p-0 [&::-webkit-scrollbar]:hidden ${
                few ? 'md:justify-center' : reviews.length % 4 === 0 ? 'md:grid md:grid-cols-2 lg:grid-cols-4' : 'md:grid md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {reviews.map((r, k) => (
                <motion.li
                  key={r.author + k}
                  initial={{ opacity: 0, y: 70, rotate: k % 2 ? 4 : -4, scale: 0.9 }}
                  whileInView={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                  viewport={{ once: true, margin: '-60px 0px' }}
                  transition={{ type: 'spring', stiffness: 90, damping: 15, delay: k * 0.14 }}
                  className={`group flex w-[80%] shrink-0 snap-center first:ml-[10%] last:mr-[10%] md:first:ml-0 md:last:mr-0 ${few ? 'md:w-[24rem]' : 'md:w-auto'} ${popCls(k === active)}`}
                >
                  {/* the card; on devices with a mouse it lifts, grows a touch and glows on hover */}
                  <div onMouseMove={tilt} onMouseLeave={untilt} className="relative flex w-full flex-col overflow-hidden rounded-[1.6rem] bg-white/90 p-6 shadow-[0_28px_55px_-32px_rgba(120,50,10,0.55)] ring-1 ring-white transition-[translate,scale,box-shadow,transform] duration-500 [transform-style:preserve-3d] will-change-transform ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none [@media(hover:hover)]:group-hover:[translate:0_-0.5rem] [@media(hover:hover)]:group-hover:[scale:1.025] [@media(hover:hover)]:group-hover:shadow-[0_40px_70px_-30px_rgba(200,80,20,0.55),0_0_0_1.5px_rgb(var(--brand)/0.35)]">
                  {/* light shine that follows the pointer on hover */}
                  <span
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 [@media(hover:hover)]:group-hover:opacity-100"
                    style={{ background: 'radial-gradient(circle at var(--shine-x, 50%) 0%, rgba(255,255,255,0.85), rgba(255,200,160,0.18) 35%, transparent 65%)' }}
                    aria-hidden
                  />
                  {/* orange accent along the top, and a big soft quote mark in the bottom corner */}
                  <span className="absolute inset-x-6 top-0 h-[3px] rounded-b-full bg-gradient-to-r from-brand to-[#ffb07a] transition-all duration-500 [@media(hover:hover)]:group-hover:inset-x-0 [@media(hover:hover)]:group-hover:h-1" aria-hidden />
                  <Quote className="absolute -bottom-2 -right-1 h-20 w-20 animate-[quote-float_5s_ease-in-out_infinite] fill-brand/[0.07] text-transparent transition-all duration-500 motion-reduce:animate-none [@media(hover:hover)]:group-hover:-rotate-6 [@media(hover:hover)]:group-hover:fill-brand/[0.16]" aria-hidden />

                  <div className="relative flex items-center gap-3">
                    {r.photo ? (
                      <img src={r.photo} alt="" referrerPolicy="no-referrer" loading="lazy" className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-white" />
                    ) : (
                      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br ${avatar(r.author)} text-[17px] font-bold text-white shadow-[0_8px_16px_-8px_rgba(160,60,10,0.7)] transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-110`}>
                        {r.author.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      {r.profile ? (
                        <a href={r.profile} target="_blank" rel="noreferrer" className="block font-semibold leading-snug hover:text-brand">
                          {r.author}
                        </a>
                      ) : (
                        <span className="block font-semibold leading-snug">{r.author}</span>
                      )}
                      {r.when && <span className="block text-xs text-muted">{r.when}</span>}
                    </span>
                    <GoogleG className="h-5 w-5 shrink-0 transition-transform duration-500 [@media(hover:hover)]:group-hover:rotate-[20deg]" />
                  </div>
                  <span className="relative mt-4">
                    <Stars value={r.rating} delay={0.35 + k * 0.14} />
                  </span>
                  <p className="relative mt-3 pb-4 text-[14.5px] leading-[1.7] text-ink/80">{r.text}</p>
                  {r.partial && (
                    <a href={mapsUrl} target="_blank" rel="noreferrer" className="relative mt-3 inline-flex w-fit items-center gap-1 text-[13px] font-semibold text-brand hover:underline">
                      Read more on Google <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  </div>
                </motion.li>
              ))}
            </ul>
            {reviews.length > 1 && (
              <div className="-mt-2 flex flex-col items-center gap-3 md:hidden">
                <div className="flex items-center gap-2">
                  {reviews.map((r, k) => (
                    <button
                      key={r.author + k}
                      type="button"
                      onClick={() => go(k)}
                      aria-label={`Show review by ${r.author}`}
                      aria-current={k === active}
                      className={`h-2.5 rounded-full transition-all duration-300 ${k === active ? 'w-7 bg-brand' : 'w-2.5 bg-brand/25 hover:bg-brand/50'}`}
                    />
                  ))}
                </div>
                <p className={`flex items-center gap-1.5 text-[13px] font-medium text-ink/60 transition-opacity duration-500 ${swiped ? 'opacity-0' : ''}`} aria-hidden>
                  Swipe to see more <ChevronsRight className="h-4 w-4 animate-[nudge-x_1.4s_ease-in-out_infinite] text-brand motion-reduce:animate-none" />
                </p>
              </div>
            )}
            <div className="mt-8 flex flex-col items-center gap-4 lg:mt-12">
              {buttons}
              <p className="flex items-center gap-1.5 text-xs text-muted">
                <GoogleG className="h-3.5 w-3.5" /> Reviews from Google
              </p>
            </div>
          </>
        ) : (
          // no live reviews (no key yet, offline, or Google unavailable): invite visitors to Google instead
          <motion.div
            {...reveal()}
            className="mx-auto mt-8 flex max-w-2xl flex-col items-center gap-4 rounded-[1.6rem] bg-white/70 px-6 py-8 text-center shadow-[0_24px_50px_-34px_rgba(120,50,10,0.55)] ring-1 ring-white/80"
          >
            <span className="grid h-12 w-12 place-items-center rounded-full bg-brand/10 text-brand">
              <Quote className="h-5 w-5" aria-hidden />
            </span>
            <p className="max-w-md text-[15px] leading-relaxed text-ink/80">
              {state === 'loading' ? 'Loading our latest Google reviews…' : 'Enjoyed your meal? See what our guests are saying about Cafe Anthony on Google.'}
            </p>
            {buttons}
          </motion.div>
        )}
      </div>
    </section>
  );
}
