# Cafe Anthony: Backend Tasks

Source: *Café Anthony Website Requirements v1.0 (22 Nov 2026)*. Numbers in brackets (e.g. 9.1) are requirement numbers.

The frontend is finished (repo `cafe-anthony-frontend`). The backend is a **separate repo**, `cafe-anthony-backend`, cloned next to it:

```
C:\SLIIT\Intern project Australia\
├── cafe anthony\            frontend (React + Vite + PWA)
└── cafe-anthony-backend\    backend (this plan)
```

**Stack** (from cafeplan.md): Payload CMS 3 (Node + TypeScript) · PostgreSQL · S3 for files · Amazon SES for email · hosted in **AWS Sydney** so personal data stays in Australia (12.8).

**How to use this file:** do the tasks in order. Each task has an **Instruction** block: paste it to the developer or AI building the backend, together with this file and `cafeplan.md`. Every task ends with **Done when** checks; don't move on until they pass.

---

## Rules for every task

- Build only what the requirements list. No extra features.
- The frontend already exists. **Match its data shapes and API calls** (listed in each task) instead of inventing new ones.
- Every collection staff can edit must have plain-English labels and help text. Staff are not developers.
- Secrets live in `.env` (never committed). Keep an up-to-date `.env.example`.
- No em dashes in any visitor-facing text, except the estimate label "Estimate only — not a quote" (8.15).
- The words "Book" and "Booking" never appear in quote wording, except the confirmation email line "a quote request, not a confirmed booking" (9.7).

---

## B0. Project setup, logins and local environment

**Covers:** 10.16, and the base for everything else.

**Instruction**
> Create a new repo `cafe-anthony-backend` with Payload CMS 3 (TypeScript) and the Postgres adapter. Add a `docker-compose.yml` that runs Postgres 16 and Mailpit (a local email catcher) for development. The dev server runs on http://localhost:3000, with the admin at /admin.
> Set up a `users` collection with two roles: **admin** (everything, including users and settings) and **editor** (content only: menus, dishes, journey, catering content, pages, media; no users, no settings, no enquiry deletion). Enforce the roles with Payload access control on every collection.
> Allow CORS and CSRF only from `FRONTEND_URL` (env; `http://localhost:5174` in development).
> Add `.env.example` with DATABASE_URL, PAYLOAD_SECRET, FRONTEND_URL, S3_*, SES_*, VAPID_* and SENTRY_DSN.
> Add npm scripts: `dev`, `build`, `start`, `test`, `seed`.
> Write a README with setup steps: install, docker compose up, seed, run.

**Done when:** `docker compose up -d && npm run dev` opens /admin. You can create an admin and an editor, and the editor can't see Users or Settings.

---

## B1. Media library (images and videos)

**Covers:** 10.14, 12.4, 10.10.

**Instruction**
> Add a `media` collection stored in **S3 (ap-southeast-2, Sydney)**, using a local disk adapter in development.
> - **alt** (description) is a **required** field on every upload (10.14).
> - Generate image sizes: `sm` 640w, `md` 1280w and `lg` 1920w, all WebP, plus a 400w thumbnail. The frontend uses `<name>.webp` and `<name>-sm.webp`, so expose each size's URL in the API.
> - Allow video uploads (mp4) with an optional poster image.
> - Limit uploads to images ≤ 10 MB and videos ≤ 200 MB.

**Done when:** an image can't be saved without a description, and the API returns all size URLs.

---

## B2. Site settings (one place for café-wide values)

**Covers:** 1.4, 1.6, 1.7, 9.5, 10.12, 10.13, 10.9, 6.9, 7.35, 7.7, 9.15.

