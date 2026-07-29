# Monetization Dashboard

A starter version of a monetization dashboard, inspired by the Appodeal
mediation console, with two tabs:

- **Mediation Overview** — KPIs, revenue trend, revenue by network / ad format, top apps.
- **Clients** — your client list, loaded from **Airtable** (via a secure backend).

Until Airtable is connected, both tabs show **sample data** so you can see
everything working right away.

---

## What this is, in plain language

The project has two parts:

- A **frontend** — the website you see (the tabs, charts, tables). Built with
  **React** + **TypeScript**, run locally by a helper called **Vite**.
- A **backend** — a tiny server that keeps your Airtable token secret and hands
  the client list to the frontend. Built with **Express**.

The backend matters because you plan to **share this with your team**: the
Airtable token lives only on the server, never in anyone's browser.

You do **not** need to understand the code to run it. Follow the steps below.

---

## Step 1 — Install Node.js (one time only)

Node.js is the engine that runs everything. Download the "LTS" version from
<https://nodejs.org> and install it like any normal app. To confirm it worked,
open a terminal (Terminal on Mac, PowerShell on Windows) and type:

```bash
node --version
```

If you see a version number (e.g. `v20.x.x`), you're good.

## Step 2 — Get this project onto your computer

```bash
git clone https://github.com/elenanefedova123/my_repository.git
cd my_repository
```

## Step 3 — Install the building blocks (one time)

```bash
npm install
```

## Step 4 — Run the dashboard

```bash
npm run dev
```

This starts **both** the backend and the frontend together. Your browser opens
at <http://localhost:5173>. Leave the terminal running; edits reload instantly.
Press `Ctrl + C` to stop.

---

## Connecting the Clients tab to Airtable

The Clients tab shows sample clients until you provide your Airtable details.
When you do, no code needs to change — you just fill in three values:

1. In Airtable, create a **Personal Access Token** with **read** access to your
   base (<https://airtable.com/create/tokens>).
2. Note your **Base ID** (starts with `app…`) and the exact **table name**.
3. Copy `.env.example` to a new file named `.env` and paste your values in:
   ```bash
   cp .env.example .env
   ```
4. Restart `npm run dev`. The Clients tab now shows your real Airtable data.

If your Airtable **column names** differ from the defaults (`Client`,
`Account Manager`, `Status`, `Platform`, `Country`, `MRR`, `Apps`,
`Last Contact`), open `server/airtable.js` and adjust the `FIELD_MAP` — only the
names on the right-hand side.

> 🔒 The token is only ever read by the backend (`server/`), so it is never
> exposed to your teammates' browsers.

---

## Sharing it with your team (deploying)

When you're ready to put it online:

```bash
npm run build     # bundles the frontend into the `dist` folder
npm start         # runs the backend, which also serves the built frontend
```

`npm start` runs everything on one port (default `3001`). Host that single
Node server anywhere (Render, Railway, Fly.io, an internal VM…), set the same
`AIRTABLE_*` environment variables there, and share the URL. I can walk you
through a specific host when you pick one.

---

## Where things live

```
server/
  index.js          the backend: /api/clients + serves the built site
  airtable.js       the Airtable call + column mapping (FIELD_MAP)
  sampleClients.js  fallback data used until Airtable is connected
src/
  App.tsx                  the top level: switches between tabs
  components/
    Sidebar.tsx            the left navigation
    MediationOverview.tsx  the Mediation Overview page
    Clients.tsx            the Clients page
    StatCard.tsx           a single KPI card
    Charts.tsx             the line and bar charts
  data/
    mediation.ts           sample metrics (swap for the Appodeal API later)
    clients.ts             fetches clients from the backend
  styles.css               all the colors and layout
```
