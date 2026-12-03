import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, Coffee, Moon, Sun, Sunrise, X, type LucideIcon } from 'lucide-react';
import { DAY_NAMES, HOURS, MEALS, WEEKLY_SPECIALS, type Special } from '../data/site';
import { adelaideNow, fmtHour } from '../hooks/useOpenStatus';
import { EASE_OUT } from './Motion';

/* ----------------------------------------------------------------
   Small welcome pop-up, shown every time the site is opened or refreshed.
   It follows the day in Adelaide (meal times: MEALS in data/site.ts):
   - a message that fits the time, with the meal times in the words
   - after closing and on closed days: tomorrow's weekly special
   Each moment has a few lines; one is picked at random each time it opens.
   The button goes to the take-away menu. Not shown when the visitor opens the
   take-away menu itself, or an admin draft preview.
---------------------------------------------------------------- */

const DELAY_MS = 1200;
type MealId = (typeof MEALS)[number]['id'];

type Line = { eyebrow: string; title: string; accent: string };
type Moment = {
  icon: LucideIcon;
  line: Line;
  text: string;
  tomorrow?: { day: string; closed: boolean; special?: Special };
};

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

const LINES: Record<'early' | 'breakfast' | 'lunch' | 'between' | 'dinner' | 'late' | 'closed', Line[]> = {
  early: [
    { eyebrow: 'Early riser', title: 'The pans are', accent: 'warming up.' },
    { eyebrow: 'Rise and shine', title: 'The kettle is on,', accent: 'the kitchen is waking.' },
  ],
  breakfast: [
    { eyebrow: 'Good morning', title: 'Rise and dine.', accent: 'Breakfast is on.' },
    { eyebrow: 'Good morning', title: 'Start the day', accent: 'the delicious way.' },
    { eyebrow: 'Morning, sunshine', title: 'Good mornings', accent: 'start with good food.' },
  ],
  lunch: [
    { eyebrow: "Lunch o'clock", title: 'Hungry by noon?', accent: 'Lunch is on.' },
    { eyebrow: "Lunch o'clock", title: 'Your lunch break', accent: 'just got better.' },
    { eyebrow: 'Midday cravings', title: 'Fuel up.', accent: 'Lunch is served.' },
  ],
  between: [
    { eyebrow: 'Good afternoon', title: 'Dinner is', accent: 'already simmering.' },
    { eyebrow: 'Good afternoon', title: 'Something good', accent: 'is on the stove.' },
  ],
  dinner: [
    { eyebrow: 'Good evening', title: 'Dinner is served,', accent: 'hot from the kitchen.' },
    { eyebrow: 'Good evening', title: 'Skip the cooking.', accent: "We'll do the dishes." },
    { eyebrow: 'Dinner time', title: 'Long day?', accent: 'Let us feed you.' },
  ],
  late: [
    { eyebrow: 'Good night', title: 'The kitchen is resting.', accent: 'Good things are coming.' },
    { eyebrow: 'Good night', title: 'The stoves are cooling.', accent: 'Dream of something tasty.' },
  ],
  closed: [
    { eyebrow: 'Closed today', title: 'Our chef is', accent: 'sharpening the knives.' },
    { eyebrow: 'Day off', title: 'The kitchen rests today,', accent: 'back tomorrow.' },
  ],
};

