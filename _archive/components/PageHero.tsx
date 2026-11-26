import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Img } from './Dish';
import { SplitText } from './Reveal';

type Cta = { label: string; to?: string; href?: string };

const EASE = [0.23, 1, 0.32, 1] as const;
const WIPE = [0.77, 0, 0.175, 1] as const;

/**
 * Editorial header for inner pages: giant serif title, a meta row, then a
 * two-photo spread that wipes open and drifts with the scroll.
 */
export default function PageHero({
  eyebrow,
  title,
  accent,
  sub,
  image,
  side,
  badges = [],
  primary,
  secondary,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  sub?: string;
  image: string;
  side?: string;
  badges?: { emoji: string; label: string }[];
  primary?: Cta;
  secondary?: Cta;
}) {
  const ref = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y1 = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);
  const y2 = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);
  const crumb = pathname.replace('/', '').replace(/^\w/, (c) => c.toUpperCase());

  const cta = (c: Cta, cls: string) =>
    c.to ? (
      <Link to={c.to} className={cls}>
        {c.label} <ArrowUpRight className="h-4 w-4" />
      </Link>
    ) : (
      <a href={c.href} className={cls}>
        {c.label} <ArrowUpRight className="h-4 w-4" />
      </a>
    );

  return (
    <section ref={ref} className="on-orange relative isolate overflow-hidden rounded-b-[2.5rem] bg-[rgb(255_107_44)] pb-16 pt-36 lg:min-h-[78svh] lg:rounded-b-[4rem] lg:pb-20 lg:pt-48">
      {/* background photo — slow push-in + parallax, darkened like a candle-lit room */}
      <motion.div style={{ y: y1 }} className="absolute -inset-y-[10%] inset-x-0 -z-20">
        <motion.div className="h-full w-full" initial={{ scale: 1.25 }} animate={{ scale: 1.05 }} transition={{ duration: 2.4, ease: EASE }}>
          <Img src={image} alt="" eager sizes="100vw" className="h-full w-full object-cover [filter:brightness(.55)_saturate(1.1)]" />
        </motion.div>
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[rgb(244_96_32)] via-[rgb(250_104_40/0.9)] to-[rgb(255_107_44/0.45)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[rgb(244_96_32/0.8)] to-transparent" />

      <div className="container-x grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="font-script text-3xl text-brand sm:text-4xl"
          >
            {eyebrow}
          </motion.p>
          <SplitText
            as="h1"
            animateOnMount
            text={title}
            accent={accent}
            delay={0.1}
            className="mt-3 max-w-[16ch] text-5xl leading-[1.02] sm:text-6xl lg:text-7xl"
          />
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 1, ease: WIPE }}
            className="mt-7 flex origin-left items-center gap-3 text-brand"
          >
            <span className="h-px w-24 bg-brand/60" />
            <span className="h-1.5 w-1.5 rotate-45 bg-brand" />
          </motion.div>
          {sub && (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8, ease: EASE }}
              className="mt-6 max-w-lg leading-relaxed text-muted"
            >
              {sub}
            </motion.p>
          )}
          {badges.length > 0 && (
            <motion.ul
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8, ease: EASE }}
              className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink/80"
            >
              {badges.map((b) => (
                <li key={b.label} className="flex items-center gap-2">
                  <span className="h-1 w-1 rotate-45 bg-brand" />
                  {b.label}
                </li>
              ))}
            </motion.ul>
          )}
          {(primary || secondary) && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.8, ease: EASE }}
              className="mt-9 flex flex-wrap gap-3"
            >
              {primary && cta(primary, 'btn-primary')}
              {secondary && cta(secondary, 'btn-ghost')}
            </motion.div>
          )}
        </div>

        {/* framed side photo */}
        <motion.div style={{ y: y2 }} className="relative hidden lg:col-span-4 lg:col-start-9 lg:block">
          <motion.span
            className="absolute -right-4 -top-4 h-full w-full rounded-lg border border-brand/50"
            initial={{ opacity: 0, x: 20, y: -20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ delay: 0.9, duration: 1, ease: EASE }}
          />
          <motion.div
            className="relative aspect-[4/5] overflow-hidden rounded-lg shadow-2xl"
            initial={{ clipPath: 'inset(100% 0 0 0)' }}
            animate={{ clipPath: 'inset(0% 0 0 0)' }}
            transition={{ delay: 0.4, duration: 1.3, ease: WIPE }}
          >
            <Img src={side ?? image} alt="" eager sizes="33vw" className="h-full w-full object-cover" />
          </motion.div>
        </motion.div>
      </div>

      <motion.nav
        aria-label="Breadcrumb"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="container-x mt-14 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted"
      >
        <Link to="/" className="tap-line link-u hover:text-brand">
          Home
        </Link>
        <span className="text-brand">/</span>
        <span className="text-ink">{crumb}</span>
      </motion.nav>
    </section>
  );
}
