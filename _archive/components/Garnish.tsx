import { useId, useMemo, type CSSProperties } from 'react';
import { Leaf } from './ui';

/* ----------------------------------------------------------------
   Garnish scattered in the empty side margins of a section:
   fresh leaves plus Sri Lankan spices (chilli, star anise, cinnamon,
   cardamom, peppercorns, cloves). Positions, sizes and angles are
   random, but seeded by `seed`, so each section always looks the
   same on every visit and nothing jumps on re-render.
---------------------------------------------------------------- */

type P = { className?: string; style?: CSSProperties };
const shadow = 'drop-shadow-[0_10px_10px_rgba(60,30,10,0.25)]';

function Chilli({ className = '', style }: P) {
  const id = useId();
  return (
    <svg viewBox="0 0 90 40" className={`${shadow} ${className}`} style={style} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff5a3c" />
          <stop offset="1" stopColor="#b3170c" />
        </linearGradient>
      </defs>
      <path d="M14 18 C 30 8 60 10 84 30 C 60 26 34 30 16 28 C 10 27 9 21 14 18 Z" fill={`url(#${id})`} />
      <path d="M22 17 C 40 13 58 16 74 25" stroke="#fff" strokeOpacity=".35" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M14 22 C 8 20 4 14 6 6" stroke="#3f7d1e" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M10 22 C 13 17 18 17 20 22 C 17 25 13 25 10 22 Z" fill="#4c8f25" />
    </svg>
  );
}

function StarAnise({ className = '', style }: P) {
  const pts = Array.from({ length: 8 }, (_, k) => k * 45);
  return (
    <svg viewBox="-30 -30 60 60" className={`${shadow} ${className}`} style={style} aria-hidden>
      {pts.map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 -3 C 6 -8 7 -20 0 -27 C -7 -20 -6 -8 0 -3 Z" fill="#7a3b1c" />
          <ellipse cx="0" cy="-14" rx="2.2" ry="4" fill="#c8874a" />
        </g>
      ))}
      <circle r="4" fill="#5a2a12" />
    </svg>
  );
}

function Cinnamon({ className = '', style }: P) {
  return (
    <svg viewBox="0 0 100 26" className={`${shadow} ${className}`} style={style} aria-hidden>
      <rect x="4" y="5" width="92" height="16" rx="7" fill="#9a5426" />
      <rect x="4" y="5" width="92" height="6" rx="3" fill="#c07a3e" />
      <path d="M10 15 H90" stroke="#6e3613" strokeOpacity=".5" strokeWidth="1.5" />
      <ellipse cx="94" cy="13" rx="4" ry="8" fill="#7a3d17" />
      <path d="M94 7 C 90 10 90 16 94 19" stroke="#c07a3e" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

function Cardamom({ className = '', style }: P) {
  const id = useId();
  return (
    <svg viewBox="0 0 50 30" className={`${shadow} ${className}`} style={style} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b5cf6a" />
          <stop offset="1" stopColor="#6d8f2c" />
        </linearGradient>
      </defs>
      <path d="M4 15 C 12 3 34 3 46 15 C 34 27 12 27 4 15 Z" fill={`url(#${id})`} />
      <path d="M8 15 C 18 11 32 11 42 15 M10 18 C 20 21 30 21 40 18" stroke="#56731f" strokeOpacity=".5" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

function Peppercorns({ className = '', style }: P) {
  return (
    <svg viewBox="0 0 40 30" className={`${shadow} ${className}`} style={style} aria-hidden>
      {[
        [10, 18, 6],
        [22, 10, 5],
        [28, 22, 5.5],
      ].map(([x, y, r]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill="#2b1a12" />
          <circle cx={x - r / 3} cy={y - r / 3} r={r / 3} fill="#fff" fillOpacity=".25" />
        </g>
      ))}
    </svg>
  );
}

function Clove({ className = '', style }: P) {
  return (
    <svg viewBox="0 0 20 50" className={`${shadow} ${className}`} style={style} aria-hidden>
      <path d="M9 14 L8 46 Q10 49 12 46 L11 14 Z" fill="#6b3418" />
      <circle cx="10" cy="9" r="6" fill="#7d3f1d" />
      <circle cx="10" cy="9" r="3" fill="#a35a2c" />
    </svg>
  );
}

/** each kind with its size range (rem) */
const KINDS = [
  { C: Leaf, min: 3, max: 4.4, weight: 4 },
  { C: Chilli, min: 3.4, max: 4.6, weight: 2 },
  { C: StarAnise, min: 2, max: 2.8, weight: 2 },
  { C: Cinnamon, min: 3.6, max: 4.8, weight: 1 },
  { C: Cardamom, min: 1.6, max: 2.2, weight: 2 },
  { C: Peppercorns, min: 1.4, max: 2, weight: 2 },
  { C: Clove, min: 0.8, max: 1.1, weight: 1 },
];
const BAG = KINDS.flatMap((k) => Array(k.weight).fill(k) as (typeof KINDS)[number][]);

/** small seeded random generator (mulberry32) */
function rng(seed: string) {
  let a = [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761), 1779033703) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Random leaves and spices in the left and right margins of a section
 * (desktop only, behind the content). Put inside a `relative` section.
 * `count` = how many pieces; taller sections can take more.
 */
export default function Scatter({ seed, count = 4 }: { seed: string; count?: number }) {
  const items = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, (_, k) => {
      const kind = BAG[Math.floor(r() * BAG.length)];
      const left = (k + (r() < 0.5 ? 0 : 1)) % 2 === 0; // roughly alternate sides, with some randomness
      const band = (k + r() * 0.8) / count; // spread down the section
      return {
        kind,
        size: kind.min + r() * (kind.max - kind.min),
        side: left ? { left: `${0.8 + r() * 4}%` } : { right: `${0.8 + r() * 4}%` },
        top: `${4 + band * 88}%`,
        rotate: Math.round(r() * 360),
        opacity: 0.85 + r() * 0.15,
      };
    });
  }, [seed, count]);

  return (
    <span className="pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden md:block" aria-hidden>
      {items.map(({ kind: { C }, size, side, top, rotate, opacity }, k) => (
        <C key={k} className="absolute" style={{ ...side, top, width: `${size}rem`, transform: `rotate(${rotate}deg)`, opacity }} />
      ))}
    </span>
  );
}
