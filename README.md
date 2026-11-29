# Cafe Anthony — Website (front end)

The website for Cafe Anthony, a Sri Lankan cafe at 2/437 Magill Rd, St Morris SA. It covers:

- **Pages:** Home, About Us, Our Journey, Menu (take-away and dine-in), Event Catering with a 7-step quote request form, and Contact Us.
- **Installable app:** it can be installed on a phone and opens the menus offline.

The text, menus, prices, photos and catering details come from the **Cafe Anthony backend** (a separate Java / Spring Boot project). Staff edit them in its admin area, with no coding. Without the backend, the site still runs on the built-in copy of the content in `src/data`.

---

## Installation guide

### 1. What you need

| Tool | Version | Check with |
| --- | --- | --- |
| [Node.js](https://nodejs.org) | 20 LTS or newer (18 also works) | `node -v` |
| npm | comes with Node.js | `npm -v` |
| [Git](https://git-scm.com) | any recent version | `git --version` |
| Google Chrome | any recent version, only for the tests and screenshot script | |

To load live content, quote requests and notifications, you also need the backend running. See step 4.

### 2. Get the code

```bash
git clone https://github.com/Kalharachamod/cafe-anthony-front-end.git
cd cafe-anthony-front-end
```

### 3. Install the packages

```bash
npm install
```

If `npm install` fails with a registry or network error, try the public npm registry:

```bash
npm install --registry=https://registry.npmjs.org/
```

### 4. Connect the backend (optional, but needed for live content)

1. Start the backend. In the backend project folder:
   ```bash
   docker compose up -d        # starts the database (Postgres) and a test mail inbox (Mailpit)
   ./mvnw spring-boot:run      # Windows: mvnw.cmd spring-boot:run
   ```
   It runs at http://localhost:8080. The admin area is at http://localhost:8080/admin, and test emails appear at http://localhost:8025.
2. In this folder, copy `.env.example` to a new file called `.env.local`:
   ```bash
   cp .env.example .env.local   # Windows (PowerShell): Copy-Item .env.example .env.local
   ```
3. Check the values in `.env.local`:
   ```
   VITE_API_URL=http://localhost:8080
   VITE_VAPID_PUBLIC_KEY=<public key from the backend, only needed for push notifications>
   ```
   Never commit `.env.local`. It's already listed in `.gitignore`.

If you skip this step, the site uses the built-in content in `src/data`. Sending a quote request needs the backend.

### 5. Run the website

```bash
npm run dev
```

Open http://localhost:5173.

To open it on a phone on the same Wi-Fi network, run `npm run dev:host` and open the "Network" address it prints.

### 6. Build for production

```bash
npm run build      # type check, production build, and every page saved as ready-made HTML → dist/
npm run preview    # serve the finished build at http://localhost:4173
```

The build reads the published content from the backend when `VITE_API_URL` is set. Otherwise it uses `src/data`.

The installable-app features (offline menus, "new version ready" message, install button) only work in the built site, not in `npm run dev`.

---

## Other commands

| Command | What it does |
| --- | --- |
| `npm run test:e2e` | End-to-end tests in a real browser: sends a catering quote request and checks both emails arrive. Needs the backend running. To include the admin checks, set `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` to a staff login first. |
| `node scripts/client-preview.mjs [address]` | Retakes the full-page screenshots in `client-preview/desktop` and `client-preview/mobile`. Start the site first. The address defaults to http://localhost:5173. |
| `node scripts/make-pwa-icons.mjs` | Rebuilds the app icons in `public/pwa` from the logo. |

---

## Project layout

```
src/
  pages/        one file per page (Home, About, Journey, Menu, MenuBoard, DineInMenu, Catering, Quote, Contact…)
  components/   shared parts (navbar, footer, hero, dish cards, galleries, garnish decorations…)
  data/         built-in content, used when the backend can't be reached
  lib/          content loading, API calls, quote form rules, menu helpers
  hooks/        small shared behaviours (swipe rows, scroll reveal…)
sw/             service worker: offline use, updates, push notifications
public/
  images/       photos, one folder per page (see IMAGES.md)
  videos/       the Home page video and its still image
  pwa/          app icons and phone splash screens
scripts/        build and helper scripts (pre-rendering, screenshots, icons)
e2e/            end-to-end tests (Playwright)
client-preview/ screenshots of every page for the client
```

**Photos:** [IMAGES.md](IMAGES.md) lists every photo, which page and section it's on, and how to replace it. Most photos can also be changed in the admin, under Photos & videos, without touching the code.

---

## How content works

- **Loading:** when the site opens, `src/lib/content.ts` loads `VITE_API_URL/api/site-content` and uses it in place of the built-in data. The last copy is kept on the device, so menus still open offline.
- **Pre-built pages:** `npm run build` also saves each page as finished HTML (`scripts/prerender.mjs`), so pages load fast and can be read without scripts. When staff publish changes in the admin, the backend can trigger a rebuild through the host's deploy hook.
- **Requests the site sends:** the quote form posts to `/api/enquiries`, and the "Get updates" button posts to `/api/push/subscribe`.
- **Previewing drafts:** `?preview=<token>`, from the admin's Preview button, shows unpublished drafts.

---

## Deploying (free, with HTTPS)

- **Vercel:** import the repository. The framework is detected automatically, and `vercel.json` handles page routes.
- **Netlify:** set the build command to `npm run build` and the publish directory to `dist`. `public/_redirects` handles page routes.

On the host, set the environment variable `VITE_API_URL` to the live backend address, and `VITE_VAPID_PUBLIC_KEY` if push notifications are used. Then point the `cafeanthony.com.au` domain at the host.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Menus or text don't load, or show old content | Check the backend is running (http://localhost:8080/api/site-content should open). It stops if the computer sleeps; start it again with `./mvnw spring-boot:run`. |
| The built site still shows an old version | The offline cache (service worker) is serving the saved copy. Tap "Refresh" when asked. Or, in Chrome DevTools, go to Application → Service workers → Unregister, then reload. |
| `Port 5173 is already in use` | Another dev server is running. Close it, or use the address Vite prints instead. |
| Quote form says it can't send | The backend isn't reachable, or `VITE_API_URL` is wrong in `.env.local`. Restart `npm run dev` after editing `.env.local`. |
| The tests are skipped | Set `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` for the admin checks, and make sure the backend is running. |

---

## Tech

React 18 · TypeScript · Vite 5 · Tailwind CSS · Framer Motion · React Router · Lenis (smooth scrolling) · vite-plugin-pwa (Workbox) · Playwright (tests) · lucide-react (icons).
