import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, Check, FileUp, Info, Mail, Pencil, Phone, RotateCcw, Send, Trash2, WifiOff } from 'lucide-react';
import { EASE_OUT } from '../components/Motion';
import { EventBanner, MapCard } from '../components/ContactBlocks';
import PageHero, { accented } from '../components/HeroFrame';
import { PAGES } from '../data/pages';
import { Page, cardCls } from '../components/ui';
import { ADDONS, ALLERGIES, BUDGETS, CATERING_SETTINGS, DRINKS, EVENT_TYPES, FACILITIES, HEARD_FROM, PACKAGES, SERVICE_STYLES, SPICE_LEVELS, UPLOAD } from '../data/catering';
import { SITE } from '../data/site';
import { getLenis } from '../hooks/useSmoothScroll';
import { NotConnectedError, QuoteRejectedError, submitQuote } from '../lib/api';
import { aud } from '../lib/menu';
import { EMPTY, STEPS, cleaned, dishChoices, estimate, minEventDate, pkgOf, summary, summaryText, validateStep, visible, type Errors, type Quote as Q } from '../lib/quote';
import Garnish from '../components/Garnish';

const STORE = 'ca-quote-v1';

/** Which step (0-based) a question is on, for showing the server's messages. */
const STEP_FIELDS: string[][] = [
  ['name', 'organisation', 'email', 'phone', 'contactMethod'],
  ['eventType', 'date', 'start', 'end', 'servingTime', 'guests', 'children', 'venueName', 'venueAddress', 'suburb', 'postcode', 'venueType'],
  ['serviceStyle', 'facilities', 'packageId', 'mains', 'sides', 'desserts', 'drinks', 'spice', 'addons'],
  ['vegCount', 'veganCount', 'gfCount', 'halal', 'allergies', 'allergyDetails', 'dietNotes'],
  ['budget', 'depositAck', 'invoice', 'abn'],
  ['theme', 'heardFrom'],
  ['terms', 'marketing'],
];
const stepOf = (field: string) => {
  const i = STEP_FIELDS.findIndex((f) => f.includes(field));
  return i < 0 ? 6 : i;
};
/** `queued`: the visitor pressed send with no signal; it goes once the connection returns (11.7) */
type Saved = { q: Q; step: number; reached: number; startedAt: number; queued?: boolean };

function load(): Saved | null {
  try {
    const raw = localStorage.getItem(STORE);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}

const input =
  'w-full rounded-xl border border-ink/15 bg-surface px-4 py-3 text-base text-ink outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-4 focus:ring-brand/15 aria-[invalid=true]:border-chili aria-[invalid=true]:ring-chili/15';

/* ------------------------------ field pieces ------------------------------ */
function Err({ id, msg }: { id: string; msg?: string }) {
  return msg ? (
    <p id={`${id}-err`} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-chili">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {msg}
    </p>
  ) : null;
}

function Field({
  id,
  label,
  req,
  hint,
  error,
  children,
  className = '',
}: {
  id: string;
  label: string;
  req?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label} {req ? <span className="text-brand">*</span> : <span className="font-normal text-muted">(optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="-mt-1 mb-2 text-[13px] text-muted">
          {hint}
        </p>
      )}
      {children}
      <Err id={id} msg={error} />
    </div>
  );
}

