import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Monitor, Smartphone, X } from 'lucide-react';
import QRCode from 'qrcode';
import { EASE_OUT } from './Motion';

/* ----------------------------------------------------------------
   Install choices on a computer: install here, or scan a QR code to
   open the site on a phone and add it to the home screen there.
---------------------------------------------------------------- */


export default function InstallDialog({ open, onClose, onInstallHere }: { open: boolean; onClose: () => void; onInstallHere: (() => void) | null }) {
  const [qr, setQr] = useState('');
  // The QR opens the site on a phone. A phone can't open "localhost" (that would be the phone itself), so:
  //  - VITE_PUBLIC_URL, when set, is used instead (e.g. the live site or a tunnel address)
  //  - otherwise the page's own address, and on localhost we explain instead of showing a QR that can't work
  // ?src=qr lets the admin's Track page count phones that came from this QR code.
  const publicBase = (import.meta.env.VITE_PUBLIC_URL ?? '').replace(/\/$/, '');
  const localOnly = !publicBase && typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const url = typeof location === 'undefined' ? '' : (publicBase || location.origin) + '/?src=qr';

  useEffect(() => {
    if (!open || qr || localOnly) return;
    QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#36180e', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, [open, qr, url, localOnly]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (typeof document === 'undefined') return null; // pre-rendering
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[95] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-title"
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-[#fff6ef] p-6 text-[#2a1a12] shadow-2xl sm:p-8"
            initial={{ y: 30, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
          >
            <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-black/5 transition hover:bg-[#ff6b2c] hover:text-white">
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-3">
              <img src="/pwa/icon-192.png" alt="" className="h-12 w-12 rounded-xl shadow" />
              <div>
                <h2 id="install-title" className="font-serif text-2xl font-bold">
                  Install Cafe Anthony
                </h2>
                <p className="text-sm text-[#2a1a12]/70">Open our menus in one tap, even with no signal.</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {/* this computer */}
              <div className="flex flex-col rounded-2xl bg-white/80 p-5 ring-1 ring-black/5">
                <p className="flex items-center gap-2 font-semibold">
                  <Monitor className="h-5 w-5 text-[#ff6b2c]" /> On this computer
                </p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#2a1a12]/70">Adds Cafe Anthony to your apps, opening in its own window.</p>
                {onInstallHere ? (
                  <button type="button" onClick={onInstallHere} className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#ff6b2c] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110">
                    <Download className="h-4 w-4" /> Install
                  </button>
                ) : (
                  <p className="mt-4 rounded-xl bg-[#ff6b2c]/10 px-3 py-2.5 text-[13px] leading-relaxed text-[#2a1a12]/80">
                    In Chrome or Edge, click the install icon at the right of the address bar, or open the menu <strong>⋮</strong> and choose <strong>Install Cafe Anthony</strong>. If you
                    don&apos;t see it, Cafe Anthony may already be installed, or this browser doesn&apos;t support installing sites.
                  </p>
                )}
              </div>

              {/* phone */}
              <div className="flex flex-col items-center rounded-2xl bg-white/80 p-5 text-center ring-1 ring-black/5">
                <p className="flex items-center gap-2 self-start font-semibold">
                  <Smartphone className="h-5 w-5 text-[#ff6b2c]" /> On your phone
                </p>
                {localOnly ? (
                  <p className="mt-3 rounded-xl bg-[#fff4ec] p-3 text-left text-[13px] leading-relaxed text-[#2a1a12]/80 ring-1 ring-[#fed7aa]">
                    This page is open on <strong>localhost</strong>, which a phone can&apos;t reach, so there&apos;s no QR code here. Open the site&apos;s
                    public address instead (for testing: run <code>npm run phone</code> and open the <strong>trycloudflare.com</strong> address it prints) and scan
                    the QR there.
                  </p>
                ) : (
                  <div className="mt-3 h-40 w-40 rounded-xl bg-white p-1.5 shadow-sm [&>svg]:h-full [&>svg]:w-full" aria-label={`QR code for ${url}`} role="img" dangerouslySetInnerHTML={{ __html: qr }} />
                )}
                <p className="mt-3 text-[13px] leading-relaxed text-[#2a1a12]/70">
                  Scan with your phone camera, then choose <strong>Add to Home Screen</strong> (iPhone: Share button; Android: menu or Install).
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
