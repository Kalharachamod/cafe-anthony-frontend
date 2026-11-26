# Cafe Anthony — Website

Animated React website for Cafe Anthony, a Sri Lankan restaurant at 2/437 Magill Rd, St Morris SA.
It has matching dark and light themes. Dark is the default; the toggle switches themes with a circular reveal, and the visitor's choice is remembered.

## Run it

```bash
npm install
npm run dev        # local dev server → http://localhost:5173
npm run build      # type check, production build and pre-rendered pages → dist/
npm run preview    # preview the production build
npm run test:e2e   # end-to-end tests (needs the backend running, see below)
```

## Backend and content

Content comes from the backend (`../cafe anthony back-end`, Java + Spring Boot + Maven). Staff edit it in the admin at `/admin` on the backend, with no coding. Create `.env.local` (see `.env.example`):

```
VITE_API_URL=http://localhost:8080
VITE_VAPID_PUBLIC_KEY=<public key from the backend>
```

- When the site opens, `src/lib/content.ts` loads `VITE_API_URL/api/site-content` and copies it over the built-in data in `src/data` (`site.ts`, `catering.ts`, `journey.ts`, `about.ts`, `pages.ts`). The last copy is kept on the device for offline use.
- If the backend can't be reached, or `VITE_API_URL` isn't set, the built-in data in `src/data` is used. Keep it as the fallback.
- `npm run build` also saves every page as finished HTML, using the content published at build time (`scripts/prerender.mjs`), so pages can be read without scripts. When staff publish, the backend calls the host's deploy hook to rebuild.
- The quote form posts to `/api/enquiries`; the "Get updates" button posts to `/api/push/subscribe`.
- `?preview=<token>` (from the admin's Preview button) shows unpublished drafts.

End-to-end tests: start the backend (`docker compose up -d` and `./mvnw spring-boot:run` in the backend folder), then `npm run test:e2e`. To include the admin checks, set `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` to a staff login.

### Adding a new dish photo
Usually: upload it in the admin (Photos & videos), which resizes it automatically, then choose it on the dish. For photos shipped with the website itself:

1. Put the original JPG in a folder.
2. Add it to the map in `scripts/optimize-images.mjs`.
3. Run `node scripts/optimize-images.mjs <folder> public/images`. This creates a large and a small WebP.
4. Reference the photo in `MENU` as `image: '/images/<name>'`, without the file extension.

## Tech

React 18 · TypeScript · Vite · Tailwind CSS · Framer Motion · Lenis (smooth scroll) · React Router · lucide-react.

Theme colours are defined as CSS variables in `src/index.css`, under `[data-theme='dark']` and `[data-theme='light']`. Both themes use the same brand colours: the maroon and orange from the logo.

## Deploy (free, with HTTPS)

- **Vercel:** import the repo. The framework is auto-detected and `vercel.json` handles page routes.
- **Netlify:** set the build command to `npm run build` and the publish directory to `dist`. `public/_redirects` handles page routes.

After deploying, point the `cafeanthony.com.au` domain at the host. This also fixes the broken HTTPS certificate on the current site.
