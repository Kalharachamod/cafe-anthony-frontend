import { AnimatePresence, motion } from 'framer-motion';
import { useState, type FormEvent } from 'react';
import { CalendarDays, ChevronDown, Clock, ConciergeBell, Info, List, Mail, MapPin, MessageSquareText, Phone, Send, User } from 'lucide-react';
import { Img } from '../components/Dish';
import { EventBanner, MapCard } from '../components/ContactBlocks';
import PageHero, { HeroAccent } from '../components/HeroFrame';
import { Card, Page } from '../components/ui';
import { DAY_NAMES, HOURS, SITE } from '../data/site';
import { fmtHour } from '../hooks/useOpenStatus';
import Garnish from '../components/Garnish';

const HD = '/images/hd/';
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
function MessageForm() {
  const [sent, setSent] = useState(false);

  // No server: the message is handed to the visitor's own email app,
  // addressed to the cafe and already filled in.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name')).trim();
    const email = String(f.get('email')).trim();
    const subject = String(f.get('subject'));
    const message = String(f.get('message')).trim();
    const body = `${message}\n\nFrom: ${name}\n${email}`;
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`${subject}: ${name}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <form onSubmit={submit} className="mt-7 grid flex-1 gap-5 sm:grid-cols-2 lg:grid-rows-[auto_auto_1fr_auto]">
      <div>
        <FieldLabel icon={User} htmlFor="c-name">Your Name</FieldLabel>
        <input id="c-name" name="name" required autoComplete="name" placeholder="Enter your name" className={field} />
      </div>
      <div>
        <FieldLabel icon={Mail} htmlFor="c-email">Your Email</FieldLabel>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input id="c-email" name="email" type="email" required autoComplete="email" inputMode="email" placeholder="Enter your email" className={`${field} pl-11`} />
        </div>
      </div>
      <div className="sm:col-span-2">
        <FieldLabel icon={List} htmlFor="c-subject">Subject</FieldLabel>
        <div className="relative">
          <select id="c-subject" name="subject" required defaultValue="" className={`${field} cursor-pointer appearance-none pr-11 invalid:text-muted/80`}>
            <option value="" disabled>
              Select a subject
            </option>
            {SUBJECTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/70" />
        </div>
      </div>
      <div className="flex flex-col sm:col-span-2">
        <FieldLabel icon={MessageSquareText} htmlFor="c-message">Message</FieldLabel>
        <textarea id="c-message" name="message" required rows={5} placeholder="Type your message here..." className={`${field} min-h-[8.5rem] flex-1 resize-y`} />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary w-full !py-4 text-base shadow-[0_14px_30px_-12px_rgb(var(--brand)/0.7)]">
          <Send className="h-5 w-5" /> Send Message
        </button>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={sent ? 'sent' : 'note'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-3 text-center text-[13px] text-muted"
            role="status"
          >
            {sent ? (
              'Your email app should now be open with the message ready. Just press send.'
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
        kicker="Contact us"
        title={
          <>
            Get in <HeroAccent>Touch</HeroAccent>
          </>
        }
        text={<>We&apos;d love to hear from you. Reach out to us for reservations, takeaway orders, feedback or any enquiries.</>}
        image={HD + 'w-cafe-terrace'}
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
          <CardTitle icon={Mail}>Send Us a Message</CardTitle>
          <MessageForm />
        </Card>

        <div>
          <Card delay={0.1} className="h-full">
            <CardTitle icon={Info}>Contact Information</CardTitle>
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
              <div className="relative overflow-hidden rounded-2xl shadow-[0_18px_40px_-22px_rgba(0,0,0,0.5)]">
                <Img
                  src={HD + 'contact-interior'}
                  alt="A warm cafe dining room with wooden tables"
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 300px"
                  className="aspect-[4/3] h-full w-full object-cover transition-transform duration-[1.5s] hover:scale-105 sm:aspect-[4/5]"
                />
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
