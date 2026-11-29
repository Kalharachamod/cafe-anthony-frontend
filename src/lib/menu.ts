import { CATEGORIES, MENU, type Badge, type Category, type Diet, type Dish, type MenuKind } from '../data/site';

export const MENUS: Record<MenuKind, { title: string; short: string; path: string; blurb: string; image: string }> = {
  takeaway: {
    title: 'Take-away Menu',
    short: 'Take-away',
    path: '/menu/takeaway',
    blurb: 'Call ahead and pick up hot, fresh food to enjoy at home.',
    image: '/images/home/home_MenuChoice_img1',
  },
  dineIn: {
    title: 'Dine-in Menu',
    short: 'Dine-in',
    path: '/menu/dine-in',
    blurb: 'Sit down with us on Magill Road for lunch or dinner, served to your table.',
    image: '/images/home/home_MenuChoice_img2',
  },
};

export const DIETS: { id: Diet; label: string; abbr: string }[] = [
  { id: 'vegetarian', label: 'Vegetarian', abbr: 'V' },
  { id: 'vegan', label: 'Vegan', abbr: 'VG' },
  { id: 'gluten-free', label: 'Gluten free', abbr: 'GF' },
  { id: 'dairy-free', label: 'Dairy free', abbr: 'DF' },
  { id: 'nut-free', label: 'Nut free', abbr: 'NF' },
  { id: 'halal', label: 'Halal', abbr: 'H' },
];

export const BADGES: Record<Badge, string> = {
  popular: 'Popular',
  new: 'New',
  chef: "Chef's choice",
  seasonal: 'Seasonal',
};

/** Menu sections in the order staff choose, with optional service hours. */
export const SECTIONS: { id: Category; label: string; hours?: Partial<Record<MenuKind, string>> }[] = CATEGORIES.filter(
  (c) => c.id !== 'all',
).map((c) => ({ id: c.id as Category, label: c.label, hours: c.hours }));

export const aud = (n: number) => `$${n.toFixed(2)}`;

/** Placement of a dish on a menu (undefined = not on that menu). */
export function placement(d: Dish, menu: MenuKind) {
  if (!d.menus) return {}; // no placements set yet = on both menus, price TBC
  return d.menus[menu];
}

/** "Price TBC", "$18.90" or "Small $12.00 · Large $16.00". */
export function priceLabel(d: Dish, menu: MenuKind) {
  const p = placement(d, menu);
  if (!p) return '';
  if (p.sizes?.length) return p.sizes.map((s) => `${s.label} ${s.price != null ? aud(s.price) : 'TBC'}`).join(' · ');
  return p.price != null ? aud(p.price) : 'Price TBC';
}

/** Dishes on a menu, with `price` filled in for that menu. */
export function dishesFor(menu: MenuKind): Dish[] {
  return MENU.filter((d) => placement(d, menu)).map((d) => ({ ...d, price: priceLabel(d, menu) }));
}
