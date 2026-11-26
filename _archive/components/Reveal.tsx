import { motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';

const EASE = [0.23, 1, 0.32, 1] as const;

type Props = {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  className?: string;
  once?: boolean;
};

/** Gentle fade + rise when content scrolls into view. */
export function Reveal({ children, delay = 0, y = 28, x = 0, className, once = true }: Props) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once, margin: '-60px' }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

const wordVariants: Variants = {
  hidden: { y: '110%' },
  show: (i: number) => ({ y: '0%', transition: { duration: 1, delay: i * 0.06, ease: EASE } }),
};

/**
 * Heading whose words rise out of a mask. Words inside `accent` are set in
 * saffron italic — the signature move of the whole site.
 */
export function SplitText({
  text,
  accent,
  className = '',
  wordClassName = '',
  delay = 0,
  as: Tag = 'h2',
  animateOnMount = false,
}: {
  text: string;
  accent?: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  animateOnMount?: boolean;
}) {
  const words = text.split(' ');
  const accentWords = accent ? accent.split(' ') : [];
  const start = accent ? text.split(' ').findIndex((_, i) => words.slice(i, i + accentWords.length).join(' ') === accent) : -1;
  const trigger = animateOnMount
    ? { initial: 'hidden', animate: 'show' }
    : { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '-60px' } };
  return (
    <Tag className={className} aria-label={text}>
      <motion.span {...trigger} className="inline" aria-hidden>
        {words.map((w, i) => {
          const isAccent = start >= 0 && i >= start && i < start + accentWords.length;
          return (
            <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
              <motion.span
                custom={i + delay * 16}
                variants={wordVariants}
                className={`inline-block ${isAccent ? 'pr-[0.06em] italic text-brand' : ''} ${wordClassName}`}
              >
                {w}
                {i < words.length - 1 ? ' ' : ''}
              </motion.span>
            </span>
          );
        })}
      </motion.span>
    </Tag>
  );
}

/** Small numbered label: "(02) — Signature" */
export function Label({ index, children, className = '' }: { index?: string; children: ReactNode; className?: string }) {
  return (
    <Reveal y={10} className={className}>
      <span className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
        {index && <span className="text-brand">({index})</span>}
        <span className="h-px w-8 bg-ink/25" />
        {children}
      </span>
    </Reveal>
  );
}

/** Kept for compatibility — a thin saffron rule. */
export function Divider({ className = '' }: { className?: string; align?: 'center' | 'left' }) {
  return <div className={`h-px w-16 bg-brand ${className}`} aria-hidden />;
}

export function SectionHeading({
  eyebrow,
  title,
  accent,
  index,
  sub,
  align = 'left',
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  index?: string;
  sub?: string;
  align?: 'center' | 'left';
}) {
  if (align === 'center')
    return (
      <div className="mx-auto max-w-3xl text-center">
        <Label index={index}>{eyebrow}</Label>
        <SplitText text={title} accent={accent} className="mt-6 text-5xl leading-[0.95] sm:text-6xl lg:text-7xl" />
        {sub && (
          <Reveal delay={0.15} y={14}>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted">{sub}</p>
          </Reveal>
        )}
      </div>
    );
  return (
    <div className="grid items-end gap-6 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <Label index={index}>{eyebrow}</Label>
        <SplitText text={title} accent={accent} className="mt-6 text-5xl leading-[0.95] sm:text-6xl lg:text-[5.5rem]" />
      </div>
      {sub && (
        <Reveal delay={0.15} y={14} className="lg:col-span-4">
          <p className="max-w-md text-base leading-relaxed text-muted lg:ml-auto">{sub}</p>
        </Reveal>
      )}
    </div>
  );
}
