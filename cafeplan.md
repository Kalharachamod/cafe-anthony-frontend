# Café Anthony — Build Plan

Based on **Café Anthony — Website Requirements v1.0 (22 Nov 2026)**.
Numbers in brackets, such as (5.10), refer to that document.

Priority: **Must** = needed at launch · **Should** = soon after if not at launch · **Nice** = if time allows.

---

## 1. Where we are now

The current site is a **frontend only**. It is built with React, Vite, TypeScript, Tailwind and Framer Motion.
All content is typed into one file, `src/data/site.ts`. There is no server, database or admin area.

| Area | Now | Gap against the requirements |
|---|---|---|
| Pages | Home, Menu, About, Contact, 404 | Missing **Our Journey**, **Event Catering**, the **quote form**, Take-away / Dine-in menus, Privacy and Terms (1.1, 4, 6, 7) |
| Navigation | Home · Menu · About · Contact | Needs the 6 items, and Menu must open to show Take-away / Dine-in (1.1, 1.2) |
| Open / closed status | ✅ Works (Adelaide time) | Needs holiday closures set by staff (10.12) |
| Tap to call, map, hours | ✅ Works | — |
| Phone, tablet and desktop layouts | ✅ Works (checked from 320 to 1440 px) | — |
| Reduced motion | ✅ `MotionConfig reducedMotion="user"` | Check every custom animation follows it (1.9) |
| Menu | One menu, no prices, simple veg/spice tags | Needs two menus, prices, all dietary tags, sizes, sold out, filter and search (5) |
| Contact form | Opens the visitor's email app (`mailto:`) | Fine for Contact Us. The **quote form needs a real backend** (9) |
| Footer | Address, phone, email, hours, social links | Needs links to **Soza's** and **Colombo Express** (1.4) |
| Staff editing | Developer edits `site.ts` | Needs an **admin area** (10) |
| Installable app | None (the Capacitor app was removed) | Make the site a **PWA** (11) |
| SEO | One fixed title per page, one shared description | Each page needs its own description (1.10). Content must be readable without JavaScript (12.11) |
| Photos | Some are Unsplash stock photos marked "illustrative" | New photography is out of scope (14), so these need the café's approval or replacement photos (13.5) |

> **Change of direction:** catering was removed from the site earlier on the client's instruction. The new requirements bring it back as a major section (6, 7, 8 and 9).

---

## 2. Target architecture

```
cafe-anthony/
├── frontend/      React + Vite public website (the current site, moved here)
├── backend/       Payload CMS: admin area + API + database + emails
├── shared/        Code both sides use: form rules (zod), price estimate, types
├── cafeplan.md
└── package.json   npm workspaces (runs all three)
```

```
 Visitor's phone / browser                          Café staff
        │                                               │
        ▼                                               ▼
 ┌──────────────────────┐   content (JSON)   ┌──────────────────────────┐
 │ FRONTEND (static PWA) │ ◄───────────────── │ BACKEND  (Payload CMS)    │
 │ Vercel / Netlify CDN  │                    │ /admin   staff editing    │
 │ prerendered pages     │ ── quote form ───► │ /api     enquiries, push  │
 │ service worker        │                    │ Sydney region (AU data)   │
 └──────────────────────┘                    └────┬────────┬────────┬────┘
          ▲                                        │        │        │
          └──── rebuild in ~2 min when staff ──────┘   PostgreSQL  S3 files  Email (SES)
                publish (deploy hook)                    (Sydney)  (Sydney)  (Sydney)
```

**Why this design**
- **Payload CMS** (TypeScript, open source, self-hosted) provides these without custom building:
  - an admin panel and two user roles (10.16)
  - drafts and preview (10.15)
  - image uploads with a required description (10.14)
  - version history
  - hooks for sending emails

  The code stays the café's own (12.12), with no monthly CMS fee.
- **Everything that stores personal information runs in the AWS Sydney region**: the database, uploaded files and email (12.8).
- **The frontend stays a fast static site.** Pages are prerendered at build time, which covers SEO (1.10), working without JavaScript (12.11) and speed (12.1).
  - When staff publish a change, the backend triggers a rebuild, so it is live within about 2 minutes (10.17).
- **The form rules and price calculation live once, in `shared/`.** The browser uses them for instant feedback and the server re-checks with the same code (12.6, 12.7).

---

## 3. FRONTEND — `frontend/`

