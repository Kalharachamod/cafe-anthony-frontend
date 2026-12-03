// ---------------------------------------------------------------
//  Built-in cafe content. When the backend is connected (VITE_API_URL),
//  src/lib/content.ts replaces these values with what staff publish in the
//  admin; this file stays as the fallback if the backend can't be reached.
// ---------------------------------------------------------------

export const SITE = {
  name: 'Cafe Anthony',
  tagline: 'Authentic Sri Lankan Cuisine',
  since: 2016,
  phone: '08 7073 5243',
  phoneHref: 'tel:+61870735243',
  email: 'anthoneycaters@gmail.com',
  address: {
    line1: '2/437 Magill Rd',
    line2: 'St Morris SA 5068',
    full: '2/437 Magill Rd, St Morris SA 5068',
  },
  mapsEmbed: 'https://www.google.com/maps?q=2/437+Magill+Rd,+St+Morris+SA+5068&output=embed',
  mapsLink: 'https://www.google.com/maps/search/?api=1&query=Cafe+Anthony+2%2F437+Magill+Rd+St+Morris+SA+5068',
  headChef: 'Anton Fernando',
  social: {
    facebook: 'https://www.facebook.com/CafeAnthony.com.au/',
    tripadvisor:
      'https://www.tripadvisor.com.au/Restaurant_Review-g2148251-d12884487-Reviews-Cafe_Anthony-St_Morris_Greater_Adelaide_South_Australia.html',
    yelp: 'https://www.yelp.com.au/biz/cafe-anthony-saint-morris',
  },
  /** Set to the cafe's Uber Eats store URL to show an "Order on Uber Eats" button. */
  uberEats: null as string | null,
} as const;

/** The cafe's two food-truck brands. Add each website address when the cafe supplies it. */
export const SISTER_BRANDS: { name: string; blurb: string; url: string | null }[] = [
  { name: "Soza's", blurb: "Our food truck", url: null },
  { name: "Colombo Express", blurb: "Our food truck", url: null },
];

/**
 * Notice banner across the top of every page (closures, announcements).
 * Set to null to hide it. Example:
 *   { id: "xmas-2026", text: "Closed 25–26 December. Merry Christmas!" }
 * Change the id whenever the text changes, so visitors who closed the old one see the new one.
 */
export let NOTICE: { id: string; text: string; link?: { to: string; label: string } } | null = null;
export function setNotice(n: typeof NOTICE) {
  NOTICE = n;
}

/** Holiday closures (Adelaide dates, YYYY-MM-DD). The open/closed badge respects these. */
export const CLOSURES: { date: string; reason?: string }[] = [];

// ----------------------------- Hours -----------------------------
// day: 0 = Sunday … 6 = Saturday. Times are 24h, Adelaide local time.
export type Hours = { open: number; close: number } | null;

export const HOURS: Record<number, Hours> = {
  0: { open: 11, close: 21 },
  1: null, // Monday — closed
  2: { open: 14, close: 21 },
  3: { open: 11, close: 21 },
  4: { open: 11, close: 21 },
  5: { open: 11, close: 21 },
  6: { open: 11, close: 21 },
};

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Meal times (Adelaide time, 24-hour; 14.5 = 2:30 PM), shown in the welcome pop-up, whose message follows them. */
export const MEALS = [
  { id: 'breakfast', label: 'Breakfast', from: 8, to: 11 },
  { id: 'lunch', label: 'Lunch', from: 11, to: 15 },
  { id: 'dinner', label: 'Dinner', from: 17, to: 21 },
] as const;

// ------------------------- Weekly specials -----------------------
export type Special = { day: number; name: string; blurb: string; image?: string; emoji: string };

export const WEEKLY_SPECIALS: Special[] = [
  {
    day: 3,
    name: 'Seafood Pasta',
    blurb: 'Prawns, calamari and mussels in a garlic tomato sauce.',
    image: '/images/menu/menu_Dishes_img14',
    emoji: '🦐',
  },
  {
    day: 4,
    name: 'Grilled Sirloin',
    blurb: 'House-cut sirloin with fries and seasonal greens.',
    image: '/images/menu/menu_WeeklySpecials_img2',
    emoji: '🥩',
  },
  {
    day: 5,
    name: 'Wood-fired Pizza',
    blurb: "Chef's selection with seasonal toppings.",
    image: '/images/menu/menu_Dishes_img12',
    emoji: '🍕',
  },
];

