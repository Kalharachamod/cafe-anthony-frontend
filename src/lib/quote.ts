// ---------------------------------------------------------------
//  Quote request — answers, which questions apply, per-step checks
//  and the running estimate. Pure functions with no UI, so the same
//  rules can later run on the server (moves to shared/ with the backend).
// ---------------------------------------------------------------
import {
  ADDONS,
  BLOCKED_DATES,
  CATERING_SETTINGS,
  DELIVERY_ZONES,
  ON_SITE,
  PACKAGES,
  SERVICE_STYLES,
  type CateringPackage,
  type ServiceStyle,
} from '../data/catering';
import { MENU } from '../data/site';
import { adelaideDate } from '../hooks/useOpenStatus';
import { aud } from './menu';

export type Quote = {
  // 1 · contact
  name: string;
  organisation: string;
  email: string;
  phone: string;
  contactMethod: string;
  // 2 · event
  serviceStyle: ServiceStyle | '';
  eventType: string;
  date: string;
  start: string;
  end: string;
  servingTime: string;
  guests: string;
  children: string;
  venueName: string;
  venueAddress: string;
  suburb: string;
  postcode: string;
  venueType: string;
  facilities: string[];
  // 3 · package
  packageId: string;
  mains: string[];
  sides: string[];
  desserts: string[];
  drinks: string[];
  spice: string;
  addons: string[];
  // 4 · dietary
  vegCount: string;
  veganCount: string;
  gfCount: string;
  halal: string;
  allergies: string[];
  allergyDetails: string;
  dietNotes: string;
  // 5 · budget
  budget: string;
  depositAck: boolean;
  invoice: string;
  abn: string;
  // 6 · additional
  theme: string;
  heardFrom: string;
  // 7 · confirm
  terms: boolean;
  marketing: boolean;
};

export const EMPTY: Quote = {
  name: '',
  organisation: '',
  email: '',
  phone: '',
  contactMethod: '',
  serviceStyle: '',
  eventType: '',
  date: '',
  start: '',
  end: '',
  servingTime: '',
  guests: '',
  children: '',
  venueName: '',
  venueAddress: '',
  suburb: '',
  postcode: '',
  venueType: '',
  facilities: [],
  packageId: '',
  mains: [],
  sides: [],
  desserts: [],
  drinks: [],
  spice: '',
  addons: [],
  vegCount: '',
  veganCount: '',
  gfCount: '',
  halal: '',
  allergies: [],
  allergyDetails: '',
  dietNotes: '',
  budget: '',
  depositAck: false,
  invoice: '',
  abn: '',
  theme: '',
  heardFrom: '',
  terms: false,
  marketing: false,
};

export const STEPS = ['Contact details', 'Event details', 'Catering package', 'Dietary requirements', 'Budget & payment', 'Additional information', 'Confirm & send'];

export const pkgOf = (q: Quote): CateringPackage | undefined => PACKAGES.find((p) => p.id === q.packageId);

/** Which conditional questions apply right now. Hidden questions are never checked or sent. */
export function visible(q: Quote) {
  return {
    /** venue questions apply unless the food is picked up (8.5) */
    venue: q.serviceStyle !== 'pickup',
    /** food is delivered to the venue (a delivery fee applies) */
    delivery: q.serviceStyle !== '' && q.serviceStyle !== 'pickup',
    facilities: ON_SITE.includes(q.serviceStyle as ServiceStyle),
    children: pkgOf(q)?.childPrice != null,
    abn: q.invoice === 'Yes',
    allergyDetails: q.allergies.length > 0,
  };
}

/** Catering dish choices straight from the live menu. */
export const dishChoices = (group: 'main' | 'side' | 'dessert') => MENU.filter((d) => d.catering === group && !d.soldOut).map((d) => ({ id: d.id, name: d.name }));

export const minEventDate = () => adelaideDate(CATERING_SETTINGS.minNoticeDays);

