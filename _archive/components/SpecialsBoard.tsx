import { motion } from 'framer-motion';
import { HatMark } from './Logo';
import { EASE_OUT } from './Motion';
import { Plate, ScriptTitle } from './Plated';
import { Reveal } from './Reveal';
import { HEAT } from './Showcase';
import { DAY_NAMES, WEEKLY_SPECIALS } from '../data/site';
import { adelaideNow } from '../hooks/useOpenStatus';

/* Dinner specials — bordered board like the foot of a printed menu */
export default function SpecialsBoard() {
  const today = adelaideNow().day;
  return (
    <section className="no-print container-x pb-24 pt-8" aria-label="Dinner specials">
      <Reveal y={40}>
        <div className="slate-card rounded-[6px] px-6 py-12 sm:px-12">
          <span className="gold-frame" />
          <div className="relative text-center">
            <ScriptTitle className="text-5xl sm:text-6xl">Dinner Specials</ScriptTitle>
            <p className="mt-2 text-sm text-muted">Something new every night, alongside our full menu.</p>
          </div>
          <ul className="relative mt-10 grid gap-px overflow-hidden rounded-sm bg-brand/20 sm:grid-cols-2 lg:grid-cols-4">
            {WEEKLY_SPECIALS.map((s, k) => {
              const tonight = s.day === today;
              return (
                <motion.li
                  key={s.day}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: k * 0.08, duration: 0.8, ease: EASE_OUT }}
                  className="flex flex-col items-center bg-[rgb(var(--slate))] px-5 py-8 text-center"
                >
                  <span className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${tonight ? 'text-brand' : 'text-muted'}`}>
                    {DAY_NAMES[s.day]}
                    {tonight && ' · tonight'}
                  </span>
                  <span className="mt-5 block w-24">
                    {s.image ? (
                      <Plate src={s.image} alt={s.name} sizes="96px" className="w-full transition-transform duration-700 hover:rotate-45" />
                    ) : (
                      <span className="plate grid aspect-square w-full place-items-center">
                        <HatMark className="relative h-8 w-10 text-brand" />
                      </span>
                    )}
                  </span>
                  <span className="mt-5 font-display text-2xl text-brand">{s.name}</span>
                  <span className="mt-2 text-xs leading-relaxed text-muted">{s.blurb}</span>
                </motion.li>
              );
            })}
          </ul>
          <p className="relative mt-8 text-center text-xs uppercase tracking-[0.22em] text-muted">
            Heat guide · {HEAT.slice(1).join(' · ')}. Ask us to turn it up or down
          </p>
        </div>
      </Reveal>
    </section>
  );
}
