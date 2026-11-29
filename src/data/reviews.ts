// ----------------------------------------------------------------
//  Google reviews shown on the Home page, copied by hand from
//  Cafe Anthony's Google Maps listing.
//  Used until the live Google connection is switched on (VITE_GOOGLE_MAPS_KEY
//  and VITE_GOOGLE_PLACE_ID): then Google's own data replaces this.
//
//  Copy reviews exactly as written on Google (name, stars, month, text).
//  `partial: true` = only the start of the review was copied; the card then
//  offers "Read more on Google". Update `asOf` whenever the numbers change.
// ----------------------------------------------------------------

export type GoogleReview = { author: string; rating: number; when: string; text: string; partial?: boolean };

/** overall rating and number of reviews, as shown on Google Maps */
export const GOOGLE_SUMMARY = { rating: 4.3, count: 469, asOf: '29 November 2026' };

export const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    author: 'Nisansala Maduwanthi',
    rating: 5,
    when: 'November 2026',
    text: 'Had lunch at Cafe Anthony today and really enjoyed it. We had the rice and curry. Portions were generous with plenty of curries and meat, and everything tasted fresh and satisfying. Service was friendly and attentive. We’ll definitely be back',
  },
  {
    author: 'Charles Jayaruwan',
    rating: 5,
    when: 'June 2026',
    // only the quoted review: the rest of the post was a private note about a bill
    text: '“Amazing food, excellent service, and great value. Every dish was fresh, tasty, and beautifully prepared. Our guests couldn’t stop talking about the food. Thank you, Anton Malli ( Cafe Anthony) for helping make our son’s wedding celebration a great success!”',
  },
  {
    author: 'Aaron',
    rating: 5,
    when: 'July 2026',
    text: "As a regular customer at Cafe Anthony, I've noticed the food just keeps getting better. The flavours are authentic, the portion sizes are generous, and the biryani is really good. Everytime I get food here, I find it consistently enjoyable, and i've noticed that the food quality continue to improve. I really recommend this restaurant to anyone looking for amazing Sri Lankan food in Adelaide.",
  },
  {
    author: 'HARI DAS',
    rating: 5,
    when: 'September 2026',
    text: 'Very good sri lankan food - kothu parota was fabulous',
  },
];