**Instruction**
> Create Payload **globals** (single documents) for the following.
> 1. **Contact:** phone, email, address (line1, line2), Google Maps link and embed, social links (Facebook, TripAdvisor, Yelp, Instagram), and the food-truck brands Soza's and Colombo Express (name, blurb, url). These match `SITE` and `SISTER_BRANDS` in the frontend's `src/data/site.ts`.
> 2. **Opening hours:** one row per weekday (0 = Sunday … 6 = Saturday) with open and close times, or closed. Add a **holiday closures** list (date + reason) (10.12). These match `HOURS` and `CLOSURES`.
> 3. **Notice banner:** on/off, text and an optional link. Generate a new `id` whenever the text changes, so visitors who closed the old banner see the new one (1.7). This matches `NOTICE`.
> 4. **Catering settings:** minimum notice days, deposit %, reply-time sentence, service area, travel charges and minimum spend (6.9, 7.35, 7.7). Add **blocked dates** (10.13) and **delivery zones** (name, postcodes, fee) (10.9). These match `CATERING_SETTINGS`, `BLOCKED_DATES` and `DELIVERY_ZONES` in `src/data/catering.ts`.
> 5. **Enquiry email recipients:** a main mailbox plus an optional second one, editable by an admin (9.5).
> 6. **Data retention:** how many months to keep enquiries (9.15).
> Only admins can edit (5) and (6). Editors can edit the rest.

**Done when:** each value can be changed in the admin, and `GET /api/globals/<slug>` returns it.

---

## B3. Menus: sections and dishes

**Covers:** 5.4, 5.7 to 5.11, 5.13, 5.16, 7.25, 10.1 to 10.4, 10.18.

**Instruction**
> Create the following collections. They must reproduce what the frontend's `Dish` type and `CATEGORIES` in `src/data/site.ts` already describe.
> **menu-sections:** label, sort order (drag to reorder, 5.4), and optional service hours per menu: `hours.dineIn`, `hours.takeaway` (text such as "Lunch only") (5.16).
> **dishes:**
> - name; section (relation); description; image (media, optional).
> - spice level 0 to 3.
> - diet tags (multi-select): vegetarian, vegan, gluten-free, dairy-free, nut-free, halal (5.7).
> - badges (multi-select): popular, new, chef, seasonal (5.8).
> - featured (shown on Home).
> - **sold out:** checkbox plus a reason (10.4, 5.13).
> - **hidden:** checkbox; hidden dishes never appear (10.1).
> - **catering group:** main, side, dessert or none (7.25).
> - **placements**, one per menu, for Take-away and Dine-in:
>   - "on this menu" yes/no (5.11)
>   - price in A$ including GST (5.10)
>   - optional **size options**, each a label and a price (5.9)
> - sort order within its section (10.1).
> Add a **"Adjust prices in this section"** admin action. It takes a section, a menu and either a % or a $ change, shows a preview, then applies it (10.18).
> Add a seed script that imports the current dishes from the frontend's `src/data/site.ts`.

**Done when:** an editor can add a dish to just one menu with its own price, mark it sold out with a reason, and reorder sections. The API returns dishes per menu in section order.

---

## B4. Our Journey milestones

**Covers:** 4.7, 10.5.

**Instruction**
> Create a `milestones` collection matching the frontend `Milestone` type in `src/data/journey.ts`:
> - date text (e.g. "August 2016"), title, short text
> - optional image (media) with focus point; optional video (media) with poster
> - "anniversary / end point" checkbox
> - sort order (drag to reorder)
> Future milestones are allowed (4.7). Add, edit, reorder and delete all work for editors. Seed it from `src/data/journey.ts`.

**Done when:** reordering in the admin changes the order the API returns.

---

## B5. Catering content

**Covers:** 6.2, 6.5, 6.6, 6.10, 10.6 to 10.8, 10.10.