**Stack:** React 18, Vite, TypeScript, Tailwind, Framer Motion and React Router (all kept). New additions:
- `vite-react-ssg` to prerender pages
- `react-helmet-async` for per-page meta tags
- `vite-plugin-pwa` (Workbox) for the installable app
- `react-hook-form` + `zod` for the forms
- Cloudflare Turnstile widget for spam protection

### 3.1 Pages and routes

| Route | Page | Requirements |
|---|---|---|
| `/` | Home | 2.1–2.8 |
| `/about` | About Us | 3.1–3.3 |
| `/our-journey` | Our Journey timeline | 4.1–4.8 |
| `/menu` | Menu landing page: two equal choices | 5.1, 5.3 |
| `/menu/takeaway` | Take-away menu | 5.2, 5.4–5.20 |
| `/menu/dine-in` | Dine-in menu | 5.2, 5.4–5.20 |
| `/catering` | Event Catering | 6.1–6.10 |
| `/catering/quote?package=…` | 7-step quote form | 7, 8 |
| `/catering/quote/sent/:ref` | Thank-you page with the reference number | 8.17 |
| `/contact` | Contact Us (already built) | — |
| ~~`/privacy`, `/terms`~~ | **Removed 2026-11-28 on request**, together with the quote form's terms and deposit tickboxes. Goes against 7.35, 7.43, 12.8: needs the client's sign-off | 7.35, 7.43, 12.8 |
| `*` | 404 page + redirects from old-site URLs | 13.2 |

### 3.2 Whole site (1.x)
- **Navbar:**
  - The 6 items, with Menu as a dropdown on desktop and expandable on phones.
  - The dropdown works fully by keyboard (`aria-expanded`, Esc closes it).
- **Notice banner (1.7):**
  - Text, colour and dates come from the backend.
  - Visitors can dismiss it.
  - It reserves its space so the page doesn't jump (12.3).
- **Footer (1.4):** add the Soza's and Colombo Express links, and show holiday closures.
- **Open / closed status (1.6):** keep it, and also read holiday closures from settings.
- **Accessibility (1.8, 12.2, WCAG 2.2 AA):**
  - skip link, visible focus, landmarks, labelled controls
  - colour contrast checked in both themes
  - tap targets of at least 24 px
  - automated checks with axe (Playwright), then a manual screen-reader pass with NVDA and VoiceOver
- **Reduced motion (1.9):** a final pass over Lenis smooth scrolling, the preloader, the cursor bubble and the rotating plates.
- **Per-page title and description (1.10)**, plus Open Graph tags, `sitemap.xml` and `robots.txt` (13.6).

### 3.3 Home (2.x)
- **Hero (2.1, 2.2):** headline, intro, open status, and two buttons: **View menu** and **Enquire about catering**.
- **Featured dishes (2.3):** photo, description and price; staff tick "featured" on a dish.
- **Menu choice (2.4):** Take-away and Dine-in cards of equal size.
- **Phone top strip (2.5):** address, today's hours and tap-to-call near the top.
- **Teasers (2.6–2.8):** Our Journey teaser, catering teaser, food-truck brands strip.

### 3.4 Our Journey (4.x)
- Milestones from 2016 to 2026, each with a date, title, text and an optional photo or video.
- **Layout (4.3):** a vertical line on phones and a horizontal or zig-zag roadmap on desktop. One component switches layout with CSS.
- **Animation (4.4, 4.5):**
  - The page is complete HTML first; animation is only added on top, and the content stays visible if the script fails.
  - Milestones reveal as you scroll, with a progress line.
- **End point (4.6):** the 10th-anniversary milestone is larger and highlighted.
- **Closing button (4.8):** a button such as "See the menu" at the end.

### 3.5 Menu (5.x)
- **Two menus from one dish list:**
  - Each dish has a placement per menu, with its own price and sizes (5.9–5.11).
  - Sections follow the order staff choose (5.4), and a section can show service hours such as "Lunch only" (5.16).
- **Dish card (5.5–5.8, 5.13):**
  - Name, description and price in A$ incl. GST (5.18).
  - Photo is optional; cards without photos use a clean layout (5.6).
  - Dietary and spice icons, each with a text label.
  - Badges: popular, new, chef's choice, seasonal.
  - Sold-out dishes are greyed out and show the reason.
- **Navigation (5.12):** a sticky section bar that highlights the current section (IntersectionObserver). The current Menu page already has a pattern for this.
- **Dish details (5.14):** tapping a dish with a photo opens a larger view. The current `DishModal` can be reused.
- **Finding dishes (5.15, 5.19):** dietary filter chips (with the result in the URL) and search by name.
- **Allergy notice (5.17):** on both menus, with the café's phone number.
- **Printing (5.20):** a print stylesheet, so "Print / Save as PDF" gives a clean one-column menu.

