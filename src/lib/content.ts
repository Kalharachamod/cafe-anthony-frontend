// ---------------------------------------------------------------
//  Live content from the backend (B7).
//  Before the app starts, the content published in the admin is loaded
//  from VITE_API_URL/api/site-content and copied over the built-in data
//  in src/data, keeping the same TypeScript types. Then the app is loaded.
//  - the last copy is kept on the device, so menus work offline (11.5)
//  - if the backend can't be reached, the last copy or the built-in data is used
//  - ?preview=<token> (from the admin's Preview button) shows drafts (10.15)
// ---------------------------------------------------------------
import { CATEGORIES, CLOSURES, HOURS, MENU, SISTER_BRANDS, SITE, setNotice, type Dish } from '../data/site';
import { ADDONS, BLOCKED_DATES, CATERING_FAQ, CATERING_SETTINGS, CATERING_TESTIMONIALS, DELIVERY_ZONES, PACKAGES, SLIDES } from '../data/catering';
import { MILESTONES } from '../data/journey';
import { GALLERY, setGalleryIllustrative } from '../data/about';
import { applyPages } from '../data/pages';

// "same-origin": the backend is behind this website's own address (phone testing through a tunnel)
const API_SETTING = import.meta.env.VITE_API_URL ?? '';
const API = API_SETTING === 'same-origin' ? '' : API_SETTING.replace(/\/$/, '');
const STORE = 'ca-content-v1';
const PREVIEW = 'ca-preview';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Content = Record<string, any>;

/** True while showing unpublished drafts from the admin. */
export let previewing = false;

/** Replaces the items of a built-in list, keeping the same array (other modules hold it). */
function replace<T>(target: T[], items: T[] | undefined) {
  if (Array.isArray(items)) target.splice(0, target.length, ...items);
}

export function applyContent(c: Content) {
  if (c.site) Object.assign(SITE as object, c.site);
  replace(SISTER_BRANDS, c.sisterBrands);
  if ('notice' in c) setNotice(c.notice ?? null);
  if (c.hours) for (const [day, h] of Object.entries(c.hours)) (HOURS as Record<number, unknown>)[Number(day)] = h;
  replace(CLOSURES, c.closures);
  if (Array.isArray(c.categories)) replace(CATEGORIES, [CATEGORIES.find((x) => x.id === 'all')!, ...c.categories]);
  if (Array.isArray(c.menu)) replace(MENU, (c.menu as Dish[]).map((d) => ({ ...d, veg: d.veg ?? d.diet?.includes('vegetarian') })));
  replace(MILESTONES, c.milestones);
  const k = c.catering ?? {};
  replace(PACKAGES, k.packages);
  replace(ADDONS, k.addons);
  replace(DELIVERY_ZONES, k.deliveryZones);
  replace(BLOCKED_DATES, k.blockedDates);
  if (k.settings) Object.assign(CATERING_SETTINGS, k.settings);
  replace(SLIDES, k.slides);
  replace(CATERING_FAQ, k.faq);
  replace(CATERING_TESTIMONIALS, k.testimonials);
  if (c.about) {
    replace(GALLERY, c.about.gallery);
    setGalleryIllustrative(!!c.about.illustrative);
  }
  if (c.pages) applyPages(c.pages);
}

async function fetchContent(token: string | null, ms: number): Promise<Content> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const url = `${API}/api/site-content${token ? `?preview=${encodeURIComponent(token)}` : ''}`;
    const res = await fetch(url, { signal: ctrl.signal, cache: token ? 'no-store' : 'default' });
    if (!res.ok) throw new Error(`Content request failed: ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// a draft-preview token from the backend: base64url(payload).expiry.signature
const TOKEN_SHAPE = /^[w-]{1,2048}.d{1,12}.[w-]{1,256}$/;
const validToken = (t: string | null) => (t && TOKEN_SHAPE.test(t) ? t : null);

function previewToken() {
  try {
    // only a well-formed token is stored or sent (anything else in ?preview= is ignored)
    const p = validToken(new URLSearchParams(location.search).get('preview'));
    if (p) {
      sessionStorage.setItem(PREVIEW, p);
      const clean = new URL(location.href);
      clean.searchParams.delete('preview');
      history.replaceState(history.state, '', clean.toString());
    }
    return p ?? validToken(sessionStorage.getItem(PREVIEW));
  } catch {
    return null;
  }
}

/** Loads the content before the app starts. Never throws: the built-in data is the last resort. */
export async function loadContent() {
  if (!API_SETTING) return;
  const token = previewToken();
  if (token) {
    try {
      applyContent(await fetchContent(token, 8000));
      previewing = true;
      return;
    } catch {
      sessionStorage.removeItem(PREVIEW); // expired: fall back to the published site
    }
  }
  let cached: Content | null = null;
  try {
    cached = JSON.parse(localStorage.getItem(STORE) ?? 'null');
  } catch {
    cached = null;
  }
  const request = fetchContent(null, 10000);
  try {
    // with a saved copy, don't keep the visitor waiting on a slow connection
    const fresh = await (cached ? Promise.race([request, new Promise<never>((_, no) => setTimeout(() => no(new Error('slow')), 1500))]) : request);
    applyContent(fresh);
    save(fresh);
    return;
  } catch {
    request.then(save).catch(() => {}); // ready for the next visit
  }
  if (cached) applyContent(cached);
}

function save(c: Content) {
  try {
    localStorage.setItem(STORE, JSON.stringify(c));
  } catch {
    /* storage full or private mode */
  }
}

/** Leaves preview mode (the banner's "Exit preview" button). */
export function exitPreview() {
  try {
    sessionStorage.removeItem(PREVIEW);
  } catch {
    /* ignore */
  }
  location.reload();
}