**Instruction**
> Create these collections, matching `src/data/catering.ts` in the frontend:
> - **catering-packages:** name, blurb, price per adult, child price (empty = children not priced differently, which hides 7.11), min guests, max guests, number of mains, sides and desserts allowed (10.7), "what's included" list, sort order (10.6).
> - **catering-addons:** name, price, unit (flat, per head, per hour) (10.8).
> - **catering-slides:** photo or video (media), caption, sort order (6.2, 6.5, 10.10).
> - **catering-faq:** question, answer, sort order (6.10).
> - **catering-testimonials:** quote, name, event (optional), sort order. When empty, the frontend hides the section (6.10).
> Seed them from `src/data/catering.ts`. Prices stay empty until the café confirms them.

**Done when:** an editor can create a package, set its dish limits, and add a slideshow video with a caption.

---

## B6. Editable page content

**Covers:** 3.1, 10.11.

**Instruction**
> Create a `pages` global per page: Home, About Us, Our Journey intro, Menu landing, Event Catering, Contact and Terms/Privacy. Each has the editable **text blocks and images** the current frontend page shows: hero kicker, title, intro text and hero image; plus, per page, its section titles and paragraphs (for example About: story text, values (3 items), team text and team photos). Keep the field names the same as the props used in the frontend page components. About gallery (3.3): the frontend is already built and reads `GALLERY` (src, alt, caption) and `GALLERY_ILLUSTRATIVE` from `src/data/about.ts`. Add a sortable list of media with alt text and a caption, and an "illustrative photos" on/off switch.

**Done when:** every heading, paragraph and image on About can be changed in the admin (3.1).

---

## B7. Connect the frontend to the backend (content)

**Covers:** 10.15, 10.17, 7.25, 12.11. This task touches **both repos**.

**Instruction**
> **Backend:**
> - Turn on **drafts and versions** for dishes, milestones, catering and pages, with a **Preview** button that opens the frontend with `?preview=<token>` (10.15).
> - Add a public, read-only endpoint `GET /api/site-content`. It returns everything the frontend needs in one call (settings, sections, dishes per menu, milestones, catering, pages), with `Cache-Control: s-maxage=60, stale-while-revalidate=300`.
> - When anything is published, call the frontend host's deploy hook (Vercel/Netlify) so the static pages are rebuilt. Changes must be live within **5 minutes** (10.17).
>
> **Frontend:**
> - Replace the hard-coded data in `src/data/site.ts`, `journey.ts` and `catering.ts` with data loaded from `VITE_API_URL/api/site-content`, keeping the same TypeScript types.
> - At build time, fetch the content and **prerender every route to HTML**, so pages are readable without JavaScript (12.11).
> - At runtime, re-fetch for freshness. The service worker caches the response so menus still work offline (11.5).
> - Keep the current files as the fallback if the API is down.

**Done when:** a price changed in the admin shows on the live menu within 5 minutes, and a draft can be previewed before publishing.

---

## B8. Quote enquiries API

**Covers:** 7.x (server side), 8.6, 8.7, 8.12, 8.17, 9.1, 9.9, 9.10, 9.12, 9.14, 9.15, 12.6, 12.7.

**Frontend contract (already built, see `src/lib/api.ts`)**
```
POST {API}/api/enquiries     multipart/form-data
  answers   = JSON (fields of the Quote type in src/lib/quote.ts; hidden questions already removed)
  estimate  = JSON { lines: [{label, amount|null, note?}], total|null }
  startedAt = ms timestamp when the form was opened
  files     = 0 to 3 files
→ 200 { "reference": "CAT-2026-0042" }
→ 4xx { "errors": { "<field>": "plain-language message" } }
```

