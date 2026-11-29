import { AnimatePresence, motion } from 'framer-motion';
import { useState, type FormEvent } from 'react';
import { CalendarDays, ChevronDown, Clock, ConciergeBell, Info, List, Mail, MapPin, MessageSquareText, Phone, Send, User } from 'lucide-react';
import { Img } from '../components/Dish';
import { EventBanner, MapCard } from '../components/ContactBlocks';
import PageHero, { accented } from '../components/HeroFrame';
import { PAGES } from '../data/pages';
import { Card, Page } from '../components/ui';
import { DAY_NAMES, HOURS, SITE } from '../data/site';
import { fmtHour } from '../hooks/useOpenStatus';
import Garnish from '../components/Garnish';
import { QuoteRejectedError, apiConnected, sendMessage } from '../lib/api';

/** Also listed in the backend (MessageService.SUBJECTS): change both together. */
const SUBJECTS = ['Reservation enquiry', 'Takeaway order', 'Feedback', 'Catering question', 'General enquiry'];

/** "Tue 2 PM – 9 PM · Wed – Sun 11 AM – 9 PM · Mon closed", built from HOURS. */
function hoursSummary() {
  const week = [1, 2, 3, 4, 5, 6, 0];
  const same = (a: number, b: number) => JSON.stringify(HOURS[a]) === JSON.stringify(HOURS[b]);
  const groups: number[][] = [];
  for (const d of week) {
    const last = groups[groups.length - 1];
    if (last && same(last[last.length - 1], d)) last.push(d);
    else groups.push([d]);
  }
  const short = (d: number) => DAY_NAMES[d].slice(0, 3);
  return groups.map((g) => {
    const days = g.length > 1 ? `${short(g[0])} – ${short(g[g.length - 1])}` : short(g[0]);
    const h = HOURS[g[0]];
    return h ? `${days} ${fmtHour(h.open)} – ${fmtHour(h.close)}` : `${days} closed`;
  });
}

function CardTitle({ icon: Icon, children }: { icon: typeof Mail; children: string }) {
  return (
    <h2 className="flex items-center gap-3 font-serif text-2xl font-semibold sm:text-[1.7rem]">
      <Icon className="h-7 w-7 shrink-0 text-brand" strokeWidth={1.8} />
      {children}
    </h2>
  );
}

function FieldLabel({ icon: Icon, htmlFor, children }: { icon: typeof Mail; htmlFor: string; children: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 flex items-center gap-2 text-sm font-semibold">
      <Icon className="h-4 w-4 text-ink/70" />
      {children} <span className="text-brand">*</span>
    </label>
  );
}

const field =
  'w-full rounded-xl border border-ink/15 bg-surface px-4 py-3 text-[14px] text-ink outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-4 focus:ring-brand/15';

/* ------------------------------ form ------------------------------ */
type SendState = { kind: 'idle' | 'sending' | 'failed' } | { kind: 'sent'; email: string } | { kind: 'mailto' };

