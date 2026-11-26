// ---------------------------------------------------------------
//  About Us photo gallery of the venue and team (requirement 3.3).
//  ⚠ ILLUSTRATIVE PHOTOS until Cafe Anthony supplies its own venue
//  and team photos: replace each `src` (base path, no extension;
//  needs <name>.webp and <name>-sm.webp) and set GALLERY_ILLUSTRATIVE
//  to false. Later this list comes from the admin area (backend).
// ---------------------------------------------------------------

export type GalleryPhoto = { src: string; alt: string; caption?: string };

export let GALLERY_ILLUSTRATIVE = true;
export function setGalleryIllustrative(v: boolean) {
  GALLERY_ILLUSTRATIVE = v;
}

export const GALLERY: GalleryPhoto[] = [
  // 4K photo sets: each has <name>.webp, -sm, -2k and -4k files, so big and sharp screens get full detail
  { src: '/images/hd/w-fine-dining', alt: 'Guests being served plated dishes at a long dining table', caption: 'Dinner service' },
  { src: '/images/hd/journey-catering', alt: 'A cook arranging plated dishes on the kitchen pass', caption: 'Our team at work' },
  { src: '/images/hd/w-chef-plating', alt: 'A chef carefully plating a dish under warm lights', caption: 'Plating up' },
  { src: '/images/hd/w-cafe-terrace', alt: 'Outdoor tables and a chalkboard menu on a cafe terrace', caption: 'Outside seating' },
  { src: '/images/hd/w-latte', alt: 'Two lattes with latte art on a table among plants', caption: 'Fresh coffee' },
  { src: '/images/hd/w-buffet', alt: 'A catering buffet of dishes in silver chafing trays', caption: 'Ready for your event' },
];
