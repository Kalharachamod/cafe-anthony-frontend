// ---------------------------------------------------------------
//  Page text and photos (requirements 3.1, 10.11). Staff edit these in
//  the admin under "Pages"; src/lib/content.ts fills them in from the
//  backend. The values below are the built-in fallback.
//  In titles, *stars* mark the words shown in orange.
// ---------------------------------------------------------------

export type Photo = { src: string; alt: string };
export type Hero = { kicker?: string; title?: string; text?: string; image?: Photo };

const HD = '/images/hd/';

export const PAGES = {
  home: {
    hero: {
      kicker: 'Authentic • Fresh • Delicious',
      lines: ['Taste Our', 'Delicious', 'Sri Lankan Food'],
      text: 'From our kitchen to your table,\ntrue Sri Lankan flavours, made with love.',
    },
    featured: { title: 'Featured Dishes', sub: 'Our signature dishes, crafted to delight.' },
  },
  about: {
    hero: {
      kicker: 'About us',
      title: 'Only *Quality* Food',
      text: 'At Cafe Anthony, we are passionate about serving fresh, authentic Sri Lankan meals made with the finest ingredients, warm service, and a true love for great food.',
      image: { src: HD + 'w-green-cafe', alt: 'The Cafe Anthony dining room' },
    } as Hero,
    story: {
      kicker: 'Our story',
      title: 'Welcome to *Café* Anthony',
      text: 'Cafe Anthony began in August 2016 with a simple idea: to serve the best of authentic Sri Lankan cuisine, cooked and presented professionally in a warm, family-run atmosphere. What started as a small kitchen on Magill Road has grown into a favourite spot for food lovers who value taste, quality and great service.',
      image: { src: HD + 'about-chef', alt: 'A chef carefully plating a dish' } as Photo | undefined,
    },
    values: {
      title: 'What We *Stand For*',
      sub: 'Three promises behind every plate.',
      items: [
        { title: 'Quality Food', text: 'Fresh produce and the best ingredients, cooked to order.' },
        { title: 'Customer First', text: 'Your satisfaction, and your spice level, come first.' },
        { title: 'Food Safety', text: 'We follow the Food Act 2001 and EHA safety standards.' },
      ],
    },
    team: {
      kicker: 'Meet our team',
      title: 'The Cafe Anthony *Family*',
      text: 'A small, passionate family team led by Head Chef Anton Fernando: the hands behind every steak, pasta and dessert, dedicated to giving you the best dining experience.',
      photos: [
        { image: { src: HD + 'kitchen-plating', alt: 'Plating up in a busy kitchen' } },
        { image: { src: HD + 'kitchen-pass', alt: 'A chef working at the pass' } },
        { image: { src: HD + 'kitchen-flame', alt: 'Flames rising from a pan on the stove' } },
      ] as { image?: Photo }[],
    },
    gallery: { title: 'Inside Cafe *Anthony*', sub: 'A look inside our cafe and kitchen.' },
  },
  journey: {
    hero: {
      kicker: 'Our journey',
      title: '',
      text: 'From a small family kitchen on Magill Road to ten years of good food and good mood. Scroll through the milestones that made Cafe Anthony.',
      image: { src: HD + 'journey-opening', alt: 'Cafe Anthony on its opening day' },
    } as Hero,
    timeline: { title: 'Our Story *So Far*', sub: 'The milestones since our first day on Magill Road.' },
    finale: { kicker: 'The next chapter' },
  },
  menu: {
    hero: {
      kicker: 'Our menus',
      title: 'How would you like to *eat?*',
      text: "Choose a menu below. Our take-away and dine-in menus can differ in dishes and prices, so each one shows the right price for how you're eating. All prices are in Australian dollars and include GST.",
      image: { src: HD + 'w-mixed-grill', alt: 'A mixed grill platter' },
    } as Hero,
    takeawayHero: {
      kicker: 'Take-away menu',
      title: 'Off the *Grill*',
      text: 'Char-grilled favourites, prepared fresh and packed for you to enjoy at home.',
      image: { src: HD + 'w-steak-frites', alt: 'Steak frites' },
    } as Hero,
    dineInHero: {
      kicker: 'Dine-in menu',
      title: 'Dine-in *Menu*',
      text: 'A relaxed dining experience with our full menu, served fresh at Cafe Anthony.',
      image: { src: HD + 'w-fine-dining', alt: 'Guests being served at a long dining table' },
    } as Hero,
    allergyNotice: '',
  },
  catering: {
    hero: {
      kicker: 'Event catering',
      title: 'Sri Lankan *feasts* for your event',
      text: 'Weddings, birthdays, office lunches and community gatherings: our kitchen cooks for your guests, and we can drop off, serve, or bring a food truck.',
      image: { src: HD + 'w-buffet', alt: 'A catering buffet in silver chafing trays' },
    } as Hero,
    quoteHero: {
      kicker: 'Event catering',
      title: 'Request a *quote*',
      text: 'Seven short steps. This is a request for a quote, so nothing is confirmed until our team contacts you.',
      image: { src: HD + 'journey-catering', alt: 'A cook arranging plated dishes' },
    } as Hero,
    occasions: { kicker: 'What we cater', title: 'Every kind of *occasion*', serveTitle: 'How we serve' },
    slides: { illustrative: true, note: 'Illustrative photos, event photos coming soon' },
    packages: {
      title: 'Choose your *feast*',
      sub: 'Prices are per guest in Australian dollars, including GST. Every quote is tailored to your event.',
      sample: true,
      note: 'Sample packages, final details coming from the cafe',
    },
    testimonials: { title: 'Kind *words*', sub: 'What our catering guests say.' },
    faq: { title: 'Common *questions*', sub: 'Quick answers about catering with us.' },
    cta: {
      kicker: 'Event catering',
      title: 'Planning an *event?*',
      text: "It takes about five minutes. Your request is not a booking: we'll check the details and come back to you with a quote.",
    },
  },
  contact: {
    hero: {
      kicker: 'Contact us',
      title: 'Get in *Touch*',
      text: "We'd love to hear from you. Reach out to us for reservations, takeaway orders, feedback or any enquiries.",
      image: { src: HD + 'w-cafe-terrace', alt: 'Outdoor tables on the cafe terrace' },
    } as Hero,
    messageTitle: 'Send Us a Message',
    infoTitle: 'Contact Information',
  },
  legal: {
    terms: {
      kicker: 'Catering',
      title: 'Terms & cancellation policy',
      body: 'Cafe Anthony will publish its catering terms, deposit and cancellation policy here before online quote requests open.',
    },
    privacy: {
      kicker: 'Your information',
      title: 'Privacy policy',
      body: 'Cafe Anthony will publish how it collects, stores and uses personal information here before online quote requests open.',
    },
  },
};

type Pages = typeof PAGES;

/** Copies published page text over the defaults. Empty values keep the default. */
export function applyPages(remote: Record<string, unknown>) {
  for (const key of Object.keys(PAGES) as (keyof Pages)[]) {
    if (remote[key] && typeof remote[key] === 'object') merge(PAGES[key] as Record<string, unknown>, remote[key] as Record<string, unknown>);
  }
}

function merge(target: Record<string, unknown>, src: Record<string, unknown>) {
  for (const [k, v] of Object.entries(src)) {
    if (v === null || v === undefined || v === '') continue;
    const cur = target[k];
    if (cur && typeof cur === 'object' && !Array.isArray(cur) && typeof v === 'object' && !Array.isArray(v) && !('src' in (v as object))) {
      merge(cur as Record<string, unknown>, v as Record<string, unknown>);
    } else if (Array.isArray(v) && v.length === 0 && Array.isArray(cur)) {
      continue; // an empty list in the admin keeps the built-in one
    } else {
      target[k] = v;
    }
  }
}
