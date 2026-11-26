/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  // hover: styles only on devices that can hover (no "stuck" hover after a tap on phones)
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        'bg-soft': token('bg-soft'),
        surface: token('surface'),
        ink: token('ink'),
        muted: token('muted'),
        brand: token('brand'),
        'on-brand': token('on-brand'),
        slate: token('slate'),
        chili: token('chili'),
        gold: token('gold'),
        leaf: token('leaf'),
        maroon: token('maroon'),
        cream: token('cream'),
        'cream-ink': token('cream-ink'),
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        heading: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        script: ['Satisfy', 'cursive'],
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        steam: {
          '0%': { transform: 'translateY(0) scaleX(1)', opacity: '0' },
          '20%': { opacity: '.55' },
          '100%': { transform: 'translateY(-120px) scaleX(1.8)', opacity: '0' },
        },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-14px)' } },
        spinSlow: { to: { transform: 'rotate(360deg)' } },
        shine: { from: { backgroundPosition: '200% center' }, to: { backgroundPosition: '-200% center' } },
        pulseRing: {
          '0%': { transform: 'scale(.9)', opacity: '.7' },
          '100%': { transform: 'scale(1.9)', opacity: '0' },
        },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        'marquee-fast': 'marquee 24s linear infinite',
        steam: 'steam 4s ease-out infinite',
        float: 'float 6s ease-in-out infinite',
        'spin-slow': 'spinSlow 60s linear infinite',
        shine: 'shine 6s linear infinite',
        'pulse-ring': 'pulseRing 1.8s ease-out infinite',
      },
    },
  },
  plugins: [],
};
