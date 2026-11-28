import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronDown, Download, Megaphone, X } from 'lucide-react';
import { openInstall, useInstallButton } from './AppShell';
import Logo from './Logo';
import { NAV, NOTICE, SITE, type NavItem } from '../data/site';
import { useOpenStatus } from '../hooks/useOpenStatus';

const EASE = [0.23, 1, 0.32, 1] as const;

const SOCIAL = [
  { n: 'Facebook', href: SITE.social.facebook, d: 'M14 8h2V5h-2.5C10.6 5 10 6.9 10 8.6V10H8v3h2v7h3v-7h2.3l.4-3H13V9c0-.6.3-1 1-1z' },
  { n: 'Tripadvisor', href: SITE.social.tripadvisor, d: 'M7 10.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zm10 0a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM12 7c-2.5 0-4.6.6-6.3 1.6H3.5l1.4 1.6A4 4 0 1011 14.6l1 1.4 1-1.4a4 4 0 106.1-4.4l1.4-1.6h-2.2C16.6 7.6 14.5 7 12 7z' },
  { n: 'Yelp', href: SITE.social.yelp, d: 'M11 3.5c.9-.4 1.5.1 1.5 1V12c0 .8-.9 1-1.3.4L7.4 6.6c-.4-.6-.2-1.2.5-1.6.9-.6 2.1-1.1 3.1-1.5zM14.6 13.7l3.7 1.4c.7.3.8 1 .4 1.6a7.6 7.6 0 01-1.6 2c-.6.5-1.3.3-1.6-.4l-1.8-3.6c-.4-.7.2-1.3.9-1zM14 11.3l3.6-1.8c.7-.4 1.4-.1 1.6.6.2.8.3 1.6.3 2.5 0 .8-.6 1.2-1.3 1l-3.9-.9c-.8-.2-.9-1.1-.3-1.4z' },
];