// ------------------------------ Menu -----------------------------
export type Category = 'grills' | 'pasta' | 'burgers' | 'starters' | 'desserts';

/**
 * Menu sections, in the order they appear on both menus (5.4: move a line to reorder).
 * `hours` shows a section's own service hours, e.g. { dineIn: 'Lunch only' } (5.16).
 */
export const CATEGORIES: { id: Category | 'all'; label: string; emoji: string; hours?: Partial<Record<MenuKind, string>> }[] = [
  { id: 'all', label: 'Everything', emoji: '✨' },
  { id: 'grills', label: 'Grills', emoji: '🔥' },
  { id: 'pasta', label: 'Pasta & Pizza', emoji: '🍝' },
  { id: 'burgers', label: 'Burgers', emoji: '🍔' },
  { id: 'starters', label: 'Starters & Salads', emoji: '🥗' },
  { id: 'desserts', label: 'Desserts', emoji: '🍰' },
];

export type Diet = 'vegetarian' | 'vegan' | 'gluten-free' | 'dairy-free' | 'nut-free' | 'halal';
export type Badge = 'popular' | 'new' | 'chef' | 'seasonal';
export type MenuKind = 'takeaway' | 'dineIn';

/** Where a dish sits on one menu, with that menu's own price (A$ incl. GST). */
export type Placement = {
  /** e.g. 18.9 — leave out until the cafe confirms the price ("Price TBC" is shown) */
  price?: number;
  /** size options with their own prices, e.g. [{ label: 'Small', price: 12 }, { label: 'Large', price: 16 }] */
  sizes?: { label: string; price?: number }[];
};

export type Dish = {
  id: string;
  name: string;
  /** menu section */
  category: Category;
  description: string;
  /** base path without extension, e.g. /images/menu/menu_Dishes_img11 → uses .webp and -sm.webp. Optional. */
  image?: string;
  spice: 0 | 1 | 2 | 3;
  veg?: boolean;
  diet?: Diet[];
  badges?: Badge[];
  signature?: boolean;
  tag?: string;
  /** shown on the home page */
  featured?: boolean;
  /** "Sold out" reason — the dish stays visible but greyed out */
  soldOut?: string;
  /** Which menus the dish is on. Leave out = on both menus (price TBC). {} = on neither. */
  menus?: Partial<Record<MenuKind, Placement>>;
  /** group the dish can be picked under in the catering quote form */
  catering?: 'main' | 'side' | 'dessert';
  /** display price (filled in automatically for the chosen menu) */
  price?: string;
};

// Prices below are placeholders from the dine-in design. The cafe must confirm
// every price before launch (requirements 13.4). Take-away prices are TBC.
const both = (dineIn: number): Dish['menus'] => ({ dineIn: { price: dineIn }, takeaway: {} });
const takeawayOnly: Dish['menus'] = { takeaway: {} };

