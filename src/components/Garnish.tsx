/* ----------------------------------------------------------------
   Food-styling garnish placed around sections, like a styled food
   photo: cinnamon with star anise, cinnamon sticks, fresh mint,
   and walnuts. Real photos with the
   background cut out (public/images/garnish).
   Decorative only: hidden from screen readers and from clicks.
---------------------------------------------------------------- */

const KINDS = {
  /** cinnamon sticks with a star anise */
  anise: { src: 'cinnamon-anise', aspect: '537 / 350' },
  /** cinnamon sticks with a small leaf */
  cinnamon: { src: 'cinnamon-leaf', aspect: '586 / 481' },
  /** fresh mint sprig */
  mint: { src: 'mint', aspect: '700 / 577' },
  /** walnuts with leaves */
  walnuts: { src: 'walnuts', aspect: '408 / 451' },
} as const;

export type GarnishKind = keyof typeof KINDS;

/**
 * One garnish photo. Position it with `className`, e.g.
 * `<Garnish kind="mint" className="right-[4%] -top-6 w-40" rotate={-12} />` inside a `relative` parent.
 * `flip` mirrors it.
 * Shown from the large breakpoint up (`showOnPhone` to show it everywhere).
 */
export default function Garnish({
  kind,
  className = '',
  rotate = 0,
  flip = false,
  showOnPhone = false,
}: {
  kind: GarnishKind;
  className?: string;
  rotate?: number;
  flip?: boolean;
  showOnPhone?: boolean;
}) {
  const k = KINDS[kind];
  const t = [rotate ? `rotate(${rotate}deg)` : '', flip ? 'scaleX(-1)' : ''].filter(Boolean).join(' ');
  return (
    <img
      src={`/images/garnish/${k.src}.webp`}
      alt=""
      aria-hidden
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`pointer-events-none absolute z-10 h-auto max-w-none select-none [filter:drop-shadow(0_16px_14px_rgba(60,30,10,0.28))] ${showOnPhone ? 'block' : 'hidden lg:block'} ${className}`}
      style={{ aspectRatio: k.aspect, transform: t || undefined }}
    />
  );
}
