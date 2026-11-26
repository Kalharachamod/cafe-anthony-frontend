import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ChefHat, Heart, Mail, ShieldCheck } from 'lucide-react';
import { Img } from '../components/Dish';
import PageHero, { HeroAccent } from '../components/HeroFrame';
import { Accent, Chips, Page, SectionTitle, SideTitle, reveal } from '../components/ui';
import { SITE } from '../data/site';
import Garnish from '../components/Garnish';
import Gallery from '../components/Gallery';
import { GALLERY, GALLERY_ILLUSTRATIVE } from '../data/about';

const HD = '/images/hd/';

const VALUES = [
  { icon: ChefHat, title: 'Quality Food', text: 'Fresh produce and the best ingredients, cooked to order.' },
  { icon: Heart, title: 'Customer First', text: 'Your satisfaction, and your spice level, come first.' },
  { icon: ShieldCheck, title: 'Food Safety', text: 'We follow the Food Act 2001 and EHA safety standards.' },
];

const KITCHEN = [
  { src: HD + 'kitchen-plating', alt: 'Plating up in a busy kitchen' },
  { src: HD + 'kitchen-pass', alt: 'A chef working at the pass' },
  { src: HD + 'kitchen-flame', alt: 'Flames rising from a pan on the stove' },
];

export default function About() {
  const years = new Date().getFullYear() - SITE.since;

  return (
    <Page>
      {/* 1 · who we are */}
      <PageHero
        kicker="About us"
        title={
          <>
            Only <HeroAccent>Quality</HeroAccent> Food
          </>
        }
        text="At Cafe Anthony, we are passionate about serving fresh, authentic Sri Lankan meals made with the finest ingredients, warm service, and a true love for great food."
        image={HD + 'w-green-cafe'}
      >
        <Chips light items={[`Since ${SITE.since}`, 'Family run', `Head Chef ${SITE.headChef}`]} />
      </PageHero>

      {/* 2 · our story */}
      <section className="relative container-x grid items-center gap-12 py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <Garnish kind="anise" className="-top-20 right-0 w-48" rotate={-19} />
        <Garnish kind="walnuts" className="-right-8 top-[40%] w-32" rotate={13} />
        <Garnish kind="mint" className="-left-4 bottom-[10%] w-32" rotate={-25} />
        <motion.div {...reveal()} className="relative mx-auto w-full max-w-[34rem]">
          <span className="absolute -left-4 -top-4 h-28 w-28 rounded-[1.75rem] bg-brand sm:-left-6 sm:-top-6 sm:h-36 sm:w-36" aria-hidden />
          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] shadow-[0_30px_60px_-30px_rgba(120,50,10,0.6)]">
            <Img src={HD + 'about-chef'} alt="A chef carefully plating a dish" sizes="(max-width: 1024px) 90vw, 560px" className="h-full w-full object-cover object-[center_40%] transition-transform duration-[1.5s] hover:scale-105" />
          </div>
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            whileInView={{ scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5, type: 'spring', stiffness: 160, damping: 14 }}
            className="absolute -bottom-6 right-6 grid h-24 w-24 place-items-center rounded-full bg-white text-center shadow-xl ring-[8px] ring-[#fff1e6]"
          >
            <span>
              <span className="block font-serif text-3xl font-bold leading-none text-brand">{years}+</span>
              <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.14em] text-muted">Years</span>
            </span>
          </motion.div>
        </motion.div>
        <motion.div {...reveal(0.12)}>
          <SideTitle kicker="Our story">
            Welcome to <Accent>Caf&eacute;</Accent> Anthony
          </SideTitle>
          <p className="mt-5 max-w-xl leading-relaxed text-ink/80">
            Cafe Anthony began in August {SITE.since} with a simple idea: to serve the best of authentic Sri Lankan cuisine, cooked and presented professionally in
            a warm, family-run atmosphere. What started as a small kitchen on Magill Road has grown into a favourite spot for food lovers who value taste, quality
            and great service.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link to="/menu" className="btn-primary !px-7 !py-3 shadow-[0_16px_30px_-12px_rgb(var(--brand)/0.8)]">
              View our menu <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/our-journey" className="link-u inline-flex items-center gap-2 text-sm font-semibold text-brand">
              Read our journey <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* 3 · what we stand for */}
      <section className="relative container-x pb-16 lg:pb-20" aria-labelledby="values-h">
        <Garnish kind="walnuts" className="-left-6 bottom-0 w-32" rotate={24} />
        <Garnish kind="cinnamon" className="-right-6 bottom-0 w-44" rotate={-22} />
        <SectionTitle id="values-h" sub="Three promises behind every plate.">
          What We <Accent>Stand For</Accent>
        </SectionTitle>
        <ul className="mx-auto mt-10 grid max-w-5xl gap-5 sm:grid-cols-3">
          {VALUES.map((v, k) => {
            const Icon = v.icon;
            const hot = k === 0;
            return (
              <motion.li
                key={v.title}
                {...reveal(0.1 + k * 0.1)}
                className={`group flex flex-col items-center rounded-[1.75rem] px-6 py-9 text-center shadow-[0_30px_60px_-36px_rgba(120,50,10,0.55)] transition-all duration-500 hover:-translate-y-1 ${
                  hot ? 'bg-brand text-on-brand' : 'bg-white/70 ring-1 ring-white/80 hover:bg-brand hover:text-on-brand'
                }`}
              >
                <Icon className={`h-9 w-9 transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110 ${hot ? '' : 'text-brand group-hover:text-on-brand'}`} strokeWidth={1.6} />
                <h3 className="mt-4 font-serif text-xl font-semibold">{v.title}</h3>
                <p className={`mt-2 max-w-[14rem] text-sm leading-relaxed ${hot ? 'text-on-brand/90' : 'text-ink/70 group-hover:text-on-brand/90'}`}>{v.text}</p>
              </motion.li>
            );
          })}
        </ul>
      </section>

      {/* 4 · the team */}
      <section className="relative container-x grid items-center gap-10 pb-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12 lg:pb-24">
        <Garnish kind="mint" className="left-[30%] -top-4 w-32" rotate={-5} />
        <motion.div {...reveal()}>
          <SideTitle kicker="Meet our team">
            The Cafe Anthony <Accent>Family</Accent>
          </SideTitle>
          <p className="mt-5 max-w-md leading-relaxed text-ink/80">
            A small, passionate family team led by Head Chef {SITE.headChef}: the hands behind every steak, pasta and dessert, dedicated to giving you the best
            dining experience.
          </p>
          <a href={`mailto:${SITE.email}?subject=${encodeURIComponent('Job application, Cafe Anthony')}`} className="link-u mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand">
            <Mail className="h-4 w-4" /> Want to join us? Email your resume
          </a>
        </motion.div>
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {KITCHEN.map((p, k) => (
            <motion.figure key={p.src} {...reveal(0.1 + k * 0.12)} className={`group relative aspect-[3/4] overflow-hidden rounded-[1.5rem] shadow-[0_30px_60px_-36px_rgba(120,50,10,0.6)] ${k ? 'sm:mt-6' : ''}`}>
              <Img src={p.src} alt={p.alt} sizes="(max-width: 1024px) 32vw, 240px" className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-110" />
            </motion.figure>
          ))}
        </div>
      </section>

      {/* 5 · photo gallery of the venue and team (3.3) */}
      {GALLERY.length > 0 && (
        <section className="relative container-x pb-20 lg:pb-24" aria-labelledby="gallery-h">
          <Garnish kind="anise" className="-right-6 -top-10 w-44" rotate={8} />
          <SectionTitle id="gallery-h" sub="A look inside our cafe and kitchen.">
            Inside Cafe <Accent>Anthony</Accent>
          </SectionTitle>
          <div className="mx-auto mt-10 max-w-6xl">
            <Gallery photos={GALLERY} note={GALLERY_ILLUSTRATIVE ? 'Illustrative photos, our own venue and team photos coming soon' : undefined} />
          </div>
        </section>
      )}
    </Page>
  );
}
