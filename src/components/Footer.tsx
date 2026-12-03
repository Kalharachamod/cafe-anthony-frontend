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
      <Garnish kind="mint" className="bottom-24 left-[1%] w-24" rotate={-2} />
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
        <div className="container-x grid grid-cols-1 items-center justify-items-center gap-4 py-5 text-xs text-muted sm:grid-cols-3 sm:justify-items-stretch">
          <p className="sm:justify-self-start">© {new Date().getFullYear()} Cafe Anthony. All rights reserved.</p>
          <button type="button" onClick={() => scrollToTop(false)} className="tap-line link-u hover:text-brand sm:justify-self-center">
            Back to top ↑
          </button>
          <div className="sm:justify-self-end">
            <BuiltBy />
          </div>
        </div>
      </div>
    </footer>
  );
}

/**
 * Round "DESIGNED & BUILT BY PANURGIC" badge: the words turn slowly around the blue Panurgic "P".
 * Links to the Panurgic website in a new tab. On hover the ring turns faster and the P pops.
 * The ring stands still for visitors who switch off motion.
 */
function BuiltBy() {
  return (
    <a
      href="https://panurgic.com.au/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Designed and built by Panurgic (opens in a new tab)"
      title="Designed & built by Panurgic"
      className="group relative grid h-[5.5rem] w-[5.5rem] place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <svg
        viewBox="0 0 100 100"
        aria-hidden
        className="absolute inset-0 h-full w-full animate-[spin_16s_linear_infinite] text-brand/80 transition-colors group-hover:text-brand group-hover:[animation-duration:6s] motion-reduce:animate-none"
      >
        <defs>
          <path id="built-by-ring" d="M50,50 m-39,0 a39,39 0 1,1 78,0 a39,39 0 1,1 -78,0" />
        </defs>
        <text className="fill-current font-sans text-[9.5px] font-bold uppercase">
          <textPath href="#built-by-ring" textLength="243" lengthAdjust="spacing">
            Designed &amp; built by Panurgic •
          </textPath>
        </text>
      </svg>
      <img
        src="/images/logo/panurgic-p.webp"
        alt=""
        width={192}
        height={192}
        loading="lazy"
        decoding="async"
        className="h-7 w-7 transition-transform duration-300 group-hover:scale-125"
      />
    </a>
  );
}