### 3.6 Event Catering (6.x)
- **Intro (6.1):** a short description, with **Request a quote** at the top and bottom of the page (6.7).
- **Slideshow (6.2–6.5):**
  - Photos and videos mixed, each with a caption.
  - Swipe on phones, arrow keys on desktop.
  - Videos only load when played (`preload="none"` + poster) and start muted.
- **Package cards (6.6, 6.8):** name, price per head, minimum guests and what's included. Each card has its own button that links to `/catering/quote?package=<id>`.
- **Practical details (6.9):** service area, travel charges and minimum spend.
- **FAQ and testimonials (6.10).**

### 3.7 Quote request form (7.x, 8.x), the largest piece of work
- **Seven steps with a stepper "Step 3 of 7" (8.1).**
  - The visitor can't move on until the step is valid (8.2).
  - Completed steps can be revisited (8.3).
- **Saving and showing questions:**
  - Progress is saved in `localStorage`, so the visitor can continue later (8.4).
  - Files are not saved there; their upload IDs are.
  - Conditional questions (8.5, 8.6):
    - Pickup or drop-off hides the venue facilities question (7.15).
    - The children field (7.11) only appears for packages with a child price.
    - Choosing an invoice reveals the ABN field (7.37).
  - Hidden fields are removed from validation and from the submission.
- **Date and guest rules (7.7, 7.10, 8.7):**
  - The date picker blocks dates with too little notice and staff-blocked dates.
  - The guest count is checked against the package's minimum and maximum.
  - Each refusal explains why.
- **Dish choices (7.18–7.20, 7.24, 7.25):**
  - Mains, sides and desserts come from the **live menu**.
  - When a group's limit is reached, the other options are disabled with "You can choose 3 mains with this package".
- **ABN (7.37):** checked with the ABN checksum in the browser and on the server.
- **File uploads (7.40, 7.41):**
  - At most 3 files.
  - Type and size are checked first (PDF, JPG, PNG, HEIC; max 10 MB).
  - Files go straight to S3 through a pre-signed upload.
- **Running estimate (8.13–8.16):**
  - Shows package × guests, the child price, add-ons and delivery by postcode (or "quoted separately").
  - Labelled **"Estimate only — not a quote"**.
- **Final step (7.42–7.45):**
  - A summary with an "Edit" link per step.
  - ~~Terms, unticked by default, required.~~ Removed 2026-11-28 on request (no Terms page).
  - Marketing opt-in, unticked by default, separate.
  - The button reads **"Request a quote"**, and the words "Book" and "Booking" appear nowhere in the form.
- **Sending (8.9, 8.10, 11.6):**
  - The button is disabled while sending.
  - On failure, everything is kept and the visitor sees "Please try again or call 08 7073 5243".
  - When offline, a clear message is shown.
