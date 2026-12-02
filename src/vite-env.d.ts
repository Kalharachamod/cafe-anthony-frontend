/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  /** backend address, e.g. https://api.cafeanthony.com.au — leave unset until the backend exists */
  readonly VITE_API_URL?: string;
  /** the site's public address for the install QR code (phones can't open localhost); optional */
  readonly VITE_PUBLIC_URL?: string;
  /** public VAPID key for push notifications (11.10), from the backend; leave unset until it exists */
  readonly VITE_VAPID_PUBLIC_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
