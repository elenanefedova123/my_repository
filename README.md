# Monetization Dashboard

A starter version of a monetization dashboard, inspired by the Appodeal
mediation console, with two tabs:

- **Mediation Overview** — KPIs, revenue trend, revenue by network / ad format, top apps.
- **Clients** — your client list (built to be filled from **Airtable**).

Everything currently shows **sample data** so you can see it working before
we connect anything real.

---

## What this is, in plain language

This is a small **website that runs on your own computer**. It's built with
three standard tools:

- **React** — the toolkit that draws the pages and tabs.
- **TypeScript** — JavaScript with a spell-checker; it catches mistakes early.
- **Vite** — a helper that runs the site locally and reloads it as you edit.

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

## Step 3 — Install the project's building blocks (one time)

```bash
npm install
```

This reads `package.json` and downloads everything the project needs into a
`node_modules` folder. It can take a minute.

## Step 4 — Run the dashboard

```bash
npm run dev
```

Your browser opens at <http://localhost:5173> showing the dashboard. Leave the
terminal running. Edit any file and the page updates instantly. Press
`Ctrl + C` in the terminal to stop it.

---

## Connecting the Clients tab to Airtable

The Clients tab currently shows sample clients. To load your real Airtable
records:

1. In Airtable, create a **Personal Access Token** with read access to your base.
2. Find your **Base ID** (starts with `app…`) and the **table name** (e.g. `Clients`).
3. Copy `.env.example` to a new file named `.env` and paste your values in.
4. Open `src/data/clients.ts` and follow the commented instructions at the
   bottom to switch `fetchClients()` from sample data to the real Airtable call.

> ⚠️ For a private prototype on your own machine this is fine. Before sharing
> the dashboard with other people, the Airtable token must be moved to a small
> backend so it stays secret — ask and I'll set that up.

---

## Where things live

```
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
    clients.ts             client data + the Airtable how-to
  styles.css               all the colors and layout
```

To change the sample numbers, edit the files in `src/data/`. To change how a
page looks, edit its file in `src/components/`.