/** Radio or checkbox buttons styled as chips (real inputs underneath). */
function Choices({
  name,
  legend,
  req,
  options,
  value,
  multiple,
  onChange,
  error,
  limit,
  limitNote,
  cols = 'sm:grid-cols-2',
  hint,
}: {
  name: string;
  legend: string;
  req?: boolean;
  options: { value: string; label: string; note?: string }[];
  value: string | string[];
  multiple?: boolean;
  onChange: (v: string | string[]) => void;
  error?: string;
  limit?: number;
  limitNote?: string;
  cols?: string;
  hint?: string;
}) {
  const sel = Array.isArray(value) ? value : [value];
  const full = limit != null && sel.length >= limit;
  return (
    <fieldset id={name} tabIndex={-1} aria-describedby={error ? `${name}-err` : undefined} className="outline-none">
      <legend className="mb-2 text-sm font-semibold">
        {legend} {req ? <span className="text-brand">*</span> : <span className="font-normal text-muted">(optional)</span>}
        {limit != null && (
          <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 text-xs font-bold text-brand">
            {sel.length} of {limit}
          </span>
        )}
      </legend>
      {hint && <p className="-mt-1 mb-2 text-[13px] text-muted">{hint}</p>}
      <div className={`grid gap-2 ${cols}`}>
        {options.map((o) => {
          const on = sel.includes(o.value);
          const disabled = !on && multiple && full;
          return (
            <label
              key={o.value}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-[14px] transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/25 ${
                on ? 'border-brand bg-brand/10 font-semibold' : 'border-ink/15 hover:border-brand/60'
              } ${disabled ? 'cursor-not-allowed opacity-45 hover:border-ink/15' : ''}`}
            >
              <input
                type={multiple ? 'checkbox' : 'radio'}
                name={name}
                value={o.value}
                checked={on}
                disabled={disabled}
                onChange={() => {
                  if (!multiple) return onChange(o.value);
                  onChange(on ? sel.filter((x) => x !== o.value) : [...sel, o.value]);
                }}
                className="mt-1 h-4 w-4 shrink-0 accent-[#f56424]"
              />
              <span>
                {o.label}
                {o.note && <span className="block text-[13px] font-normal text-muted">{o.note}</span>}
              </span>
            </label>
          );
        })}
      </div>
      {full && limitNote && (
        <p className="mt-2 flex items-start gap-1.5 text-[13px] text-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> {limitNote}
        </p>
      )}
      <Err id={name} msg={error} />
    </fieldset>
  );
}

function Tick({ id, checked, onChange, error, children }: { id: string; checked: boolean; onChange: (b: boolean) => void; error?: string; children: ReactNode }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/15 px-4 py-3 text-[14px] has-[:checked]:border-brand has-[:checked]:bg-brand/5"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          className="mt-1 h-4 w-4 shrink-0 accent-[#f56424]"
        />
        <span>{children}</span>
      </label>
      <Err id={id} msg={error} />
    </div>
  );
}

/* ------------------------------ estimate ------------------------------ */
function Estimate({ q }: { q: Q }) {
  const est = estimate(q);
  return (
    <div className={cardCls}>
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">Estimate only — not a quote</p>
      <h2 className="mt-1 font-display text-2xl font-semibold">Running estimate</h2>
      {est.lines.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Choose a package and guest numbers to see an itemised estimate.</p>
      ) : (
        <ul className="mt-4 divide-y divide-ink/10 text-sm">
          {est.lines.map((l) => (
            <li key={l.label} className="flex justify-between gap-4 py-2.5">
              <span>{l.label}</span>
              <span className="shrink-0 tabular-nums font-semibold">{l.amount != null ? aud(l.amount) : <span className="font-normal text-muted">{l.note ?? 'TBC'}</span>}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex items-baseline justify-between border-t-2 border-ink/15 pt-3">
        <span className="font-semibold">Estimated total</span>
        <span className="font-display text-2xl font-semibold tabular-nums text-brand">{est.total != null ? aud(est.total) : 'TBC'}</span>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted">
        Prices in AUD incl. GST. {est.lines.length > 0 && !est.complete && 'Some prices are still to be confirmed. '}
        Your final quote may differ once we check the details.
      </p>
    </div>
  );
}

/* ------------------------------ page ------------------------------ */
export default function Quote() {
  const saved = useMemo(load, []);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [q, setQ] = useState<Q>(() => {
    const base = { ...EMPTY, ...saved?.q };
    const pre = params.get('package');
    if (pre && PACKAGES.some((p) => p.id === pre)) base.packageId = pre;
    return base;
  });
  const [step, setStep] = useState(saved?.step ?? 0);
  const [reached, setReached] = useState(saved?.reached ?? 0);
  const [startedAt] = useState(saved?.startedAt ?? Date.now());
  const [restored, setRestored] = useState(!!saved && saved.reached > 0);
  const [errors, setErrors] = useState<Errors>({});
  const [files, setFiles] = useState<File[]>([]);
  const [fileErr, setFileErr] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'failed' | 'noapi'>('idle');
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  const [queued, setQueued] = useState(!!saved?.queued);
  const honeypot = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const v = visible(q);
  const pkg = pkgOf(q);

  // keep progress so a visitor can leave and come back (files can't be stored)
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ q, step, reached, startedAt, queued } satisfies Saved));
    } catch {
      /* private mode — nothing saved */
    }
  }, [q, step, reached, startedAt, queued]);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  // trim dish picks if a smaller package is chosen
  useEffect(() => {
    if (!pkg) return;
    setQ((s) => ({
      ...s,
      mains: s.mains.slice(0, pkg.mains),
      sides: s.sides.slice(0, pkg.sides),
      desserts: s.desserts.slice(0, pkg.desserts),
    }));
  }, [pkg]);

  // move focus + scroll to the step heading when the step changes
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const el = top.current;
    if (el) {
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(el, { offset: -100 });
      else el.scrollIntoView({ behavior: 'smooth' });
    }
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const set = <K extends keyof Q>(k: K, val: Q[K]) => {
    setQ((s) => ({ ...s, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const bind = (k: keyof Q) => ({
    id: k,
    name: k,
    value: q[k] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set(k, e.target.value as never),
    'aria-invalid': !!errors[k],
    'aria-describedby': errors[k] ? `${k}-err` : undefined,
    className: input,
  });

  const check = (s: number) => {
    const e = validateStep(s, q);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) requestAnimationFrame(() => document.getElementById(first)?.focus());
    return !first;
  };
  const next = () => {
    if (!check(step)) return;
    const n = Math.min(step + 1, STEPS.length - 1);
    setStep(n);
    setReached((r) => Math.max(r, n));
  };
  const goto = (s: number) => {
    if (s > reached) return;
    if (s > step && !check(step)) return;
    setErrors({});
    setStep(s);
  };
  const startOver = () => {
    setQ({ ...EMPTY });
    setStep(0);
    setReached(0);
    setFiles([]);
    setErrors({});
    setRestored(false);
    setStatus('idle');
  };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const ok: File[] = [];
    const problems: string[] = [];
    for (const f of Array.from(list)) {
      const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
      const typeOk = UPLOAD.types.includes(f.type) || UPLOAD.accept.includes(`.${ext}`);
      if (!typeOk) problems.push(`${f.name}: only PDF, JPG, PNG or HEIC files`);
      else if (f.size > UPLOAD.maxMB * 1024 * 1024) problems.push(`${f.name}: larger than ${UPLOAD.maxMB} MB`);
      else ok.push(f);
    }
    const merged = [...files, ...ok];
    if (merged.length > UPLOAD.maxFiles) problems.push(`You can add up to ${UPLOAD.maxFiles} files`);
    setFiles(merged.slice(0, UPLOAD.maxFiles));
    setFileErr(problems.join(' · '));
  };

  const send = async () => {
    if (status === 'sending') return;
    for (let s = 0; s < STEPS.length; s++) {
      if (Object.keys(validateStep(s, q)).length) {
        setStep(s);
        requestAnimationFrame(() => check(s));
        return;
      }
    }
    if (honeypot.current?.value) return; // spam bot
    if (!navigator.onLine) {
      setOnline(false);
      setQueued(true); // sent automatically when the connection returns (11.7)
      return;
    }
    setQueued(false);
    setStatus('sending');
    try {
      const { reference } = await submitQuote(cleaned(q), estimate(q), files, startedAt);
      try {
        localStorage.removeItem(STORE);
      } catch {
        /* ignore */
      }
      navigate(`/catering/quote/sent/${encodeURIComponent(reference)}`);
    } catch (err) {
      if (err instanceof QuoteRejectedError) {
        // show the server's messages next to their questions, on the first step that has one
        const { _form, files: fileProblem, ...fields } = err.errors;
        if (fileProblem) setFileErr(fileProblem);
        const keys = Object.keys(fields);
        if (keys.length || fileProblem) {
          const s = keys.length ? Math.min(...keys.map(stepOf)) : 5;
          setErrors(fields as Errors);
          setStep(s);
          setStatus('idle');
          if (keys[0]) requestAnimationFrame(() => document.getElementById(keys[0])?.focus());
          return;
        }
        if (_form) console.warn(_form);
      }
      setStatus(err instanceof NotConnectedError ? 'noapi' : 'failed');
    }
  };

  // send a queued request as soon as the connection is back (11.7)
  useEffect(() => {
    if (online && queued && status === 'idle') send();
  }, [online, queued]); // eslint-disable-line react-hooks/exhaustive-deps

  const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(`Catering quote request: ${q.name}, ${q.date}`)}&body=${encodeURIComponent(summaryText(q, files))}`;
  const opt = (a: readonly string[]) => a.map((x) => ({ value: x, label: x }));
  const mains = dishChoices('main');
  const sides = dishChoices('side');
  const desserts = dishChoices('dessert');
  const S = CATERING_SETTINGS;

  return (
    <Page className="pb-20 lg:pb-28">
      <PageHero
        kicker={PAGES.catering.quoteHero.kicker ?? ''}
        title={accented(PAGES.catering.quoteHero.title ?? '')}
        text={PAGES.catering.quoteHero.text}
        image={PAGES.catering.quoteHero.image?.src ?? "/images/hd/journey-catering"}
      />
      <div className="relative container-x">
        <Garnish kind="walnuts" className="-top-28 right-[2%] w-32" rotate={-23} />
        <Garnish kind="cinnamon" className="-left-20 top-[34%] w-36" rotate={-9} />
        <Garnish kind="anise" className="-right-8 top-[55%] w-48" rotate={3} />
        <Garnish kind="walnuts" className="-left-4 top-[82%] w-32" rotate={18} />
        {restored && (
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-leaf/30 bg-leaf/10 px-5 py-3 text-sm">
            <Check className="h-4 w-4 text-leaf" /> Welcome back. We kept your answers.
            <button type="button" onClick={startOver} className="ml-auto inline-flex items-center gap-1.5 font-semibold text-brand">
              <RotateCcw className="h-4 w-4" /> Start over
            </button>
          </div>
        )}

        {/* stepper */}
        <div ref={top} className="mt-10 scroll-mt-32">
          <p className="text-sm font-semibold lg:hidden">
            Step {step + 1} of {STEPS.length} · <span className="text-brand">{STEPS[step]}</span>
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10 lg:hidden" aria-hidden>
            <motion.div className="h-full rounded-full bg-brand" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ duration: 0.5, ease: EASE_OUT }} />
          </div>
          <ol className="hidden grid-cols-7 gap-2 lg:grid" aria-label="Quote steps">
            {STEPS.map((s, i) => {
              const done = i < step || (i <= reached && i !== step);
              return (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => goto(i)}
                    disabled={i > reached}
                    aria-current={i === step ? 'step' : undefined}
                    className="group flex w-full flex-col items-start gap-2 text-left disabled:cursor-not-allowed"
                  >
                    <span className={`h-1.5 w-full rounded-full transition-colors ${i <= step ? 'bg-brand' : done ? 'bg-brand/40' : 'bg-ink/10'}`} />
                    <span className={`text-xs font-semibold ${i === step ? 'text-brand' : i <= reached ? 'text-ink/80 group-hover:text-brand' : 'text-muted'}`}>
                      {i + 1}. {s}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_22rem] lg:gap-10">
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (step === STEPS.length - 1) send();
              else next();
            }}
            className={cardCls}
          >
            <h2 ref={heading} tabIndex={-1} className="font-serif text-3xl font-bold outline-none">
              {STEPS[step]}
            </h2>
            {/* honeypot: hidden from people, bots fill it in */}
            <input ref={honeypot} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute left-[-9999px] h-0 w-0 opacity-0" />

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                className="mt-6 grid gap-5 sm:grid-cols-2"
              >
                {step === 0 && (
                  <>
                    <Field id="name" label="Full name" req error={errors.name}>
                      <input {...bind('name')} autoComplete="name" />
                    </Field>
                    <Field id="organisation" label="Organisation or company">
                      <input {...bind('organisation')} autoComplete="organization" />
                    </Field>
                    <Field id="email" label="Email" req error={errors.email}>
                      <input {...bind('email')} type="email" inputMode="email" autoComplete="email" />
                    </Field>
                    <Field id="phone" label="Phone" req error={errors.phone}>
                      <input {...bind('phone')} type="tel" inputMode="tel" autoComplete="tel" />
                    </Field>
                    <div className="sm:col-span-2">
                      <Choices
                        name="contactMethod"
                        legend="Best way to contact you"
                        req
                        cols="grid-cols-3"
                        options={opt(['Phone', 'Email', 'SMS'])}
                        value={q.contactMethod}
                        onChange={(x) => set('contactMethod', x as string)}
                        error={errors.contactMethod}
                      />
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <Field id="eventType" label="Event type" req error={errors.eventType}>
                      <select {...bind('eventType')}>
                        <option value="">Choose…</option>
                        {EVENT_TYPES.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </Field>
                    <Field id="date" label="Event date" req hint={`At least ${S.minNoticeDays} days from today.`} error={errors.date}>
                      <input {...bind('date')} type="date" min={minEventDate()} />
                    </Field>
                    <Field id="start" label="Start time" req error={errors.start}>
                      <input {...bind('start')} type="time" />
                    </Field>
                    <Field id="end" label="End time" req error={errors.end}>
                      <input {...bind('end')} type="time" />
                    </Field>
                    <Field id="servingTime" label="Serving time" hint="Only if different from the start time." error={errors.servingTime}>
                      <input {...bind('servingTime')} type="time" />
                    </Field>
                    <Field
                      id="guests"
                      label="Number of guests"
                      req
                      hint={pkg?.minGuests ? `${pkg.name}: minimum ${pkg.minGuests}${pkg.maxGuests ? `, up to ${pkg.maxGuests}` : ''}.` : undefined}
                      error={errors.guests}
                    >
                      <input {...bind('guests')} type="number" inputMode="numeric" min={1} />
                    </Field>
                    {v.children && (
                      <Field id="children" label="Children under 12" error={errors.children}>
                        <input {...bind('children')} type="number" inputMode="numeric" min={0} />
                      </Field>
                    )}
                    {/* venue (7.12 to 7.14); hidden for pickup (8.5) */}
                    {v.venue ? (
                      <>
                      <Field id="venueName" label="Venue name" className="sm:col-span-2">
                        <input {...bind('venueName')} />
                      </Field>
                      <Field id="venueAddress" label="Street address" req error={errors.venueAddress} className="sm:col-span-2">
                        <input {...bind('venueAddress')} autoComplete="street-address" />
                      </Field>
                      <Field id="suburb" label="Suburb" req error={errors.suburb}>
                        <input {...bind('suburb')} autoComplete="address-level2" />
                      </Field>
                      <Field id="postcode" label="Postcode" req error={errors.postcode}>
                        <input {...bind('postcode')} inputMode="numeric" maxLength={4} autoComplete="postal-code" />
                      </Field>
                      <div className="sm:col-span-2">
                        <Choices
                          name="venueType"
                          legend="Venue type"
                          req
                          cols="grid-cols-3"
                          options={opt(['Indoor', 'Outdoor', 'Both'])}
                          value={q.venueType}
                          onChange={(x) => set('venueType', x as string)}
                          error={errors.venueType}
                        />
                      </div>
                      </>
                    ) : (
                      <p className="flex items-start gap-2 rounded-xl bg-brand/5 px-4 py-3 text-sm text-ink/80 sm:col-span-2">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> You chose pickup, so you&apos;ll collect from {SITE.address.full} and we don&apos;t need venue details.
                      </p>
                    )}
                  </>
                )}

                {step === 2 && (
                  <>
                    <fieldset id="packageId" tabIndex={-1} className="outline-none sm:col-span-2" aria-describedby={errors.packageId ? 'packageId-err' : undefined}>
                      <legend className="mb-2 text-sm font-semibold">
                        Package <span className="text-brand">*</span>
                      </legend>
                      <div className="grid gap-3 md:grid-cols-3">
                        {PACKAGES.map((p) => {
                          const on = q.packageId === p.id;
                          return (
                            <label
                              key={p.id}
                              className={`flex cursor-pointer flex-col rounded-2xl border-2 p-4 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/25 ${
                                on ? 'border-brand bg-brand/10' : 'border-ink/10 hover:border-brand/50'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <input type="radio" name="package" checked={on} onChange={() => set('packageId', p.id)} className="h-4 w-4 accent-[#f56424]" />
                                <span className="font-display text-xl font-semibold">{p.name}</span>
                              </span>
                              <span className="mt-1 font-semibold text-brand">{p.pricePerHead != null ? `${aud(p.pricePerHead)} per guest` : 'Price TBC'}</span>
                              <span className="mt-1 text-xs text-muted">
                                {p.mains} mains · {p.sides} sides · {p.desserts} desserts
                                {p.minGuests ? ` · min ${p.minGuests} guests` : ''}
                              </span>
                              <span className="mt-2 text-[13px] text-ink/75">{p.includes.join(' · ')}</span>
                            </label>
                          );
                        })}
                      </div>
                      <Err id="packageId" msg={errors.packageId} />
                    </fieldset>
                    <div className="sm:col-span-2">
                      <Choices
                        name="serviceStyle"
                        legend="How would you like the food served?"
                        req
                        cols="sm:grid-cols-2 xl:grid-cols-3"
                        options={SERVICE_STYLES.map((s) => ({
                          value: s.id,
                          label: s.label,
                          note: s.note,
                        }))}
                        value={q.serviceStyle}
                        onChange={(x) => set('serviceStyle', x as Q['serviceStyle'])}
                        error={errors.serviceStyle}
                      />
                    </div>
                    {/* facilities only when the food is served on site (7.15) */}
                    {v.facilities && (
                      <div className="sm:col-span-2">
                        <Choices
                          name="facilities"
                          legend="Facilities at the venue"
                          multiple
                          options={opt(FACILITIES)}
                          value={q.facilities}
                          onChange={(x) => set('facilities', x as string[])}
                        />
                      </div>
                    )}
                    {pkg && (
                      <>
                        <div className="sm:col-span-2">
                          <Choices
                            name="mains"
                            legend="Main dishes"
                            req
                            multiple
                            limit={pkg.mains}
                            limitNote={`The ${pkg.name} package includes ${pkg.mains} mains. Untick one to choose a different dish.`}
                            options={mains.map((d) => ({
                              value: d.id,
                              label: d.name,
                            }))}
                            value={q.mains}
                            onChange={(x) => set('mains', x as string[])}
                            error={errors.mains}
                          />
                        </div>
                        {pkg.sides > 0 && (
                          <div className="sm:col-span-2">
                            <Choices
                              name="sides"
                              legend="Sides"
                              multiple
                              limit={pkg.sides}
                              limitNote={`The ${pkg.name} package includes ${pkg.sides} ${pkg.sides === 1 ? 'side' : 'sides'}.`}
                              options={sides.map((d) => ({
                                value: d.id,
                                label: d.name,
                              }))}
                              value={q.sides}
                              onChange={(x) => set('sides', x as string[])}
                              error={errors.sides}
                            />
                          </div>
                        )}
                        {pkg.desserts > 0 && (
                          <div className="sm:col-span-2">
                            <Choices
                              name="desserts"
                              legend="Desserts"
                              multiple
                              limit={pkg.desserts}
                              limitNote={`The ${pkg.name} package includes ${pkg.desserts} ${pkg.desserts === 1 ? 'dessert' : 'desserts'}.`}
                              options={desserts.map((d) => ({
                                value: d.id,
                                label: d.name,
                              }))}
                              value={q.desserts}
                              onChange={(x) => set('desserts', x as string[])}
                              error={errors.desserts}
                            />
                          </div>
                        )}
                      </>
                    )}
                    <div className="sm:col-span-2">
                      <Choices
                        name="drinks"
                        legend="Drinks"
                        req
                        multiple
                        cols="grid-cols-2 sm:grid-cols-4"
                        options={opt([...DRINKS, 'None'])}
                        value={q.drinks}
                        onChange={(x) => {
                          const arr = x as string[];
                          const added = arr.find((d) => !q.drinks.includes(d));
                          set('drinks', added === 'None' ? ['None'] : arr.filter((d) => d !== 'None'));
                        }}
                        error={errors.drinks}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Choices
                        name="spice"
                        legend="Spice level"
                        req
                        cols="grid-cols-2 sm:grid-cols-4"
                        options={opt(SPICE_LEVELS)}
                        value={q.spice}
                        onChange={(x) => set('spice', x as string)}
                        error={errors.spice}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Choices
                        name="addons"
                        legend="Add-ons"
                        multiple
                        options={ADDONS.map((a) => ({
                          value: a.id,
                          label: a.name,
                          note: a.price != null ? `${aud(a.price)} ${a.unit}` : `Price TBC · ${a.unit}`,
                        }))}
                        value={q.addons}
                        onChange={(x) => set('addons', x as string[])}
                      />
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <Field id="vegCount" label="Vegetarian guests" error={errors.vegCount}>
                      <input {...bind('vegCount')} type="number" inputMode="numeric" min={0} />
                    </Field>
                    <Field id="veganCount" label="Vegan guests" error={errors.veganCount}>
                      <input {...bind('veganCount')} type="number" inputMode="numeric" min={0} />
                    </Field>
                    <Field id="gfCount" label="Gluten-free guests" error={errors.gfCount}>
                      <input {...bind('gfCount')} type="number" inputMode="numeric" min={0} />
                    </Field>
                    <div>
                      <Choices
                        name="halal"
                        legend="Does the food need to be halal?"
                        req
                        cols="grid-cols-2"
                        options={opt(['Yes', 'No'])}
                        value={q.halal}
                        onChange={(x) => set('halal', x as string)}
                        error={errors.halal}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Choices
                        name="allergies"
                        legend="Allergies among your guests"
                        multiple
                        cols="grid-cols-2 sm:grid-cols-5"
                        options={opt(ALLERGIES)}
                        value={q.allergies}
                        onChange={(x) => set('allergies', x as string[])}
                      />
                    </div>
                    {v.allergyDetails && (
                      <Field id="allergyDetails" label="Allergy details" req hint="How many guests, and how severe?" error={errors.allergyDetails} className="sm:col-span-2">
                        <textarea {...bind('allergyDetails')} rows={3} />
                      </Field>
                    )}
                    <Field id="dietNotes" label="Other dietary notes" className="sm:col-span-2">
                      <textarea {...bind('dietNotes')} rows={3} />
                    </Field>
                    <p className="flex items-start gap-2 rounded-xl border border-brand/25 bg-brand/5 px-4 py-3 text-sm text-ink/80 sm:col-span-2">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> We will phone you before the event to confirm all allergy requirements with the kitchen.
                    </p>
                  </>
                )}

                {step === 4 && (
                  <>
                    <Field id="budget" label="Approximate budget" req error={errors.budget} className="sm:col-span-2">
                      <select {...bind('budget')}>
                        <option value="">Choose…</option>
                        {BUDGETS.map((b) => (
                          <option key={b}>{b}</option>
                        ))}
                      </select>
                    </Field>
                    <div className="sm:col-span-2">
                      <Tick id="depositAck" checked={q.depositAck} onChange={(b) => set('depositAck', b)} error={errors.depositAck}>
                        I understand a {S.depositPercent != null ? `${S.depositPercent}% ` : ''}
                        deposit is needed to confirm an event, as set out in the{' '}
                        <Link to="/terms" target="_blank" className="font-semibold text-brand underline underline-offset-2">
                          terms and cancellation policy
                        </Link>
                        . <span className="text-brand">*</span>
                      </Tick>
                    </div>
                    <div className="sm:col-span-2">
                      <Choices
                        name="invoice"
                        legend="Do you need a tax invoice?"
                        req
                        cols="grid-cols-2"
                        options={opt(['Yes', 'No'])}
                        value={q.invoice}
                        onChange={(x) => set('invoice', x as string)}
                        error={errors.invoice}
                      />
                    </div>
                    {v.abn && (
                      <Field id="abn" label="ABN" req hint="11 digits. We check it's a valid ABN." error={errors.abn}>
                        <input {...bind('abn')} inputMode="numeric" autoComplete="off" />
                      </Field>
                    )}
                  </>
                )}

                {step === 5 && (
                  <>
                    <Field id="theme" label="Event theme or special requests" className="sm:col-span-2">
                      <textarea {...bind('theme')} rows={4} />
                    </Field>
                    <Field id="heardFrom" label="How did you hear about us?">
                      <select {...bind('heardFrom')}>
                        <option value="">Choose…</option>
                        {HEARD_FROM.map((h) => (
                          <option key={h}>{h}</option>
                        ))}
                      </select>
                    </Field>
                    <div className="sm:col-span-2">
                      <label htmlFor="files" className="mb-2 block text-sm font-semibold">
                        Floor plan or menu ideas <span className="font-normal text-muted">(optional, up to {UPLOAD.maxFiles} files)</span>
                      </label>
                      <label
                        htmlFor="files"
                        className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-ink/20 px-6 py-8 text-center transition-colors hover:border-brand has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/25"
                      >
                        <FileUp className="h-7 w-7 text-brand" />
                        <span className="font-semibold">Choose files</span>
                        <span className="text-[13px] text-muted">PDF, JPG, PNG or HEIC · up to {UPLOAD.maxMB} MB each</span>
                        <input
                          id="files"
                          type="file"
                          multiple
                          accept={UPLOAD.accept}
                          className="sr-only"
                          disabled={files.length >= UPLOAD.maxFiles}
                          onChange={(e) => {
                            addFiles(e.target.files);
                            e.target.value = '';
                          }}
                          aria-describedby={fileErr ? 'files-err' : undefined}
                        />
                      </label>
                      <Err id="files" msg={fileErr} />
                      {files.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {files.map((f, k) => (
                            <li key={f.name + k} className="flex items-center gap-3 rounded-xl border border-ink/10 bg-surface px-4 py-2.5 text-sm">
                              <span className="min-w-0 flex-1 truncate">{f.name}</span>
                              <span className="shrink-0 text-muted">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                              <button type="button" onClick={() => setFiles(files.filter((_, i) => i !== k))} aria-label={`Remove ${f.name}`} className="text-chili">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                      <p className="mt-2 text-xs text-muted">Files are not kept if you leave this page, so you may need to add them again.</p>
                    </div>
                  </>
                )}

                {step === 6 && (
                  <>
                    <div className="space-y-4 sm:col-span-2">
                      {summary(q).map((s) => (
                        <div key={s.step} className="rounded-2xl border border-ink/10 bg-surface p-5">
                          <div className="flex items-center justify-between gap-3">
                            <h3 className="font-display text-lg font-semibold">
                              {s.step + 1}. {s.title}
                            </h3>
                            <button type="button" onClick={() => goto(s.step)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                              <Pencil className="h-3.5 w-3.5" /> Edit
                            </button>
                          </div>
                          <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[11rem_1fr]">
                            {s.rows.map(([k, val]) => (
                              <div key={k} className="contents">
                                <dt className="text-muted">{k}</dt>
                                <dd className="mb-1 [overflow-wrap:anywhere] sm:mb-0">{val}</dd>
                              </div>
                            ))}
                          </dl>
                        </div>
                      ))}
                      <p className="text-sm text-muted">Files: {files.length ? files.map((f) => f.name).join(', ') : 'none'}</p>
                    </div>
                    <div className="space-y-3 sm:col-span-2">
                      <Tick id="terms" checked={q.terms} onChange={(b) => set('terms', b)} error={errors.terms}>
                        I agree to the{' '}
                        <Link to="/terms" target="_blank" className="font-semibold text-brand underline underline-offset-2">
                          terms and cancellation policy
                        </Link>
                        . <span className="text-brand">*</span>
                      </Tick>
                      <Tick id="marketing" checked={q.marketing} onChange={(b) => set('marketing', b)}>
                        Send me occasional news and offers from Cafe Anthony. <span className="text-muted">(optional)</span>
                      </Tick>
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {/* messages for the last step */}
            {step === STEPS.length - 1 && !online && (
              <p role="alert" className="mt-6 flex items-start gap-2 rounded-xl border border-chili/30 bg-chili/10 px-4 py-3 text-sm">
                <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-chili" />
                {queued
                  ? "You're offline. Your request is saved on this device and will be sent automatically as soon as you're back online. You can leave this page open, or come back to it later."
                  : "You're offline. Sending your request needs a connection. Your answers are saved on this device, so press Request a quote and we'll send it once you're back online."}
              </p>
            )}
            {status === 'failed' && (
              <p role="alert" className="mt-6 flex items-start gap-2 rounded-xl border border-chili/30 bg-chili/10 px-4 py-3 text-sm">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-chili" />
                <span>
                  We couldn&apos;t send your request. Everything you typed is still here. Please try again, or call us on{' '}
                  <a href={SITE.phoneHref} className="font-semibold text-brand">
                    {SITE.phone}
                  </a>
                  .
                </span>
              </p>
            )}
            {status === 'noapi' && (
              <div role="alert" className="mt-6 rounded-2xl border border-brand/30 bg-brand/5 p-5 text-sm">
                <p className="font-semibold">Online sending isn&apos;t switched on yet.</p>
                <p className="mt-1 text-ink/75">Your answers are kept. You can send them through your email app instead, or call us.</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a href={mailto} className="btn-primary !px-5 !py-2.5 text-sm">
                    <Mail className="h-4 w-4" /> Send by email
                  </a>
                  <a href={SITE.phoneHref} className="btn border border-brand !px-5 !py-2.5 text-sm text-brand">
                    <Phone className="h-4 w-4" /> Call {SITE.phone}
                  </a>
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-6">
              {step > 0 ? (
                <button type="button" onClick={() => goto(step - 1)} className="btn border border-ink/15 !px-5 !py-3 hover:border-brand hover:text-brand">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
              ) : (
                <span />
              )}
              {step < STEPS.length - 1 ? (
                <button type="submit" className="btn-primary !px-7 !py-3.5">
                  Next: {STEPS[step + 1]} <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  aria-busy={status === 'sending'}
                  className="btn-primary !px-8 !py-3.5 text-base disabled:cursor-wait disabled:opacity-60"
                >
                  <Send className="h-4 w-4" /> {status === 'sending' ? 'Sending…' : 'Request a quote'}
                </button>
              )}
            </div>
          </form>

          <aside className="lg:sticky lg:top-[calc(var(--hdr,0px)+1.5rem)]" aria-label="Estimate">
            <Estimate q={q} />
            <p className="mt-4 px-2 text-sm text-muted">
              Questions? Call{' '}
              <a href={SITE.phoneHref} className="tap-line inline-block py-1 font-semibold text-brand">
                {SITE.phone}
              </a>
            </p>
          </aside>
        </div>
        <div className="mt-16 grid gap-10">
          <MapCard />
          <EventBanner to="/catering" label="See catering packages" />
        </div>
      </div>
    </Page>
  );
}
