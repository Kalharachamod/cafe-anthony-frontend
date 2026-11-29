import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, MapPin } from 'lucide-react';
import CtaBand, { BandAccent, bandBtn } from './CtaBand';
import { cardCls, reveal as view } from './ui';
import { SITE } from '../data/site';

/* ----------------------------------------------------------------
   Blocks shared by the Contact and Request-a-quote pages:
   the "Find Us on Map" card and the "Planning an Event?" banner.
---------------------------------------------------------------- */


export function MapCard({ delay = 0, className = '' }: { delay?: number; className?: string }) {
  return (
    <motion.div
      {...view(delay)}
      className={`${cardCls} ${className}`}
    >
      <h2 className="flex items-center gap-3 font-serif text-2xl font-semibold sm:text-[1.7rem]">
        <MapPin className="h-7 w-7 shrink-0 text-brand" strokeWidth={1.8} />
        Find Us on Map
      </h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="relative h-52 overflow-hidden rounded-2xl border border-ink/10 sm:h-48">
          <iframe
            title="Map to Cafe Anthony"
            src={SITE.mapsEmbed}
            className="map-themed absolute inset-0 h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <a
          href={SITE.mapsLink}
          target="_blank"
          rel="noreferrer"
          className="btn justify-center border border-brand !px-5 !py-3 text-sm text-brand hover:bg-brand hover:text-on-brand"
        >
          <ExternalLink className="h-4 w-4" /> Open in Google Maps
        </a>
      </div>
    </motion.div>
  );
}

/** "Planning an Event?" closing band (Contact and Request-a-quote pages). */
export function EventBanner({ to = '/catering', label = 'Enquire for Catering' }: { to?: string; label?: string }) {
  return (
    <CtaBand
      kicker="Event catering"
      title={
        <>
          Planning an <BandAccent>Event?</BandAccent>
        </>
      }
      text="From private parties to corporate events, we offer flexible catering solutions tailored to you: custom menus, on-site or off-site catering."
      image="/images/event-catering/eventCatering_Hero_img1"
      imageAlt="Catering trays of grilled meats and sides"
    >
      <Link to={to} className={bandBtn}>
        {label} <ArrowUpRight className="h-4 w-4" />
      </Link>
    </CtaBand>
  );
}
