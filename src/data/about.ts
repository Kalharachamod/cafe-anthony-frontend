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
  { src: '/images/menu/menu_DineInHero_img1', alt: 'Guests being served plated dishes at a long dining table', caption: 'Dinner service' },
  { src: '/images/our-journey/ourJourney_Milestones_img3', alt: 'A cook arranging plated dishes on the kitchen pass', caption: 'Our team at work' },
  { src: '/images/about-us/aboutUs_Gallery_img3', alt: 'A chef carefully plating a dish under warm lights', caption: 'Plating up' },
  { src: '/images/contact-us/contactUs_Hero_img1', alt: 'Outdoor tables and a chalkboard menu on a cafe terrace', caption: 'Outside seating' },
  { src: '/images/about-us/aboutUs_Gallery_img5', alt: 'Two lattes with latte art on a table among plants', caption: 'Fresh coffee' },
  { src: '/images/event-catering/eventCatering_Hero_img1', alt: 'A catering buffet of dishes in silver chafing trays', caption: 'Ready for your event' },
];