**Instruction**
> Create an `enquiries` collection and a custom endpoint `POST /api/enquiries` that does the following, in this order:
> 1. **Spam check (8.12):** reject the request when the honeypot field `website` is filled, or when the time since `startedAt` is under 5 seconds. Rate-limit to 5 requests per IP per 10 minutes.
> 2. **Validate on the server (12.6):** run the **same rules** as the frontend's `src/lib/quote.ts` (`validateStep` for steps 0 to 6, `visible`, `validAbn`). Copy that file into `src/shared/quote.ts` and keep the two identical, or publish it as a package. Use **live** settings and packages from the database: minimum notice, blocked dates, package min/max guests and dish limits (8.7). Questions hidden by `visible()` are never required (8.6). Return field errors in plain language.
> 3. **Re-check prices (12.7):** recalculate the estimate with `estimate()`, using live package, add-on and delivery-zone prices. Save both the visitor's estimate and the server's estimate (9.10).
> 4. **Files (7.41, 9.9):** accept at most 3 files, PDF, JPG, PNG or HEIC only, each ≤ 10 MB, checked by real file type (magic bytes), not just the extension. Store them in a **private** S3 bucket, and the admin and emails get time-limited links.
> 5. **Save first (9.1):** create the enquiry before sending any email. Give it the next reference number `CAT-<year>-<4 digits>`, using a database sequence so two people can never get the same number (8.17).
> 6. Then send the emails (task B9). If email fails, the enquiry is still saved and an alert goes out (9.13).
> 7. Return `{ reference }`.
>
> In the **admin:** list all enquiries, with status **new, in progress, quoted, won, lost** (9.12), filters by status and date, and the key details first. Add **Export to CSV** (9.14), **delete** for admins only (9.15), and a daily job that deletes enquiries older than the retention period set in Settings (9.15).

**Done when:**
- A valid request returns a reference number.
- A request with a date that's too soon gets the right error message.
- A request with an edited price gets recalculated.
- A bot request (honeypot filled) is rejected.
- Two requests sent at the same moment get different reference numbers.

---

## B9. Emails

**Covers:** 9.2 to 9.9, 9.11, 9.13.

**Instruction**
> Send with **Amazon SES (Sydney)** in production and **Mailpit** in development.
> **Email 1, to the café:** goes to the recipients from Settings (9.5).
> - Subject: `Catering enquiry CAT-2026-0042: <event type>, <date>, <guests> guests`.
> - At the top, a summary box with date, guest count, package and venue (or "Pickup") (9.3).
> - Then every answer, grouped by the 7 steps and laid out clearly (9.2).
> - The estimate lines, links to the files (not attachments) (9.9), and a link to the enquiry in the admin.
> - **Reply-To = the customer's email** (9.4).
>
> **Email 2, to the customer (9.6 to 9.8):**
> - The reference number, everything they entered, and when to expect a reply (the reply time from Settings).
> - It says clearly: **"This is a quote request, not a confirmed booking. Nothing is confirmed until our team contacts you."** (9.7)
> - How to correct a mistake: reply to this email or call <phone> (9.8).
>
> Both emails are plain, readable HTML with a text version.
>
> **Deliverability (9.11):** set up the SES domain with **SPF, DKIM and DMARC** records on the café's domain, and send from an address on that domain (e.g. enquiries@cafeanthony.com.au).
>
> **Failure alert (9.13):** if sending fails after 3 retries, mark the enquiry "email failed" and alert the nominated address (or Sentry).

**Done when:** in Mailpit, both emails arrive with the right content, and pressing Reply on the café's email goes to the customer.

---

## B10. Push notifications

**Covers:** 11.10. (11.11 is already done in the frontend.)

**Frontend contract (already built, see `src/components/AppShell.tsx` and `src/lib/api.ts`)**
```
POST {API}/api/push/subscribe   JSON PushSubscription  → 200
Frontend env: VITE_VAPID_PUBLIC_KEY=<public key>  (the "Get updates" button appears once set)
Notification payload sent to devices: { "title": "...", "body": "...", "url": "/catering" }
```

**Instruction**
> Generate VAPID keys and store them in env. Create a `push-subscriptions` collection: endpoint, keys, created date, and an optional link to an enquiry or email. Add `POST /api/push/subscribe` (upsert by endpoint).
> Add an admin **"Send announcement"** form (title, message, link) that sends to every subscriber, using the `web-push` library.
> When an enquiry's status changes, send that customer a notification, if their subscription is linked to the enquiry.
> Remove subscriptions that come back as 404 or 410 (expired).

