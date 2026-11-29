// ---------------------------------------------------------------
//  Our Journey: milestones, shown in this order (2016 → 2026).
//  Add, edit, reorder or remove entries; future milestones are fine.
//  The years after 2016 and the wording come from the approved design
//  and still need to be confirmed by the cafe.
// ---------------------------------------------------------------

export type Milestone = {
  id: string;
  /** shown as the big date, e.g. 'August 2016' or '2019' */
  date: string;
  title: string;
  text: string;
  /** optional photo (base path, no extension) or video */
  image?: string;
  /** which part of the photo stays in view when it is cropped, e.g. '50% 40%' (default: centre) */
  focus?: string;
  video?: { src: string; poster?: string };
  /** the end point of the journey, shown as the anniversary banner */
  anniversary?: boolean;
};

export const MILESTONES: Milestone[] = [
  {
    id: 'opening',
    date: 'August 2016',
    title: 'Cafe Anthony opens on Magill Road',
    text: 'A small family kitchen at St Morris opens its doors, serving honest, generous goodness made from scratch.',
    image: '/images/our-journey/ourJourney_Milestones_img1',
  },
  {
    id: 'menu',
    date: '2018',
    title: 'Growing Our Menu',
    text: 'We introduced new favourites and expanded our menu, bringing more variety to our guests.',
    image: '/images/our-journey/ourJourney_Milestones_img2',
  },
  {
    id: 'community',
    date: '2020',
    title: 'A Stronger Community',
    text: 'Through a challenging time, we continued to serve comfort food and stayed connected with our loyal customers.',
    image: '/images/our-journey/ourJourney_Milestones_img3',
    focus: '50% 62%',
  },
  {
    id: 'experience',
    date: '2022',
    title: 'Enhancing the Experience',
    text: 'We refreshed our space, improved our services, and focused on creating a more memorable dining experience.',
    image: '/images/our-journey/ourJourney_Milestones_img4',
    focus: '60% 40%',
  },
  {
    id: 'catering',
    date: '2024',
    title: 'Catering & Events',
    text: 'We began offering event catering, bringing our signature flavours to celebrations and special occasions across the community.',
    image: '/images/event-catering/eventCatering_Hero_img1',
  },
  {
    id: 'ten-years',
    date: '2026',
    title: 'Our Tenth Anniversary',
    text: "A proud milestone: 10 years of great food, loyal guests and a journey we're excited to continue.",
    image: '/images/menu/menu_Dishes_img21',
    focus: '50% 78%',
    anniversary: true,
  },
];
