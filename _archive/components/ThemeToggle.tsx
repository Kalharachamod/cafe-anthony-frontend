import { motion } from 'framer-motion';
import { useTheme } from '../theme/ThemeProvider';

/** Sun ↔ moon morphing toggle; the new theme spills out from the button. */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`relative grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-ink/5 text-ink transition hover:border-brand hover:text-brand ${className}`}
    >
      <motion.svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        animate={{ rotate: dark ? 40 : 90 }}
        transition={{ type: 'spring', stiffness: 200, damping: 14 }}
      >
        <mask id="moon-mask">
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <motion.circle
            r="9"
            fill="black"
            initial={false}
            animate={{ cx: dark ? 17 : 30, cy: dark ? 4 : 0 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
          />
        </mask>
        <motion.circle
          cx="12"
          cy="12"
          fill="currentColor"
          stroke="none"
          mask="url(#moon-mask)"
          initial={false}
          animate={{ r: dark ? 9 : 5 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
        <motion.g animate={{ opacity: dark ? 0 : 1, scale: dark ? 0.4 : 1 }} transition={{ duration: 0.4 }} style={{ originX: '12px', originY: '12px' }}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="1.5" x2="12" y2="3.5" transform={`rotate(${a} 12 12)`} />
          ))}
        </motion.g>
      </motion.svg>
    </button>
  );
}