**Done when:** after clicking "Get updates" on the frontend, an announcement from the admin shows as a notification.

---

## B11. Hosting, security, privacy, backups and monitoring

**Covers:** 12.5, 12.8, 12.9, 12.10, 12.12.

**Instruction**
> - **Host the backend and database in Sydney:** AWS App Runner or Lightsail with RDS Postgres, or Fly.io `syd` with Sydney Postgres. Put S3 and SES in ap-southeast-2 (12.8).
> - **HTTPS only:** `api.cafeanthony.com.au` with HTTP redirecting to HTTPS (12.5). Add security headers, and rate-limit admin login.
> - **Daily backups:** database snapshots kept for 30 days, plus S3 versioning. **Test a full restore** to a staging copy before handover, and write down the steps (12.9).
> - **Monitoring:** Sentry for errors in both the backend and frontend, plus an uptime check on `/api/health` that alerts the nominated email address (12.10).
> - **Privacy:** collect only what the form asks. Update the Privacy page to say what is collected, why, where it's stored (Australia), how long it's kept, and how to ask for deletion (12.8).
> - **Handover docs:** `SETUP.md` covering env vars, deploying, the restore steps, adding a staff user, and rotating keys. The repos are transferred to the café's GitHub account (12.12).

**Done when:** the restore test has been done and written up, and an outage triggers an alert email.

---

## B12. Testing and staging

**Instruction**
> - **Unit tests (Vitest)** for `src/shared/quote.ts`: required fields, notice days, blocked dates, guest min/max, dish limits, ABN check, and pickup hiding the venue questions.
> - **API tests (Vitest + Supertest)** for `/api/enquiries`: valid, invalid, spam, price tampering, too many files, wrong file type, and the reference sequence.
> - **End-to-end tests (Playwright, in the frontend repo):** fill all 7 steps, then confirm the thank-you page shows a reference, the enquiry appears in the admin, and both emails arrive in Mailpit. Also check that changing a price in the admin shows on the menu.
> - **GitHub Actions** in both repos: type check, tests and build on every push.
> - A **staging** site (`staging.cafeanthony.com.au` + `staging-api…`) with its own database, for the café to try before launch.

---

## B13. Launch and moving from the old site

**Covers:** 13.1 to 13.11. Mostly not code, but it needs the developer.

**Instruction**
> 1. **First,** fix the domain's redirect fault: get DNS access and check `http://`, `https://`, `www` and non-`www` all land on one HTTPS address (13.1).
> 2. List every page on the old site (crawl it and check Google Search Console). Map each to its new page and add 301 redirects in `vercel.json` (13.2).
> 3. Carry over all content and images (13.3). List any images too poor for the new design (13.5).
> 4. Send the café a price sheet to confirm every price before launch (13.4).
> 5. Keep the domain's email (MX records) unchanged throughout (13.7).
> 6. Set up Google Search Console and Analytics, and submit `/sitemap.xml` (13.6).
> 7. Keep the old site reachable (e.g. `old.cafeanthony.com.au`) for 90 days (13.8).
> 8. Launch outside trading hours (Monday, when the café is closed), with a written rollback plan: DNS back to the old host (13.9).
> 9. Update the Google Business Profile menu link (13.10). Check search results weekly for 8 weeks (13.11).

---

## Inputs needed from the café (blocking)

| Needed for | What |
|---|---|
| B3 | Take-away prices; confirmation of every dine-in price |
| B5 | Package prices, guest limits, inclusions; add-on prices |
| B2 | Deposit %, notice days, service area, travel charges, minimum spend, delivery zones and fees, retention period, recipient mailboxes |
| B2 | Soza's and Colombo Express web addresses |
| B5 | Real event photos and videos; catering testimonials (optional) |
| B9, B13 | Domain and DNS access; who manages the email |
| B11 | Nominated alert email address |
