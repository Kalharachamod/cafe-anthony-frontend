import { PushOptIn } from './AppShell';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone, Truck } from 'lucide-react';
import { DAY_NAMES, HOURS, NAV, SISTER_BRANDS, SITE } from '../data/site';
import { fmtHour, useOpenStatus } from '../hooks/useOpenStatus';
import { scrollToTop } from '../hooks/useSmoothScroll';
import Logo from './Logo';
import { SocialIcons } from './Navbar';
import Garnish from './Garnish';

const EASE = [0.23, 1, 0.32, 1] as const;
const span = (d: number) => {
  const h = HOURS[d];
  return h ? `${fmtHour(h.open)} – ${fmtHour(h.close)}` : 'Closed';
};

const col = (k: number) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { delay: k * 0.08, duration: 0.8, ease: EASE },
});

function Heading({ children }: { children: string }) {
  return <h3 className="font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-ink">{children}</h3>;
}

export default function Footer() {
  const status = useOpenStatus();
  const order = [1, 2, 3, 4, 5, 6, 0];

  return (
    <footer className="on-dark relative overflow-hidden bg-[#36180e] [--bg:54_24_14] [--bg-soft:66_32_20]">
      <Garnish kind="mint" className="bottom-14 left-[2%] w-32" rotate={-2} />
      {/* gold rule that draws in */}
      <motion.div
        className="h-px origin-left bg-gradient-to-r from-transparent via-brand to-transparent"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: EASE }}
      />

      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        <motion.div {...col(0)} className="lg:col-span-3">
          <Logo light />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
            Good food, good mood. Authentic Sri Lankan cooking on Magill Road since {SITE.since}.
          </p>
          <SocialIcons className="mt-6" />
        </motion.div>

        <motion.div {...col(1)} className="lg:col-span-2 lg:border-l lg:border-white/10 lg:pl-8">
          <Heading>Quick links</Heading>
          <ul className="mt-5 space-y-2.5 text-sm text-muted">
            {NAV.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="tap-line link-u hover:text-brand">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div {...col(2)} className="lg:col-span-2 lg:border-l lg:border-white/10 lg:pl-8">
          <Heading>Our food trucks</Heading>
          <ul className="mt-5 space-y-2.5 text-sm text-muted">
            {SISTER_BRANDS.map((b) => (
              <li key={b.name} className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-brand" aria-hidden />
                {b.url ? (
                  <a href={b.url} target="_blank" rel="noreferrer" className="tap-line link-u hover:text-brand">
                    {b.name}
                  </a>
                ) : (
                  <span>{b.name}</span>
                )}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div {...col(3)} className="lg:col-span-2 lg:border-l lg:border-white/10 lg:pl-8">
          <Heading>Contact us</Heading>
          <ul className="mt-5 space-y-3 text-sm text-muted">
            <li>
              <a href={SITE.mapsLink} target="_blank" rel="noreferrer" className="flex gap-2.5 hover:text-brand">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>
                  {SITE.address.line1}
                  <br />
                  {SITE.address.line2}
                </span>
              </a>
            </li>
            <li>
              <a href={SITE.phoneHref} className="flex gap-2.5 hover:text-brand">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> {SITE.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className="flex gap-2.5 break-all hover:text-brand">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> {SITE.email}
              </a>
            </li>
          </ul>
        </motion.div>

        <motion.div {...col(4)} className="sm:col-span-2 lg:col-span-3 lg:border-l lg:border-white/10 lg:pl-8">
          <Heading>Opening hours</Heading>
          <ul className="mt-5 space-y-1.5 text-sm">
            {order.map((d) => (
              <li key={d} className={`flex justify-between gap-4 ${d === status.day ? 'font-semibold text-brand' : 'text-muted'}`}>
                <span>{DAY_NAMES[d]}</span>
                <span className="tabular-nums">{span(d)}</span>
              </li>
            ))}
          </ul>
          <a href={SITE.phoneHref} className="btn-primary mt-6 w-full justify-between">
            Call to order <ArrowUpRight className="h-4 w-4" />
          </a>
          <PushOptIn className="mt-5" />
        </motion.div>
      </div>

      <div className="border-t border-ink/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} Cafe Anthony. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <button type="button" onClick={() => scrollToTop(false)} className="tap-line link-u hover:text-brand">
              Back to top ↑
            </button>
            <BuiltBy />
          </div>
        </div>
      </div>
    </footer>
  );
}

/**
 * "Designed & built by Panurgic" badge: the words turn slowly in a circle around a "P",
 * faster on hover; it links to the Panurgic website in a new tab. Still for reduced motion.
 */
function BuiltBy() {
  const words = 'DESIGNED & BUILT BY PANURGIC • ';
  return (
    <a
      href="https://panurgic.com.au/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Designed and built by Panurgic (opens in a new tab)"
      title="Designed & built by Panurgic"
      className="group relative grid h-[4.5rem] w-[4.5rem] shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-[spin_14s_linear_infinite] group-hover:[animation-duration:5s] motion-reduce:animate-none" aria-hidden>
        <defs>
          <path id="built-by-ring" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="fill-[#c2733f] font-sans text-[9.5px] font-bold uppercase tracking-[0.18em] transition-colors duration-300 group-hover:fill-[#ff9a4d]">
          <textPath href="#built-by-ring" textLength="236" lengthAdjust="spacing">
            {words}
          </textPath>
        </text>
      </svg>
      <span className="font-serif text-xl font-bold text-[#f5a623] transition-transform duration-500 group-hover:scale-125" aria-hidden>
        P
      </span>
    </a>
  );
}
