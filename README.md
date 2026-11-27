# BM Parking — Interactive Portfolio Demo

A self-contained, front-end-only demo of a parking management platform. It ships with realistic fictional data, so every screen works without a backend, database, API keys, or real user accounts.

> **Everything you see is sample data.** No real customer records, credentials, payment details or live integrations are included.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 and either:

- click **Explore the live demo** on the sign-in screen, or
- open the built-in [screen index](http://localhost:3000/demo-guide), or
- deep-link straight into any screen, for example http://localhost:3000/dashboard/bookings — demo mode signs you in automatically.

Production build:

```bash
npm run build
npm start
```

## What's included

The full dashboard from the original application runs unchanged against a mock Axios adapter:

- **Overview** — KPIs, weekly/monthly/yearly trends and payment-method split
- **Operations** — bookings, customers, vehicles, users, parking users, parkings, wallets, commissions
- **Finance & configuration** — invoices, receipts, withholding, commission rules, MoR/Telebirr settings
- **Guest experience** — public portal, prefund helper and payment confirmation
- Detail pages, create/edit forms, filters, status changes and toasts all remain interactive

Changes made in the demo (create, approve, toggle status, top-up, etc.) persist for the current browser session and reset on refresh.

## How the mock works

| File | Purpose |
| --- | --- |
| `lib/demo/demo-mode.ts` | Demo flag. On by default in this repo; set `NEXT_PUBLIC_DEMO_MODE=false` to use a real API. |
| `lib/demo/demo-data.ts` | All fictional fixtures — users, parkings, bookings, customers, vehicles, wallets, invoices, ratings and stats. |
| `lib/demo/demo-adapter.ts` | Axios adapter that answers every API call locally, including pagination, filters and mutations. |
| `app/context/auth-context.tsx` | Demo session handling: instant sign-in, no server health check, and a 24-hour idle session. |
| `app/demo-guide/page.tsx` | Clickable index of every screen for reviewers. |

The UI, routing, components and TypeScript types are the original ones — only the data source is swapped. That makes this a useful portfolio piece because it demonstrates the real front end instead of a rewritten showcase.

## Demo account

- **Email:** `demo@bmparking.example`
- **Password:** any value (demo mode accepts any credentials)
- **Role:** `SYSTEM-SUPER-ADMIN` — unlocks every screen and permission

## Optional: point it at a real API

Copy `.env.example` to `.env.local` and set:

```dotenv
NEXT_PUBLIC_DEMO_MODE=false
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_FILE_URL=http://localhost:5000
```

`NEXT_PUBLIC_API_URL` must include the `/api` suffix. Without it, auth calls hit the wrong paths.

## Push it to your personal GitHub repo

This folder is already an isolated Git repository (`main` branch, no remote). From this folder:

```bash
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git add .
git commit -m "Add interactive BM Parking portfolio demo"
git push -u origin main
```

If you want GitHub Pages hosting later, this is a standard Next.js app and works with the usual Next.js deployment presets.

## Notes

- No secrets or production endpoints are bundled in this repository.
- The public `app/api/parking-proxy/[...path]/route.ts` proxy no longer contains a hardcoded server IP; it uses an environment variable when demo mode is off.
- Google Maps is not required. Map embeds degrade gracefully without an API key.