export function SocialIcons({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {SOCIAL.map((s) => (
        <a
          key={s.n}
          href={s.href}
          target="_blank"
          rel="noreferrer"
          aria-label={s.n}
          className="tap-expand grid h-7 w-7 place-items-center rounded-full border border-ink/20 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand hover:bg-brand hover:text-on-brand"
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
            <path d={s.d} />
          </svg>
        </a>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------
   Notice banner (closures / announcements) — set NOTICE in site.ts
------------------------------------------------------------------- */
const NOTICE_KEY = 'ca-notice-closed';
function useNotice() {
  const [shown, setShown] = useState(() => {
    if (!NOTICE) return false;
    try {
      return localStorage.getItem(NOTICE_KEY) !== NOTICE.id;
    } catch {
      return true;
    }
  });
  const close = () => {
    setShown(false);
    try {
      if (NOTICE) localStorage.setItem(NOTICE_KEY, NOTICE.id);
    } catch {
      /* private mode */
    }
  };
  return { shown: shown && !!NOTICE, close };
}

function NoticeBar({ onClose }: { onClose: () => void }) {
  if (!NOTICE) return null;
  return (
    <div role="region" aria-label="Notice" className="bg-[#18130f] text-white">
      <div className="container-x flex items-center gap-3 py-2 text-[13px] sm:text-sm">
        <Megaphone className="h-4 w-4 shrink-0 text-[#ff8a50]" aria-hidden />
        <p className="flex-1">
          {NOTICE.text}
          {NOTICE.link && (
            <>
              {' '}
              <Link to={NOTICE.link.to} className="font-semibold underline underline-offset-2">
                {NOTICE.link.label}
              </Link>
            </>
          )}
        </p>
        <button type="button" onClick={onClose} aria-label="Close notice" className="tap-expand grid h-7 w-7 shrink-0 place-items-center rounded-full hover:bg-white/10">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
   Desktop "Menu" item with its Take-away / Dine-in dropdown
------------------------------------------------------------------- */
/** pill link: the current page sits in a dark pill, others turn orange on hover */
function pillClass(isActive: boolean) {
  return `relative isolate block rounded-full px-4 py-2 text-[14px] font-semibold transition-colors duration-300 ${
    isActive ? 'text-white' : 'text-ink/85 hover:bg-brand/10 hover:text-brand'
  }`;
}

/** The orange "current page" pill: one shared shape that slides from link to link. */
function ActivePill({ on }: { on: boolean }) {
  if (!on) return null;
  return (
    <motion.span
      layoutId="nav-active-pill"
      aria-hidden
      className="absolute inset-0 -z-10 rounded-full bg-brand shadow-[0_8px_18px_-10px_rgb(var(--brand)/0.8)]"
      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
    />
  );
}

/** Links drop in one after another when the site opens. */
const linkIn = {
  hidden: { opacity: 0, y: -14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.23, 1, 0.32, 1] } },
};

function DropdownItem({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const active = pathname.startsWith(item.to);
  const wrap = useRef<HTMLLIElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <motion.li
      ref={wrap}
      variants={linkIn}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => {
        if (!wrap.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false);
          wrap.current?.querySelector<HTMLButtonElement>('button')?.focus();
        }
      }}
    >
      <div className="flex items-center">
        <Link to={item.to} className={`${pillClass(active)} !pr-1.5`}>
          <ActivePill on={active} />
          {item.label}
        </Link>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={`${item.label} options`}
          className="tap-expand grid h-6 w-6 place-items-center rounded-full text-ink/70 hover:text-brand"
        >
          <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6, transition: { duration: 0.15 } }}
            transition={{ duration: 0.3, ease: EASE }}
            className="absolute left-1/2 top-full z-10 min-w-[13rem] -translate-x-1/2 pt-3"
          >
            <li className="overflow-hidden rounded-2xl bg-surface p-2 text-ink shadow-[0_24px_50px_-20px_rgba(0,0,0,0.45)] ring-1 ring-black/5 [--ink:28_24_22] [--surface:255_255_255]">
              {item.children!.map((c) => (
                <NavLink
                  key={c.to}
                  to={c.to}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                      isActive ? 'bg-[#f56424] text-white' : 'text-[#1c1816] hover:bg-[#f56424]/10 hover:text-[#f56424]'
                    }`
                  }
                >
                  {c.label} menu <ArrowUpRight className="h-4 w-4" />
                </NavLink>
              ))}
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

export default function Navbar() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const canInstall = useInstallButton();
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState(false);
  const { pathname } = useLocation();
  const status = useOpenStatus();
  const notice = useNotice();
  const header = useRef<HTMLElement>(null);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > 600 && y > prev + 2 && !open);
    if (y < prev - 2) setHidden(false);
  });

  useEffect(() => {
    setOpen(false);
    setSub(false);
  }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  // --hdr = visible header height, so sticky bars (menu sections) sit just below it
  useEffect(() => {
    const el = header.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty('--hdr', hidden ? '0px' : `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [hidden]);

  return (
    <>
      <motion.header
        ref={header}
        animate={{ y: hidden ? '-110%' : '0%' }}
        transition={{ duration: 0.5, ease: EASE }}
        className="site-header no-print pointer-events-none fixed inset-x-0 top-0 z-50"
      >
        <a href="#main" className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-white focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[#1c1816]">
          Skip to content
        </a>
        {notice.shown && !open && <div className="pointer-events-auto"><NoticeBar onClose={notice.close} /></div>}
        {/* at the top: no background (sits on the page's cream curve); once scrolled: a rounded glass bar */}
        {/* at the top the logo and the buttons sit the same distance from the screen edges; once scrolled, the bar fits the page width */}
        <div
          className={`transition-[padding] duration-500 ${scrolled ? 'pt-2' : 'pt-3'} ${
            scrolled && !open ? 'container-x' : 'mx-auto w-full px-[clamp(1.25rem,3vw,3rem)]'
          }`}
        >
        <nav
          aria-label="Main"
          className={`pointer-events-auto flex items-center justify-between gap-6 rounded-full border py-2 transition-[background-color,border-color,box-shadow,padding] duration-500 ${
            scrolled && !open
              ? 'border-white/60 bg-white/60 pl-5 pr-2.5 shadow-[0_18px_40px_-20px_rgba(60,25,8,0.45)] backdrop-blur-xl backdrop-saturate-150'
              : 'border-transparent bg-transparent px-0'
          }`}
        >
          <Link to="/" aria-label="Cafe Anthony home" className="relative z-[60]">
            <Logo />
          </Link>

          <motion.ul
            className="hidden items-center gap-1 xl:flex 2xl:gap-2"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } } }}
          >
            {NAV.map((l) =>
              l.children ? (
                <DropdownItem key={l.to} item={l} />
              ) : (
                <motion.li key={l.to} variants={linkIn}>
                  <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => pillClass(isActive)}>
                    {({ isActive }) => (
                      <>
                        <ActivePill on={isActive} />
                        {l.label}
                      </>
                    )}
                  </NavLink>
                </motion.li>
              ),
            )}
          </motion.ul>

          <motion.div
            className="relative z-[60] flex items-center gap-3"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
          >
            {canInstall && (
              <button
                type="button"
                onClick={openInstall}
                aria-label="Install app"
                className="btn !gap-2 bg-white !px-3 !py-2.5 text-sm text-[#f56424] shadow-[0_10px_22px_-12px_rgba(0,0,0,0.35)] ring-1 ring-[#f56424]/25 hover:bg-[#f56424] hover:text-white sm:!px-4"
              >
                <Download className="nudge-down h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">Install app</span>
              </button>
            )}
            <span className="pulse-ring hidden rounded-full sm:inline-flex">
              <a href={SITE.phoneHref} className="btn-primary !px-5 !py-2.5 text-sm shadow-[0_10px_22px_-10px_rgb(var(--brand)/0.8)]">
                Call Us <ArrowRight className="h-4 w-4" />
              </a>
            </span>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 bg-white/85 text-ink backdrop-blur-md xl:hidden"
            >
              <span className="relative block h-2.5 w-4">
                <motion.span
                  className="absolute left-0 top-0 h-px w-4 bg-current"
                  animate={open ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                />
                <motion.span
                  className="absolute bottom-0 left-0 h-px w-4 bg-current"
                  animate={open ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                />
              </span>
            </button>
          </motion.div>
        </nav>
        </div>
      </motion.header>

      {/* mobile menu — curtain drops, links rise */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="on-dark fixed inset-0 z-[45] flex flex-col overflow-y-auto overscroll-contain bg-bg px-5 sm:px-8 xl:hidden"
            style={{ paddingTop: 'calc(6.5rem + var(--sat))', paddingBottom: 'calc(2.5rem + var(--sab))' }}
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: [0.77, 0, 0.175, 1] }}
            data-lenis-prevent
          >
            <ul className="flex flex-col">
              {NAV.map((l, i) => (
                <li key={l.to} className="overflow-hidden border-b border-ink/10">
                  <motion.div initial={{ y: '100%' }} animate={{ y: '0%' }} transition={{ delay: 0.25 + i * 0.05, duration: 0.8, ease: EASE }}>
                    <div className="flex items-center">
                      <NavLink
                        to={l.to}
                        end={l.to === '/' || !!l.children}
                        className={({ isActive }) => `flex flex-1 items-baseline justify-between py-3 font-display text-[2rem] leading-tight sm:text-4xl ${isActive ? 'italic text-brand' : 'text-ink'}`}
                      >
                        {l.label}
                        {!l.children && <span className="font-sans text-xs text-muted">0{i + 1}</span>}
                      </NavLink>
                      {l.children && (
                        <button
                          type="button"
                          onClick={() => setSub((s) => !s)}
                          aria-expanded={sub}
                          aria-label={`${l.label} options`}
                          className="ml-3 grid h-10 w-10 place-items-center rounded-full border border-ink/15 text-ink"
                        >
                          <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${sub ? 'rotate-180' : ''}`} />
                        </button>
                      )}
                    </div>
                    {l.children && (
                      <AnimatePresence initial={false}>
                        {sub && (
                          <motion.ul
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.35, ease: EASE }}
                            className="overflow-hidden"
                          >
                            {l.children.map((c) => (
                              <li key={c.to}>
                                <NavLink
                                  to={c.to}
                                  className={({ isActive }) =>
                                    `flex items-center justify-between py-2.5 pl-5 text-lg font-semibold ${isActive ? 'text-brand' : 'text-ink/85'}`
                                  }
                                >
                                  {c.label} menu <ArrowUpRight className="h-4 w-4 text-brand" />
                                </NavLink>
                              </li>
                            ))}
                            <li className="h-2" />
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    )}
                  </motion.div>
                </li>
              ))}
            </ul>
            <motion.div
              className="mt-auto space-y-4 pt-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6, ease: EASE }}
            >
              <p className="flex items-center gap-2 text-sm text-muted">
                <span className={`h-2 w-2 rounded-full ${status.open ? 'bg-leaf' : 'bg-chili'}`} />
                {status.label}
              </p>
              <a href={SITE.phoneHref} className="btn-primary w-full">
                Call {SITE.phone} <ArrowUpRight className="h-4 w-4" />
              </a>
              <p className="text-center text-sm text-muted">{SITE.address.full}</p>
              <SocialIcons className="justify-center" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