function MessageForm() {
  const [state, setState] = useState<SendState>({ kind: 'idle' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [startedAt] = useState(() => Date.now());

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state.kind === 'sending') return;
    const form = e.currentTarget;
    const f = new FormData(form);
    const msg = {
      name: String(f.get('name')).trim(),
      email: String(f.get('email')).trim(),
      subject: String(f.get('subject')),
      message: String(f.get('message')).trim(),
      website: String(f.get('website') ?? ''), // hidden: only bots fill it in
      startedAt,
    };
    // Without a backend, hand the message to the visitor's own email app, addressed to the cafe
    if (!apiConnected) {
      const body = `${msg.message}\n\nFrom: ${msg.name}\n${msg.email}`;
      window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`${msg.subject}: ${msg.name}`)}&body=${encodeURIComponent(body)}`;
      setState({ kind: 'mailto' });
      return;
    }
    setErrors({});
    setState({ kind: 'sending' });
    try {
      await sendMessage(msg);
      form.reset();
      setState({ kind: 'sent', email: msg.email });
    } catch (err) {
      if (err instanceof QuoteRejectedError) {
        const { _form, ...fields } = err.errors;
        setErrors(fields);
        const first = Object.keys(fields)[0];
        if (first) document.getElementById(`c-${first}`)?.focus();
        setState({ kind: first ? 'idle' : 'failed' });
        if (_form && !first) console.warn(_form);
      } else {
        setState({ kind: 'failed' });
      }
    }
  };

  const err = (k: string) =>
    errors[k] && (
      <p id={`c-${k}-err`} className="mt-1.5 text-[13px] font-semibold text-chili">
        {errors[k]}
      </p>
    );
  const aria = (k: string) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `c-${k}-err` : undefined });

  return (
    <form onSubmit={submit} className="mt-7 grid flex-1 gap-5 sm:grid-cols-2 lg:grid-rows-[auto_auto_1fr_auto]">
      {/* honeypot: hidden from people, bots fill it in */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute left-[-9999px] h-0 w-0 opacity-0" />
      <div>
        <FieldLabel icon={User} htmlFor="c-name">Your Name</FieldLabel>
        <input id="c-name" name="name" required autoComplete="name" placeholder="Enter your name" className={field} {...aria('name')} />
        {err('name')}
      </div>
      <div>
        <FieldLabel icon={Mail} htmlFor="c-email">Your Email</FieldLabel>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input id="c-email" name="email" type="email" required autoComplete="email" inputMode="email" placeholder="Enter your email" className={`${field} pl-11`} {...aria('email')} />
        </div>
        {err('email')}
      </div>
      <div className="sm:col-span-2">
        <FieldLabel icon={List} htmlFor="c-subject">Subject</FieldLabel>
        <div className="relative">
          <select id="c-subject" name="subject" required defaultValue="" className={`${field} cursor-pointer appearance-none pr-11 invalid:text-muted/80`} {...aria('subject')}>
            <option value="" disabled>
              Select a subject
            </option>
            {SUBJECTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/70" />
        </div>
        {err('subject')}
      </div>
      <div className="flex flex-col sm:col-span-2">
        <FieldLabel icon={MessageSquareText} htmlFor="c-message">Message</FieldLabel>
        <textarea id="c-message" name="message" required rows={5} maxLength={5000} placeholder="Type your message here..." className={`${field} min-h-[8.5rem] flex-1 resize-y`} {...aria('message')} />
        {err('message')}
      </div>
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={state.kind === 'sending'}
          aria-busy={state.kind === 'sending'}
          className="btn-primary w-full !py-4 text-base shadow-[0_14px_30px_-12px_rgb(var(--brand)/0.7)] disabled:opacity-70"
        >
          <Send className="h-5 w-5" /> {state.kind === 'sending' ? 'Sending…' : 'Send Message'}
        </button>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={state.kind}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`mt-3 text-center text-[13px] ${state.kind === 'sent' ? 'font-semibold text-leaf' : state.kind === 'failed' ? 'text-chili' : 'text-muted'}`}
            role="status"
          >
            {state.kind === 'sent' ? (
              <>Thanks, your message is on its way. We&apos;ve sent a confirmation to {state.email} and will reply there.</>
            ) : state.kind === 'mailto' ? (
              'Your email app should now be open with the message ready. Just press send.'
            ) : state.kind === 'failed' ? (
              <>
                We couldn&apos;t send your message. Please try again, or call us on{' '}
                <a href={SITE.phoneHref} className="font-semibold text-brand">
                  {SITE.phone}
                </a>
                .
              </>
            ) : (
              <span className="text-[14px] text-ink/80">
                Or reach us directly at{' '}
                <a href={SITE.phoneHref} className="tap-line inline-flex items-center gap-1 font-semibold text-brand">
                  <Phone className="h-3.5 w-3.5" /> {SITE.phone}
                </a>
              </span>
            )}
          </motion.p>
        </AnimatePresence>
      </div>
    </form>
  );
}

/* ------------------------------ page ------------------------------ */
export default function Contact() {
  const INFO = [
    { icon: Phone, label: 'Phone', value: SITE.phone, href: SITE.phoneHref },
    { icon: Mail, label: 'Email', value: SITE.email, href: `mailto:${SITE.email}` },
    { icon: MapPin, label: 'Address', value: SITE.address.full, href: SITE.mapsLink },
  ];

  return (
    <Page className="pb-16 lg:pb-24">
      {/* 1 · GET IN TOUCH */}
      <PageHero
        kicker={PAGES.contact.hero.kicker ?? ''}
        title={accented(PAGES.contact.hero.title ?? '')}
        text={PAGES.contact.hero.text}
        image={PAGES.contact.hero.image?.src ?? '/images/contact-us/contactUs_Hero_img1'}
      >
        <ul className="flex flex-wrap items-center gap-y-3 sm:divide-x sm:divide-white/20">
          {[
            { icon: Phone, label: 'Quick Response' },
            { icon: CalendarDays, label: 'Reservations' },
            { icon: ConciergeBell, label: 'Event Catering' },
          ].map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3 pr-5 sm:pl-5 sm:first:pl-0">
              <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-brand bg-black/10 text-white backdrop-blur-sm">
                <Icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <span className="text-sm font-semibold">{label}</span>
            </li>
          ))}
        </ul>
      </PageHero>

      {/* 2 · CARDS — message form | contact info + map */}
      <div className="relative container-x mt-6 grid gap-6 lg:grid-cols-[1fr_1.08fr] lg:gap-7">
        <Garnish kind="mint" className="-top-28 right-[2%] w-40" rotate={7} />
        <Garnish kind="anise" className="-left-16 top-[86%] w-40" rotate={-25} />
        <Card className="flex flex-col">
          <CardTitle icon={Mail}>{PAGES.contact.messageTitle}</CardTitle>
          <MessageForm />
        </Card>

        <div>
          <Card delay={0.1} className="h-full">
            <CardTitle icon={Info}>{PAGES.contact.infoTitle}</CardTitle>
            <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_0.95fr] sm:items-start">
              <ul className="space-y-4">
                {INFO.map(({ icon: Icon, label, value, href }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target={href.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer"
                      className="group flex items-center gap-4"
                    >
                      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-on-brand">
                        <Icon className="h-6 w-6" strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold">{label}</span>
                        <span className="block text-[14px] text-ink/75 [overflow-wrap:anywhere] group-hover:text-brand">{value}</span>
                      </span>
                    </a>
                  </li>
                ))}
                <li className="flex items-start gap-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand">
                    <Clock className="h-6 w-6" strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold">Opening Hours</span>
                    {hoursSummary().map((h) => (
                      <span key={h} className="block text-[14px] text-ink/75">
                        {h}
                      </span>
                    ))}
                  </span>
                </li>
              </ul>
              <div className="relative">
              {/* phones and tablets: a garnish resting on the photo corner */}
              <Garnish fixed kind="mint" className="-right-2 -top-4 z-20 w-16 lg:hidden" rotate={-14} />
              <div className="relative overflow-hidden rounded-2xl shadow-[0_18px_40px_-22px_rgba(0,0,0,0.5)]">
                <Img
                  src={'/images/contact-us/contactUs_ContactInfo_img1'}
                  alt="A warm cafe dining room with wooden tables"
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 300px"
                  className="aspect-[4/3] h-full w-full object-cover transition-transform duration-[1.5s] hover:scale-105 sm:aspect-[4/5]"
                />
              </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* 3 · map and event banner, full width (mockup) */}
      <div className="relative container-x mt-10 grid gap-10">
        <Garnish kind="cinnamon" className="-left-6 top-[62%] w-44" rotate={-21} />
        <Garnish kind="mint" className="-right-4 bottom-[10%] w-40" rotate={12} />
        <MapCard />
        <EventBanner />
      </div>
    </Page>
  );
}