const int = (v: string) => (/^\d+$/.test(v.trim()) ? Number(v) : NaN);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Australian Business Number checksum. */
export function validAbn(raw: string) {
  const d = raw.replace(/\s/g, '');
  if (!/^\d{11}$/.test(d)) return false;
  const w = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
  const sum = d.split('').reduce((t, c, i) => t + (Number(c) - (i === 0 ? 1 : 0)) * w[i], 0);
  return sum % 89 === 0;
}

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export type Errors = Partial<Record<keyof Quote, string>>;

/** Plain-language errors for one step (0-based). */
export function validateStep(step: number, q: Quote): Errors {
  const e: Errors = {};
  const v = visible(q);
  const pkg = pkgOf(q);
  const guests = int(q.guests);

  if (step === 0) {
    if (!q.name.trim()) e.name = 'Please enter your full name.';
    if (!EMAIL.test(q.email.trim())) e.email = 'Please enter an email address like name@example.com.';
    const digits = q.phone.replace(/[^\d]/g, '');
    if (digits.length < 8 || digits.length > 12) e.phone = 'Please enter a phone number we can call, e.g. 0412 345 678.';
    if (!q.contactMethod) e.contactMethod = 'Choose how you would like us to contact you.';
  }

  if (step === 1) {
    if (!q.eventType) e.eventType = 'Choose the type of event.';
    if (!q.date) e.date = 'Choose the date of your event.';
    else if (q.date < minEventDate())
      e.date = `We need at least ${CATERING_SETTINGS.minNoticeDays} days' notice. The earliest date we can cater is ${fmtDate(minEventDate())}.`;
    else if (BLOCKED_DATES.includes(q.date)) e.date = `Sorry, we can't cater on ${fmtDate(q.date)}. Please choose another date or call us.`;
    if (!q.start) e.start = 'Add a start time.';
    if (!q.end) e.end = 'Add an end time.';
    else if (q.start && q.end <= q.start) e.end = 'The end time must be after the start time.';
    if (q.servingTime && q.start && q.end && (q.servingTime < q.start || q.servingTime > q.end)) e.servingTime = 'Serving time should be between the start and end times.';
    if (!Number.isFinite(guests) || guests < 1) e.guests = 'Enter the number of guests (a whole number).';
    else if (pkg?.minGuests && guests < pkg.minGuests) e.guests = `The ${pkg.name} package needs at least ${pkg.minGuests} guests.`;
    else if (pkg?.maxGuests && guests > pkg.maxGuests) e.guests = `The ${pkg.name} package is for up to ${pkg.maxGuests} guests.`;
    if (v.children && q.children && (!Number.isFinite(int(q.children)) || int(q.children) > guests)) e.children = 'Children must be a whole number no larger than the guest count.';
    if (v.venue) {
      if (!q.venueAddress.trim()) e.venueAddress = 'Enter the street address of the venue.';
      if (!q.suburb.trim()) e.suburb = 'Enter the suburb.';
      if (!/^\d{4}$/.test(q.postcode.trim())) e.postcode = 'Enter a 4-digit postcode.';
      if (!q.venueType) e.venueType = 'Is the venue indoor, outdoor or both?';
    }
  }

  if (step === 2) {
    if (!q.serviceStyle) e.serviceStyle = 'Choose how you would like the food served.';
    if (!pkg) e.packageId = 'Choose a package.';
    else {
      if (pkg.minGuests && guests < pkg.minGuests) e.packageId = `The ${pkg.name} package needs at least ${pkg.minGuests} guests, and you entered ${guests}. Choose another package or change the guest count in step 2.`;
      if (pkg.maxGuests && guests > pkg.maxGuests) e.packageId = `The ${pkg.name} package is for up to ${pkg.maxGuests} guests, and you entered ${guests}.`;
      if (q.mains.length === 0) e.mains = `Choose at least one main (up to ${pkg.mains}).`;
      if (q.mains.length > pkg.mains) e.mains = `This package includes ${pkg.mains} mains. Please untick ${q.mains.length - pkg.mains}.`;
      if (q.sides.length > pkg.sides) e.sides = `This package includes ${pkg.sides} sides.`;
      if (q.desserts.length > pkg.desserts) e.desserts = `This package includes ${pkg.desserts} desserts.`;
    }
    if (q.drinks.length === 0) e.drinks = 'Choose your drinks, or "None".';
    if (!q.spice) e.spice = 'Choose a spice level.';
  }

  if (step === 3) {
    (['vegCount', 'veganCount', 'gfCount'] as const).forEach((k) => {
      if (q[k] && (!Number.isFinite(int(q[k])) || int(q[k]) > guests)) e[k] = `Enter a whole number no larger than your ${q.guests || 0} guests.`;
    });
    if (!q.halal) e.halal = 'Let us know whether the food must be halal.';
    if (v.allergyDetails && !q.allergyDetails.trim()) e.allergyDetails = 'Please describe the allergies so the kitchen can plan for them.';
  }

  if (step === 4) {
    if (!q.budget) e.budget = 'Choose an approximate budget.';
    if (!q.depositAck) e.depositAck = 'Please tick to confirm you understand the deposit.';
    if (!q.invoice) e.invoice = 'Do you need a tax invoice?';
    if (v.abn && !validAbn(q.abn)) e.abn = 'That ABN is not valid. It should be 11 digits, e.g. 51 824 753 556.';
  }

  if (step === 6 && !q.terms) e.terms = 'Please agree to the terms and cancellation policy to send your request.';

  return e;
}