- **Errors (8.8):** shown next to each field, linked with `aria-describedby`, and focus moves to the first error.
- **Phone fit (8.11):** inputs at least 16 px (so iPhone doesn't zoom), correct keyboard types (`tel`, `email`, `numeric`).
- **Spam (8.12):** Turnstile, a hidden honeypot field and a minimum time-to-fill check.

### 3.8 Installable app, PWA (11.x)
- **Installing (11.1–11.4, 11.12):**
  - `manifest.webmanifest` with name, icons, maskable icon, theme colour `#ff6b2c`, `display: standalone`, plus iOS splash images.
  - The existing chef-hat icon script can be reused.
  - Custom install invitation:
    - Shown after the 2nd visit or after viewing a menu.
    - "Not now" hides it for 30 days.
    - On iPhone it shows "Share → Add to Home Screen" steps.
- **Offline and updates (11.5, 11.8, 11.9):**
  - Service worker (Workbox).
  - Menu pages and data use *stale-while-revalidate*, so the last version loaded still opens with no signal.
  - When a new version is ready, a toast offers "New version — Refresh".
- **Offline quote form (11.7, Nice):** a quote filled in offline is queued with Background Sync. On iPhone it waits until the site is next opened.
- **Push notifications (11.10, 11.11):**
  - Opt-in button, using the Web Push API with VAPID keys.
  - On iPhone outside the home screen it explains "Add to Home Screen first to get notifications" instead of failing silently.

### 3.9 Speed (12.1, 12.3, 12.4)
- Responsive images (`srcset`, WebP/AVIF), with set width and height or aspect ratio, and `loading="lazy"` below the fold.
- Code split per route.
- Target scores: Lighthouse mobile ≥ 90 for Performance and Accessibility, CLS < 0.1, LCP < 2.5 s on a mid-range phone over 4G.

---

## 4. BACKEND — `backend/`

**Stack:**
- Payload CMS 3 (Node + TypeScript) with PostgreSQL.
- Files in S3 (`ap-southeast-2`) and email through Amazon SES (`ap-southeast-2`).
- `web-push` for notifications.
- `zod` schemas imported from `shared/`.
- **Hosting:** AWS Sydney (Lightsail or App Runner + RDS), or Fly.io `syd` + a Sydney Postgres. Either way, all personal data stays in Australia (12.8).

### 4.1 Content the staff edit (10.x)

| Collection / setting | Fields | Requirements |
|---|---|---|
| **Media** | file, **alt text (required)**, caption | 10.14 |
| **Dishes** | name, description, photo?, dietary tags (veg, vegan, GF, DF, nut free, halal), spice 0–3, badges, sold out + reason, hidden, featured, catering group (main / side / dessert / none) | 5.5–5.8, 5.13, 7.25, 10.1, 10.4 |
| **Menu sections** | menu (take-away / dine-in), name, order, service hours | 5.4, 5.16, 10.3 |
| **Menu placements** (inside Dish) | section, price, sizes [{label, price}], order | 5.9–5.11, 10.2 |
| **Milestones** | date, title, text, photo / video, order, anniversary flag | 4.x, 10.5 |
| **Catering packages** | name, price per head, child price?, min / max guests, inclusions, how many mains / sides / desserts allowed, order | 6.6, 7.16–7.20, 10.6, 10.7 |
| **Catering add-ons** | name, price, unit (flat / per head / per hour) | 7.23, 10.8 |
| **Delivery zones** | name, postcodes, fee | 8.16, 10.9 |
| **Blocked dates** | date or date range, reason (internal) | 7.7, 8.7, 10.13 |
| **Event slides** | photo or video, caption, order | 6.2–6.5, 10.10 |
| **Pages** (global) | words and images for Home, About, Catering, Journey intro, Contact | 3.1, 10.11 |
| **Site settings** (global) | phone, email, address, social links, sister-brand links, opening hours, holiday closures, notice banner, minimum notice days, deposit %, budget ranges, reply-time text, **enquiry recipient + 2nd recipient**, menu-difference note | 1.4, 1.7, 5.3, 7.35, 9.5, 10.12 |
| **Users** | role: **admin** (everything) or **editor** (content only, no enquiries or settings) | 10.16 |

**Admin extras**
- Drafts and live preview (10.15).
- A "Bulk price change" action on a menu section, by % or $ (10.18, Nice).
- An `afterChange` hook calls the frontend **deploy hook**, so changes are live within about 2 minutes (10.17).

### 4.2 Enquiries (9.x)
- **`Enquiries` collection:**
  - every answer, file links, the **estimate snapshot** (9.10)
  - reference `CAT-2026-0042` (8.17)
  - status: new → in progress → quoted → won / lost (9.12)
  - email delivery status, created date
- **`POST /api/enquiries` flow:**
  1. Check Turnstile, the honeypot and rate limit.
  2. Validate with the shared zod schema, skipping hidden fields (12.6).
  3. Check blocked dates, minimum notice, guest minimum and maximum, and dish counts.
  4. **Recalculate the price on the server** with live prices (12.7).
  5. **Save the enquiry first** (9.1), then give it the next reference number.
  6. Queue two emails (see below) and return the reference to the browser.
- **Café email (9.2–9.4, 9.9):**
  - Date, guests, package and venue at the top, then every answer in sections.
  - `Reply-To` is set to the customer.
  - Files are sent as links that expire after 30 days, not as attachments.
- **Customer email (9.6–9.8):**
  - Repeats all their answers, the reference number and the reply-time text.
  - Says clearly "**This is a quote request, not a confirmed booking**".
  - Explains how to correct a mistake.
- **Email failures (9.13):** retried 3 times, then an alert goes to the admin address and a "⚠ Email not sent" flag appears on the enquiry.
- **Admin list:** filters by status and date; CSV export (9.14).
- **Retention (9.15):** a nightly job deletes enquiries and files older than the agreed period. Admins can delete one on request.

### 4.3 Other API endpoints
- `GET /api/public/*`: read-only content for the frontend build and the service worker (cached).
- `POST /api/uploads/sign`: checks file type and size and returns an S3 pre-signed URL (7.41).
- `POST /api/push/subscribe` and `/unsubscribe`, plus an admin "Send announcement" screen (11.10).

### 4.4 Email, security, backups and monitoring
- **Email (9.11):** SPF, DKIM and DMARC records on the café's domain; send from `quotes@cafeanthony.com.au`.
- **HTTPS (12.5):** HTTPS everywhere, HTTP redirects to HTTPS, HSTS.
- **Server protection:** admin login rate-limited, security headers.
- **Backups (12.9):** daily database snapshots plus S3 versioning. **Test a restore before handover.**
- **Monitoring (12.10):** Sentry for errors in the frontend and backend, and an uptime monitor that alerts the nominated address.

---

## 5. SHARED — `shared/`
- `quoteSchema.ts`: zod schemas for each of the 7 steps, including the conditional rules. Both sides use it.
- `estimate.ts`: `calculateEstimate(answers, packages, addons, zones)` returns the itemised lines and total. The same function runs in the browser and on the server.
- `abn.ts`: ABN checksum.
- `types.ts`: Dish, Package, Enquiry and the other content types.

---

## 6. Build order

| Phase | Work | Side |
|---|---|---|
| **0. Groundwork** | Fix the domain redirect fault **first** (13.1). Restructure into `frontend/ backend/ shared/` with npm workspaces. Make an inventory of old-site URLs (13.2). | both |
| **1. Backend base** | Payload + Postgres + S3 in Sydney. Users and roles, Media, Site settings, Pages. Import the current content from `site.ts`. | backend |
| **2. Site wiring** | New navigation and routes, content read from the API, prerendering, per-page meta, notice banner, footer links, holiday closures. | frontend |
| **3. Menus** | Dishes, sections and placements in the CMS. Menu landing page, Take-away and Dine-in pages, tags, sizes, sold out, sticky sections, filter, search, allergy note, print. | both |
| **4. Our Journey** | Milestones collection and the timeline page. | both |
| **5. Catering page** | Packages, add-ons, zones, blocked dates, slides; the catering page itself. | both |
| **6. Quote form** | `shared/` schemas and estimate, the 7-step form, uploads, Turnstile. | both |
| **7. Enquiry pipeline** | Save, reference number, two emails via SES, admin statuses, alerts, CSV export, retention job. | backend |
| **8. PWA** | Manifest and icons, service worker, offline menus, update toast, install invitation, push notifications. | both |
| **9. Hardening** | WCAG 2.2 AA audit, performance, security headers, backups with a restore test, monitoring. | both |
| **10. Launch** | Redirect map, Search Console + Analytics + sitemap, café checks every price (13.4), launch outside trading hours with rollback, keep the old site for 90 days. | both |

---

## 7. Needed from the café (blocking items marked ⛔)

- ⛔ **Prices** for every dish, for both Take-away and Dine-in, and which dishes appear on each menu (5.5, 5.10, 13.4).
- ⛔ **Catering packages:**
  - names, price per head, child price, minimum and maximum guests
  - inclusions, and how many mains / sides / desserts each allows
  - add-ons and their prices
- ⛔ **Catering rules:**
  - minimum notice days and deposit %
  - service area, delivery fees by postcode, minimum spend
  - Terms and cancellation policy text
- ⛔ **Domain and email access:** DNS login for `cafeanthony.com.au`, and who hosts the current email (13.1, 13.7, 9.11).
- ⛔ **Hosting account** in the café's name: AWS or Fly.io, plus Vercel or Netlify (12.12).
- **Content:**
  - Our Journey milestones 2016–2026, with photos or videos
  - photos and videos of past events, with captions
- **Soza's and Colombo Express** website links.
- **Enquiry details:**
  - mailbox(es) that receive enquiries
  - how long to keep enquiries (9.15)
  - expected reply time
- **Photos:** approval of the stock photos, or real photos to replace them (13.5). New photography is out of scope.
- **Opening hours:** confirm whether Monday is closed, and any upcoming holiday closures.

---

## 8. Not included (from section 14)

- Online ordering, payments and live table bookings.
- Till and kitchen systems, delivery.
- Soza's / Colombo Express websites.
- **A native App Store or Play Store app** (the PWA covers this).
- Loyalty programmes, customer accounts, newsletters.
- Other languages, new photography, advertising, ongoing updates after handover.

> Note: the current Contact form offers "Table reservation" as a subject. It only sends an email, but to match section 14 it should be renamed "Reservation enquiry", or removed.