/** "8–11 AM", "11 AM–3 PM" */
function range(from: number, to: number) {
  const a = fmtHour(from);
  const b = fmtHour(to);
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)}–${b}` : `${a}–${b}`;
}

function tomorrowOf(day: number): Moment['tomorrow'] {
  const t = (day + 1) % 7;
  return { day: DAY_NAMES[t], closed: !HOURS[t], special: WEEKLY_SPECIALS.find((s) => s.day === t) };
}

/** What to say, from the Adelaide day and time. */
function momentFor(day: number, time: number): Moment {
  const meal = (id: MealId) => MEALS.find((m) => m.id === id)!;
  const [b, l, d] = [meal('breakfast'), meal('lunch'), meal('dinner')];

  if (!HOURS[day]) return { icon: Moon, line: pick(LINES.closed), text: "We're closed today. Here's what's coming tomorrow.", tomorrow: tomorrowOf(day) };
  if (time < b.from) return { icon: Sunrise, line: pick(LINES.early), text: `Breakfast is served ${range(b.from, b.to)}.` };
  if (time < b.to) return { icon: Coffee, line: pick(LINES.breakfast), text: `Breakfast is served until ${fmtHour(b.to)}, and lunch follows.` };
  if (time < l.to) return { icon: Sun, line: pick(LINES.lunch), text: `Fresh and hot, until ${fmtHour(l.to)}.` };
  if (time < d.from) return { icon: Sun, line: pick(LINES.between), text: `Lunch has wrapped up. Dinner is served from ${fmtHour(d.from)}.` };
  if (time < d.to) return { icon: Moon, line: pick(LINES.dinner), text: `Served until ${fmtHour(d.to)}. Take it home tonight.` };
  const tomorrow = tomorrowOf(day);
  return {
    icon: Moon,
    line: pick(LINES.late),
    text: tomorrow?.closed ? "We're closed for tonight, and tomorrow too." : `We're closed for tonight. See you at breakfast, from ${fmtHour(b.from)}.`,
    tomorrow,
  };
}

const rise = (delay: number) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.5, ease: EASE_OUT } });

/* ---------- badge icons (drawn on a 48 x 48 grid) ---------- */