/** Drop answers to hidden questions (they are never sent). */
export function cleaned(q: Quote): Partial<Quote> {
  const v = visible(q);
  const out: Partial<Quote> = { ...q };
  if (!v.venue) {
    delete out.venueName;
    delete out.venueAddress;
    delete out.suburb;
    delete out.postcode;
    delete out.venueType;
  }
  if (!v.facilities) delete out.facilities;
  if (!v.children) delete out.children;
  if (!v.abn) delete out.abn;
  if (!v.allergyDetails) delete out.allergyDetails;
  return out;
}

/* ------------------------------ estimate ------------------------------ */
export type Line = { label: string; amount: number | null; note?: string };

export function estimate(q: Quote): { lines: Line[]; total: number | null; complete: boolean } {
  const pkg = pkgOf(q);
  const v = visible(q);
  const guests = Math.max(0, int(q.guests) || 0);
  const kids = v.children ? Math.min(guests, Math.max(0, int(q.children) || 0)) : 0;
  const adults = guests - kids;
  const hours = q.start && q.end && q.end > q.start ? (toMin(q.end) - toMin(q.start)) / 60 : 0;
  const lines: Line[] = [];

  if (pkg && guests) {
    lines.push({ label: `${pkg.name} × ${adults} ${adults === 1 ? 'guest' : 'guests'}`, amount: pkg.pricePerHead != null ? pkg.pricePerHead * adults : null });
    if (kids) lines.push({ label: `Children under 12 × ${kids}`, amount: pkg.childPrice != null ? pkg.childPrice * kids : null });
  }
  for (const id of q.addons) {
    const a = ADDONS.find((x) => x.id === id);
    if (!a) continue;
    const qty = a.unit === 'per head' ? guests : a.unit === 'per hour' ? hours : 1;
    lines.push({
      label: a.name + (a.unit === 'per hour' && hours ? ` × ${hours} h` : a.unit === 'per head' && guests ? ` × ${guests}` : ''),
      amount: a.price != null ? a.price * qty : null,
    });
  }
  let delivery: Line | null = null;
  if (v.delivery) {
    const zone = DELIVERY_ZONES.find((z) => z.postcodes.includes(q.postcode.trim()));
    delivery = zone ? { label: `Delivery (${zone.name})`, amount: zone.fee } : { label: 'Delivery', amount: null, note: 'Quoted separately' };
    lines.push(delivery);
  }
  const priced = lines.filter((l) => l !== delivery || delivery.amount != null);
  const complete = priced.length > 0 && priced.every((l) => l.amount != null);
  const total = complete ? priced.reduce((t, l) => t + (l.amount ?? 0), 0) : null;
  return { lines, total, complete };
}
const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

/* ------------------------------ summary ------------------------------ */
const NONE = 'Not given';
const list = (a?: string[]) => (a && a.length ? a.join(', ') : NONE);
const nameOf = (ids: string[]) => list(ids.map((id) => MENU.find((d) => d.id === id)?.name ?? id));
const yes = (b?: boolean) => (b ? 'Yes' : 'No');