export const MENU: Dish[] = [
  // ---- Starters & salads ----
  {
    id: 'bruschetta',
    name: 'Bruschetta',
    category: 'starters',
    description: 'Grilled sourdough topped with fresh tomatoes, basil and olive oil.',
    image: '/images/menu/menu_Dishes_img1',
    spice: 0,
    veg: true,
    menus: both(12),
  },
  {
    id: 'caesar',
    name: 'Chicken Caesar Salad',
    category: 'starters',
    description: 'Crisp romaine, grilled chicken, parmesan, croutons and Caesar dressing.',
    image: '/images/menu/menu_Dishes_img2',
    spice: 0,
    menus: both(17),
  },
  {
    id: 'wedges',
    name: 'Bowl of Wedges',
    category: 'starters',
    description: 'Crispy potato wedges, served with sour cream and sweet chilli.',
    image: '/images/menu/menu_Dishes_img3',
    spice: 0,
    veg: true,
    menus: both(10),
  },
  {
    id: 'wings',
    name: 'Buffalo Wings',
    category: 'starters',
    description: 'Crispy chicken wings tossed in tangy buffalo sauce, with blue cheese dip and celery.',
    image: '/images/menu/menu_Dishes_img4',
    spice: 2,
    tag: 'Snack favourite',
    menus: takeawayOnly,
  },
  {
    id: 'meatballs',
    name: 'Beef Meatballs',
    category: 'starters',
    description: 'Pan-browned beef and herb meatballs on fresh rocket, with a tomato and basil dipping sauce.',
    image: '/images/menu/menu_Dishes_img5',
    spice: 0,
    menus: takeawayOnly,
  },
  // ---- Grills ----
  {
    id: 'steak-frites',
    name: 'Steak Frites',
    category: 'grills',
    description: '250g grass-fed sirloin, house fries, seasonal greens and a red wine jus.',
    image: '/images/menu/menu_Dishes_img6',
    spice: 0,
    signature: true,
    tag: 'All-time favourite',
    badges: ['popular'],
    featured: true,
    menus: both(28),
  },
  {
    id: 'grilled-chicken',
    name: 'Herb-Grilled Chicken',
    category: 'grills',
    description: 'Char-grilled chicken breast with herb butter, roasted vegetables and your choice of sauce.',
    image: '/images/menu/menu_Dishes_img7',
    spice: 0,
    menus: both(22),
  },
  {
    id: 'glazed-salmon',
    name: 'Grilled Salmon',
    category: 'grills',
    description: 'Atlantic salmon, lemon butter, seasonal vegetables and herb rice.',
    image: '/images/menu/menu_Dishes_img8',
    spice: 0,
    badges: ['popular'],
    diet: ['gluten-free'],
    menus: both(26),
  },
  {
    id: 'scotch-fillet',
    name: 'Scotch Fillet 300g',
    category: 'grills',
    description: 'Grain-fed scotch fillet seared to your liking, rested and served with seasonal greens and red wine jus.',
    image: '/images/menu/menu_Dishes_img9',
    spice: 0,
    tag: "Chef's special",
    badges: ['chef'],
    diet: ['gluten-free'],
    menus: takeawayOnly,
  },
  {
    id: 'pork-chop',
    name: 'Grilled Pork Chop',
    category: 'grills',
    description: 'Thick-cut pork chop grilled over high heat, with apple slaw and a peppercorn sauce.',
    image: '/images/menu/menu_Dishes_img10',
    spice: 0,
    menus: takeawayOnly,
  },
  // ---- Pasta & pizza ----
  {
    id: 'carbonara',
    name: 'Spaghetti Carbonara',
    category: 'pasta',
    description: 'Classic Italian pasta with crispy bacon, egg and parmesan.',
    image: '/images/menu/menu_Dishes_img11',
    spice: 0,
    signature: true,
    featured: true,
    menus: both(18),
  },
  {
    id: 'margherita',
    name: 'Margherita Pizza',
    category: 'pasta',
    description: 'Tomato, mozzarella and fresh basil on a wood-fired base.',
    image: '/images/menu/menu_Dishes_img12',
    spice: 0,
    veg: true,
    menus: both(20),
  },
  {
    id: 'pepperoni',
    name: 'Pepperoni Pizza',
    category: 'pasta',
    description: 'Classic pepperoni, mozzarella and oregano.',
    image: '/images/menu/menu_Dishes_img13',
    spice: 1,
    menus: both(22),
  },
  {
    id: 'prawn-spaghetti',
    name: 'Garlic Prawn Spaghetti',
    category: 'pasta',
    description: 'King prawns, cherry tomatoes, garlic and a little chilli, tossed through spaghetti with parsley.',
    image: '/images/menu/menu_Dishes_img14',
    spice: 1,
    badges: ['new'],
    menus: takeawayOnly,
  },
  {
    id: 'penne-bolognese',
    name: 'Penne Bolognese',
    category: 'pasta',
    description: 'Slow-cooked beef and tomato ragù over penne, finished with shaved parmesan.',
    image: '/images/menu/menu_Dishes_img15',
    spice: 0,
    menus: takeawayOnly,
  },
  // ---- Burgers ----
  {
    id: 'beef-burger',
    name: 'Classic Beef Burger',
    category: 'burgers',
    description: 'Juicy beef patty, lettuce, tomato, cheese and our house sauce.',
    image: '/images/menu/menu_Dishes_img16',
    spice: 0,
    badges: ['popular'],
    featured: true,
    menus: both(19),
  },
  {
    id: 'chicken-burger',
    name: 'Grilled Chicken Burger',
    category: 'burgers',
    description: 'Grilled chicken, fresh greens, tomato and garlic mayo.',
    image: '/images/menu/menu_Dishes_img17',
    spice: 0,
    menus: both(18),
  },
  {
    id: 'veggie-burger',
    name: 'Veggie Burger',
    category: 'burgers',
    description: 'House-made veggie patty, lettuce, tomato and herb mayo.',
    image: '/images/menu/menu_Dishes_img18',
    spice: 0,
    veg: true,
    menus: both(17),
  },
  {
    id: 'double-cheese',
    name: 'Double Cheeseburger',
    category: 'burgers',
    description: 'Two smashed beef patties, double American cheese, onion and pickles. Big, messy and worth it.',
    image: '/images/menu/menu_Dishes_img19',
    spice: 0,
    menus: takeawayOnly,
  },
  {
    id: 'fried-chicken',
    name: 'Southern Fried Chicken',
    category: 'burgers',
    description: 'Buttermilk-brined chicken pieces in a crunchy, peppery crumb, served with chips and slaw.',
    image: '/images/menu/menu_Dishes_img20',
    spice: 1,
    menus: takeawayOnly,
  },
  // ---- Desserts ----
  {
    id: 'tiramisu',
    name: 'Tiramisu',
    category: 'desserts',
    description: 'Classic Italian dessert with coffee, mascarpone and cocoa.',
    image: '/images/menu/menu_Dishes_img21',
    spice: 0,
    veg: true,
    menus: both(12),
  },
  {
    id: 'cheesecake',
    name: 'Blueberry Cheesecake',
    category: 'desserts',
    description: 'Creamy cheesecake with a blueberry compote.',
    image: '/images/menu/menu_Dishes_img22',
    spice: 0,
    veg: true,
    menus: both(11),
  },
  {
    id: 'choc-cake',
    name: 'Chocolate Fudge Cake',
    category: 'desserts',
    description: 'Rich chocolate cake with a warm fudge sauce.',
    image: '/images/menu/menu_Dishes_img23',
    spice: 0,
    veg: true,
    menus: both(12),
  },
];

