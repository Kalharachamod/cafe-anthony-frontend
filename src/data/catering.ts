// ---------------------------------------------------------------
//  Event catering — packages, add-ons, delivery and form settings.
//  ⚠ SAMPLE VALUES: package names, limits and inclusions below are
//  placeholders until Cafe Anthony confirms them. Prices are left
//  empty (null) on purpose — the site shows "TBC" until they are set.
//  Later this all comes from the admin area (backend).
// ---------------------------------------------------------------

export type CateringPackage = {
  id: string;
  name: string;
  blurb: string;
  /** A$ per adult incl. GST — null = not set yet */
  pricePerHead: number | null;
  /** A$ per child under 12 — null = children are not priced differently */
  childPrice: number | null;
  minGuests: number | null;
  maxGuests: number | null;
  mains: number;
  sides: number;
  desserts: number;
  includes: string[];
};

export const PACKAGES: CateringPackage[] = [
  {
    id: 'essentials',
    name: 'Essentials',
    blurb: 'A relaxed spread of grills and pasta for get-togethers.',
    pricePerHead: null,
    childPrice: null,
    minGuests: null,
    maxGuests: null,
    mains: 2,
    sides: 1,
    desserts: 0,
    includes: ['2 main dishes', '1 starter or salad', 'Bread rolls & garden salad'],
  },
  {
    id: 'celebration',
    name: 'Celebration',
    blurb: 'More choice for birthdays, family events and office lunches.',
    pricePerHead: null,
    childPrice: null,
    minGuests: null,
    maxGuests: null,
    mains: 3,
    sides: 2,
    desserts: 1,
    includes: ['3 main dishes', '2 starters or salads', '1 dessert', 'Bread rolls & garden salad'],
  },
  {
    id: 'grand-feast',
    name: 'Grand Feast',
    blurb: 'The full feast for weddings and big occasions.',
    pricePerHead: null,
    childPrice: null,
    minGuests: null,
    maxGuests: null,
    mains: 4,
    sides: 3,
    desserts: 2,
    includes: ['4 main dishes', '3 starters or salads', '2 desserts', 'Bread, salads & sauces'],
  },
];

export type AddOn = { id: string; name: string; price: number | null; unit: 'flat' | 'per head' | 'per hour' };

export const ADDONS: AddOn[] = [
  { id: 'staff', name: 'Extra service staff', price: null, unit: 'per hour' },
  { id: 'cutlery', name: 'Cutlery & plates', price: null, unit: 'per head' },
  { id: 'chafing', name: 'Chafing dishes', price: null, unit: 'flat' },
  { id: 'tables', name: 'Tables & linen', price: null, unit: 'flat' },
  { id: 'setup', name: 'Setup & cleanup', price: null, unit: 'flat' },
];

/** Delivery fee by postcode. Postcodes not listed show "quoted separately". */
export const DELIVERY_ZONES: { name: string; postcodes: string[]; fee: number | null }[] = [];

/** Dates that can't be catered (YYYY-MM-DD). */
export const BLOCKED_DATES: string[] = [];

export const CATERING_SETTINGS = {
  /** minimum days between today and the event — placeholder until the cafe confirms */
  minNoticeDays: 7,
  /** deposit percentage — null until the cafe confirms */
  depositPercent: null as number | null,
  /** shown on the thank-you page and in the confirmation email */
  replyTime: 'We usually reply within 2 business days.',
  /** service area / travel / minimum spend — null shows "details coming soon" */
  serviceArea: null as string | null,
  travel: null as string | null,
  minimumSpend: null as string | null,
};

export const EVENT_TYPES = ['Wedding', 'Birthday', 'Corporate', 'Religious or cultural', 'Funeral or memorial', 'Private party', 'Other'];

export const SERVICE_STYLES = [
  { id: 'dropoff', label: 'Drop-off', note: 'We deliver, you serve' },
  { id: 'buffet', label: 'Buffet with staff', note: 'Our team serves on site' },
  { id: 'plated', label: 'Plated', note: 'Served to each table' },
  { id: 'truck', label: 'Food truck on site', note: 'Cooked fresh at your event' },
  { id: 'pickup', label: 'Pickup', note: 'Collect from the cafe' },
] as const;
export type ServiceStyle = (typeof SERVICE_STYLES)[number]['id'];
/** styles where food is served at the venue (asks about kitchen, power, parking) */
export const ON_SITE: ServiceStyle[] = ['buffet', 'plated', 'truck'];

export const DRINKS = ['Soft drinks', 'Juice', 'Tea & coffee'];
export const SPICE_LEVELS = ['Mild', 'Medium', 'Hot', 'Mixed'];
export const FACILITIES = ['Kitchen access', 'Power', 'Parking', 'Loading access'];
export const ALLERGIES = ['Nuts', 'Dairy', 'Shellfish', 'Egg', 'Other'];
export const BUDGETS = ['Under $500', '$500 – $1,000', '$1,000 – $2,500', '$2,500 – $5,000', 'Over $5,000', 'Not sure yet'];
export const HEARD_FROM = ['Google', 'Instagram', 'Facebook', 'Word of mouth', 'Saw the food truck', 'Other'];

/** Past-event slideshow. Photos below are illustrative food photos until event photos/videos are supplied. */
export type Slide = { id: string; kind: 'photo'; src: string; caption: string } | { id: string; kind: 'video'; src: string; poster?: string; caption: string };

export const SLIDES: Slide[] = [
  { id: 's1', kind: 'photo', src: '/images/hd/w-mixed-grill', caption: 'Mixed grill platters' },
  { id: 's2', kind: 'photo', src: '/images/hd/w-sharing', caption: 'Sharing plates for the table' },
  { id: 's3', kind: 'photo', src: '/images/hd/w-sliders', caption: 'Sliders for the crowd' },
  { id: 's4', kind: 'photo', src: '/images/hd/w-seafood', caption: 'Seafood platters' },
  { id: 's5', kind: 'photo', src: '/images/hd/w-dessert-jars', caption: 'Dessert jars to finish' },
  { id: 'v1', kind: 'video', src: '/videos/cafe-anthony-tvc.mp4', poster: '/videos/tvc-poster.webp', caption: 'Cafe Anthony on video' },
];

/** Catering FAQ (6.10). Answers only restate what the site already says; the cafe can edit or add more. */
export const CATERING_FAQ: { q: string; a: string }[] = [
  {
    q: 'Is my quote request a booking?',
    a: "No. We check the details, then come back to you with a quote. Your date is only booked once you confirm it with us. " + CATERING_SETTINGS.replyTime,
  },
  {
    q: 'How much notice do you need?',
    a: `Please send your request at least ${CATERING_SETTINGS.minNoticeDays} days before your event. For anything sooner, give us a call.`,
  },
  {
    q: 'How can the food be served?',
    a: SERVICE_STYLES.map((s) => `${s.label} (${s.note.toLowerCase()})`).join(', ') + '.',
  },
  {
    q: 'Can you cater for allergies and dietary needs?',
    a: 'Tell us about any allergies and dietary needs in the quote form and we will let you know what we can prepare. For serious allergies, please call us.',
  },
];

/** Catering testimonials (6.10). Empty until the cafe supplies real ones; the section stays hidden while empty. */
export const CATERING_TESTIMONIALS: { quote: string; name: string; event?: string }[] = [];

/** Files allowed with a quote request. */
export const UPLOAD = { maxFiles: 3, maxMB: 10, types: ['application/pdf', 'image/jpeg', 'image/png', 'image/heic', 'image/heif'], accept: '.pdf,.jpg,.jpeg,.png,.heic,.heif' };