/** Every answer, grouped by step (hidden questions left out). */
export function summary(q: Quote): { step: number; title: string; rows: [string, string][] }[] {
  const v = visible(q);
  const pkg = pkgOf(q);
  const style = SERVICE_STYLES.find((s) => s.id === q.serviceStyle)?.label ?? NONE;
  const t = (s: string) => s || NONE;
  const venue: [string, string][] = v.venue
    ? [
        ['Venue', t(q.venueName)],
        ['Address', [q.venueAddress, q.suburb, q.postcode].filter(Boolean).join(', ') || NONE],
        ['Venue type', t(q.venueType)],
      ]
    : [['Venue', 'Pickup from the cafe']];
  return [
    { step: 0, title: STEPS[0], rows: [['Name', t(q.name)], ['Organisation', t(q.organisation)], ['Email', t(q.email)], ['Phone', t(q.phone)], ['Contact by', t(q.contactMethod)]] },
    {
      step: 1,
      title: STEPS[1],
      rows: [
        ['Event', t(q.eventType)],
        ['Date', q.date ? fmtDate(q.date) : NONE],
        ['Time', q.start && q.end ? `${q.start} to ${q.end}` : NONE],
        ['Serving time', t(q.servingTime)],
        ['Guests', t(q.guests)],
        ...(v.children ? ([['Children under 12', t(q.children)]] as [string, string][]) : []),
        ...venue,
      ],
    },
    {
      step: 2,
      title: STEPS[2],
      rows: [
        ['Package', pkg?.name ?? NONE],
        ['Service', style],
        ...(v.facilities ? ([['Facilities', list(q.facilities)]] as [string, string][]) : []),
        ['Mains', nameOf(q.mains)],
        ['Sides', nameOf(q.sides)],
        ['Desserts', nameOf(q.desserts)],
        ['Drinks', list(q.drinks)],
        ['Spice level', t(q.spice)],
        ['Add-ons', list(q.addons.map((id) => ADDONS.find((a) => a.id === id)?.name ?? id))],
      ],
    },
    {
      step: 3,
      title: STEPS[3],
      rows: [
        ['Vegetarian guests', t(q.vegCount)],
        ['Vegan guests', t(q.veganCount)],
        ['Gluten-free guests', t(q.gfCount)],
        ['Halal required', t(q.halal)],
        ['Allergies', list(q.allergies)],
        ...(v.allergyDetails ? ([['Allergy details', t(q.allergyDetails)]] as [string, string][]) : []),
        ['Other dietary notes', t(q.dietNotes)],
      ],
    },
    {
      step: 4,
      title: STEPS[4],
      rows: [
        ['Budget', t(q.budget)],
        ['Deposit understood', yes(q.depositAck)],
        ['Tax invoice', t(q.invoice)],
        ...(v.abn ? ([['ABN', t(q.abn)]] as [string, string][]) : []),
      ],
    },
    { step: 5, title: STEPS[5], rows: [['Theme / requests', t(q.theme)], ['Heard about us', t(q.heardFrom)]] },
  ];
}

/** Plain-text version (used for the email fallback). */
export function summaryText(q: Quote, files: File[]) {
  const est = estimate(q);
  const parts = summary(q).map((s) => `${s.title.toUpperCase()}\n${s.rows.map(([k, val]) => `${k}: ${val}`).join('\n')}`);
  parts.push(`FILES\n${files.length ? files.map((f) => f.name).join(', ') + ' (attach to this email)' : NONE}`);
  parts.push(
    `ESTIMATE ONLY, NOT A QUOTE\n${est.lines.map((l) => `${l.label}: ${l.amount != null ? aud(l.amount) : (l.note ?? 'TBC')}`).join('\n')}\nTotal: ${est.total != null ? aud(est.total) : 'TBC'}`,
  );
  parts.push(`Marketing emails: ${yes(q.marketing)}\nThis is a quote request. Nothing is confirmed until the cafe replies.`);
  return parts.join('\n\n');
}