// Defaults applied to every dish: veg → vegetarian tag, catering group from the section.
const CATERING_GROUP: Record<Category, Dish['catering']> = {
  grills: 'main',
  pasta: 'main',
  burgers: 'main',
  starters: 'side',
  desserts: 'dessert',
};
for (const d of MENU) {
  if (d.veg && !d.diet?.includes('vegetarian')) d.diet = [...(d.diet ?? []), 'vegetarian'];
  d.catering ??= CATERING_GROUP[d.category];
}

// ---------------------------- Reviews ----------------------------
export const REVIEWS = [
  {
    quote: "If it was closer to home, I'd shut my home kitchen and just eat there! So good! 7 stars!",
    name: 'Priya Singh',
  },
  {
    quote: 'Amazing Sri Lankan food. Staff are great and the food is awesome. Love the lunches… always something new to try.',
    name: 'David Burden',
  },
  {
    quote: 'Amazing food & friendly service, highly recommend Cafe Anthony.',
    name: 'Andrew Steph Preiss',
  },
  {
    quote: 'Good food for the best prices.',
    name: 'Damith Sameera Diunugala',
  },
];

export type NavItem = { to: string; label: string; children?: { to: string; label: string }[] };

export const NAV: NavItem[] = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/our-journey', label: 'Our Journey' },
  {
    to: '/menu',
    label: 'Menu',
    children: [
      { to: '/menu/takeaway', label: 'Take-away' },
      { to: '/menu/dine-in', label: 'Dine-in' },
    ],
  },
  { to: '/catering', label: 'Event Catering' },
  { to: '/contact', label: 'Contact Us' },
];
