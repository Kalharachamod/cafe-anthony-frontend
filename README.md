# Cafe Anthony — Front end: installation guide

How to install and run the Cafe Anthony website (React + Vite + TypeScript) on your computer.

## 1. Requirements

| Tool | Version | Check with |
| --- | --- | --- |
| [Node.js](https://nodejs.org) | 20 LTS or newer | `node -v` |
| npm | comes with Node.js | `npm -v` |
| [Git](https://git-scm.com) | any recent version | `git --version` |

## 2. Download the project

```bash
git clone https://github.com/Kalharachamod/cafe-anthony-frontend.git
cd cafe-anthony-frontend
```

## 3. Install the packages

```bash
npm install
```

If this fails with a network or registry error, use the public npm registry:

```bash
npm install --registry=https://registry.npmjs.org/
```

## 4. Settings (optional)

The website gets its live content (menus, prices, photos, quote requests) from the Cafe Anthony backend. Without the backend it still runs, using the built-in content.

To connect it, copy `.env.example` to a new file called `.env.local`:

```bash
cp .env.example .env.local          # Windows PowerShell: Copy-Item .env.example .env.local
```

Then set the backend address in `.env.local`:

```
VITE_API_URL=http://localhost:8081
VITE_VAPID_PUBLIC_KEY=
```

`VITE_VAPID_PUBLIC_KEY` is only needed for push notifications. Never commit `.env.local`.

## 5. Run the website

```bash
npm run dev
```

Open http://localhost:5174 in your browser.

To test on a phone on the same Wi-Fi, run `npm run dev:host` and open the "Network" address it shows.

## 6. Build for production

```bash
npm run build      # creates the finished website in the dist/ folder
npm run preview    # opens the finished build at http://localhost:4174
```

To publish, upload or deploy the `dist/` folder to any static host (Vercel, Netlify and similar). On the host, set `VITE_API_URL` to the live backend address.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `npm install` fails | Check your internet connection, then try `npm install --registry=https://registry.npmjs.org/`. |
| `node` or `npm` is not recognised | Install Node.js from https://nodejs.org, then open a new terminal. |
| `Port 5174 is already in use` | Cafe Anthony is already running in another terminal. Close that one first. (The site always uses port 5174, so it never mixes with other projects on 5173.) |
| Menus or text don't load from the backend | Check the backend is running and `VITE_API_URL` in `.env.local` is correct. Restart `npm run dev` after changing `.env.local`. |
| The built site shows an old version | Reload the page, or in Chrome DevTools go to Application → Service workers → Unregister. |