/** breakfast: a coffee cup that rocks gently on its saucer */
function CupArt() {
  return (
    <>
      <motion.g style={{ originX: 0.5, originY: 1 }} animate={{ rotate: [-4, 4, -4] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M11 16h22v9a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z" fill="white" />
        <path d="M33 19h2.5a4.5 4.5 0 0 1 0 9H32" fill="none" stroke="white" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M15.5 20.5v4.5a5 5 0 0 0 1.5 3.5" fill="none" stroke="#ff9a52" strokeWidth="2" strokeLinecap="round" />
      </motion.g>
      <rect x="8" y="36" width="28" height="3.2" rx="1.6" fill="white" />
    </>
  );
}

/** lunch: a serving dish whose lid lifts now and then */
function DishArt() {
  return (
    <>
      {/* lid: tips open on its right edge, then closes */}
      <motion.g
        style={{ originX: 1, originY: 1 }}
        animate={{ rotate: [0, 0, 16, 16, 0] }}
        transition={{ duration: 4, times: [0, 0.35, 0.5, 0.75, 0.9], repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="24" cy="13.5" r="2.6" fill="white" />
        <path d="M9 32a15 15 0 0 1 30 0z" fill="white" />
        <path d="M14 28.5a10.5 10.5 0 0 1 6-7" fill="none" stroke="#ff9a52" strokeWidth="2" strokeLinecap="round" />
      </motion.g>
      {/* plate */}
      <rect x="5" y="34" width="38" height="3.6" rx="1.8" fill="white" />
    </>
  );
}

/** dinner: a moon that sways, with two twinkling stars */
function MoonArt() {
  return (
    <>
      <motion.path
        d="M35 29.5A14 14 0 1 1 20.5 10 11 11 0 0 0 35 29.5z"
        fill="white"
        style={{ originX: 0.5, originY: 0.5 }}
        animate={{ rotate: [-7, 7, -7] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />
      {['M32 9l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z', 'M39 20l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z'].map((d, i) => (
        <motion.path
          key={d}
          d={d}
          fill="#fff1c9"
          style={{ originX: 0.5, originY: 0.5 }}
          animate={{ opacity: [0.35, 1, 0.35], scale: [0.7, 1.1, 0.7] }}
          transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.8, ease: 'easeInOut' }}
        />
      ))}
    </>
  );
}

/** Round badge whose icon follows the time: coffee cup (morning), serving dish (lunch and afternoon), moon (dinner, night, closed days). */
function TimeBadge({ kind }: { kind: 'cup' | 'dish' | 'moon' }) {
  return (
    <div className="group relative h-[6.5rem] w-[6.5rem]">
      {/* warm glow */}
      <motion.span
        className="absolute inset-[-18%] rounded-full bg-[radial-gradient(circle,rgba(255,140,60,.55),transparent_70%)] blur-md"
        animate={{ opacity: [0.6, 1, 0.6], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden
      />
      {/* turning golden ring */}
      <motion.span
        className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#ffd27a,#ff6b2c,#ffb35c,#fff1c9,#ffd27a)] p-[3px]"
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        aria-hidden
      >
        <span className="block h-full w-full rounded-full bg-[#fff6ef]" />
      </motion.span>
      {/* the icon for the time of day */}
      <motion.span
        className="absolute inset-[7px] grid place-items-center rounded-full bg-gradient-to-br from-[#ffb35c] via-[#ff8a3d] to-[#e8551a] shadow-[inset_0_-6px_14px_rgba(120,40,0,.25),0_14px_28px_-10px_rgba(232,85,26,.7)]"
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg viewBox="0 0 48 48" className="h-14 w-14 drop-shadow-[0_3px_4px_rgba(120,40,0,.35)] transition-transform duration-300 group-hover:scale-110" aria-hidden>
          {kind === 'cup' && <CupArt />}
          {kind === 'dish' && <DishArt />}
          {kind === 'moon' && <MoonArt />}
        </svg>
      </motion.span>
      {/* steam over the cup or dish (not the moon) */}
      <span className="pointer-events-none absolute -top-7 left-1/2 flex -translate-x-1/2 gap-1.5" aria-hidden>
        {(kind === 'moon' ? [] : [0, 1, 2]).map((i) => (
          <motion.svg
            key={i}
            viewBox="0 0 12 34"
            className="h-7 w-2.5 blur-[0.6px]"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: [0, 0.8, 0], y: [8, -6, -20], scaleX: [1, 1.25, 0.8] }}
            transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.55, ease: 'easeInOut' }}
          >
            <path d="M6 33c-4-5 4-8 0-14s4-9 0-17" fill="none" stroke="#ffb35c" strokeWidth="2.6" strokeLinecap="round" />
          </motion.svg>
        ))}
      </span>
      {/* sparkles */}
      {[
        ['-left-3 top-3', 0],
        ['-right-2 top-9', 0.8],
        ['left-1 -bottom-1', 1.6],
      ].map(([pos, delay]) => (
        <motion.span
          key={pos as string}
          className={`absolute ${pos} text-[13px] text-[#ffb35c]`}
          animate={{ opacity: [0, 1, 0], scale: [0.5, 1.1, 0.5], rotate: [0, 45, 90] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: delay as number }}
          aria-hidden
        >
          ✦
        </motion.span>
      ))}
    </div>
  );
}

export default function WelcomePopup() {
  const [open, setOpen] = useState(false);
  const [moment, setMoment] = useState<Moment | null>(null);
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const cta = useRef<HTMLButtonElement>(null);
  const landing = useRef({ pathname, search }); // the page the site was opened on

  useEffect(() => {
    const first = landing.current;
    if (first.pathname === '/menu/takeaway' || first.search.includes('preview=')) return;
    const t = window.setTimeout(() => {
      const { day, time } = adelaideNow();
      setMoment(momentFor(day, time));
      setOpen(true);
    }, DELAY_MS);
    return () => window.clearTimeout(t);
  }, []);

  // the visitor went to the take-away menu on their own: close it
  useEffect(() => {
    if (pathname === '/menu/takeaway') setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => cta.current?.focus({ preventScroll: true }), 450);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
    };
  }, [open]);

  const go = () => {
    setOpen(false);
    navigate('/menu/takeaway');
  };

  if (typeof document === 'undefined') return null; // pre-rendering
  const Icon = moment?.icon ?? Sun;

  return createPortal(
    <AnimatePresence>
      {open && moment && (
        <motion.div className="fixed inset-0 z-[95] grid place-items-center overflow-y-auto p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <button type="button" tabIndex={-1} aria-label="Close pop-up" className="fixed inset-0 cursor-default bg-[#1a0c06]/45 backdrop-blur-[3px]" onClick={() => setOpen(false)} />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-title"
            className="relative mt-12 w-full max-w-[20.5rem] rounded-[1.6rem] bg-[#fff6ef] px-6 pb-5 pt-16 text-center text-[#2a1a12] shadow-[0_30px_80px_-24px_rgba(255,107,44,0.55),0_20px_40px_-20px_rgba(0,0,0,0.5)] ring-1 ring-white/60"
            initial={{ y: 30, scale: 0.85, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 16, scale: 0.94, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          >
            {/* warm wash across the top */}
            <span className="pointer-events-none absolute inset-x-0 top-0 h-36 rounded-t-[1.6rem] bg-[radial-gradient(120%_90%_at_50%_0%,#ffd9b8_0%,#ffe9d6_45%,transparent_75%)]" aria-hidden />

            {/* badge peeking over the top */}
            <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
              <motion.div
                initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.1 }}
              >
                <TimeBadge kind={Icon === Moon ? 'moon' : Icon === Sun ? 'dish' : 'cup'} />
              </motion.div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/60 text-[#2a1a12]/60 backdrop-blur transition hover:rotate-90 hover:bg-[#ff6b2c] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <motion.div className="relative" {...rise(0.2)}>
              <p className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#ff6b2c]">
                <Icon className="h-3.5 w-3.5" aria-hidden />
                {moment.line.eyebrow}
              </p>
              <h2 id="welcome-title" className="mt-2 font-serif text-[1.55rem] font-bold leading-[1.15]">
                {moment.line.title}
                <br />
                <span className="bg-gradient-to-r from-[#ff8a3d] via-[#ff6b2c] to-[#d9480f] bg-clip-text text-transparent">{moment.line.accent}</span>
              </h2>
              <motion.span
                className="mx-auto mt-3 block h-[3px] w-10 origin-center rounded-full bg-gradient-to-r from-[#ffb35c] to-[#ff6b2c]"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.45, duration: 0.6, ease: EASE_OUT }}
                aria-hidden
              />
              <p className="mt-3 text-[13px] leading-relaxed text-[#2a1a12]/65">{moment.text}</p>
            </motion.div>

            {/* after closing / closed days: tomorrow */}
            {moment.tomorrow && (
              <motion.div className="relative mt-4 overflow-hidden rounded-2xl bg-white/85 text-left shadow-sm ring-1 ring-[#2a1a12]/5" {...rise(0.35)}>
                {moment.tomorrow.special ? (
                  <div className="group flex items-center gap-3 p-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#ff6b2c]/10 text-2xl transition-transform duration-300 group-hover:scale-110" aria-hidden>
                      {moment.tomorrow.special.emoji}
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#ff6b2c]">
                        <CalendarDays className="h-3 w-3" aria-hidden /> {moment.tomorrow.day}&apos;s special
                      </p>
                      <p className="mt-0.5 font-serif text-[15px] font-bold leading-tight">{moment.tomorrow.special.name}</p>
                      <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-[#2a1a12]/60">{moment.tomorrow.special.blurb}</p>
                    </div>
                  </div>
                ) : (
                  <p className="flex items-center gap-2 p-3 text-[12.5px] text-[#2a1a12]/70">
                    <CalendarDays className="h-4 w-4 shrink-0 text-[#ff6b2c]" aria-hidden />
                    {moment.tomorrow.closed ? (
                      <span>We&apos;re closed tomorrow ({moment.tomorrow.day}). Plan ahead with the take-away menu.</span>
                    ) : (
                      <span>
                        <strong className="text-[#2a1a12]">Tomorrow ({moment.tomorrow.day}):</strong> the full menu is back, fresh from the kitchen.
                      </span>
                    )}
                  </p>
                )}
              </motion.div>
            )}

            {/* smaller button, centred */}
            <motion.div className="relative mt-5 flex flex-col items-center" {...rise(0.5)}>
              <button
                ref={cta}
                type="button"
                onClick={go}
                className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-[#ff8a3d] to-[#ff6b2c] px-5 py-2 text-[13px] font-semibold text-white shadow-[0_10px_20px_-10px_rgba(255,107,44,0.9)] transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ff6b2c]/30"
              >
                <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/30 blur-sm transition-[left] duration-700 group-hover:left-[120%]" aria-hidden />
                Take-away menu
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
              </button>
              <button type="button" onClick={() => setOpen(false)} className="mt-1.5 py-1 text-[12px] text-[#2a1a12]/50 transition hover:text-[#2a1a12]">
                Maybe later
              </button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
