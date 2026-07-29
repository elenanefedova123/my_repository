// ---------------------------------------------------------------------------
// CLIENTS data (this is the "Clients" tab you asked for).
//
// Right now this returns SAMPLE clients so the tab works out of the box.
// The fields below (Client, Account Manager, Status, Platform, Country,
// MRR, Apps, Last Contact) mirror the kind of columns you keep in Airtable.
//
// When you are ready to pull the REAL data from Airtable, you don't rewrite
// the tab — you just make `fetchClients()` talk to Airtable instead of
// returning the sample list. The commented-out block at the bottom shows
// exactly how to do that.
// ---------------------------------------------------------------------------

export type ClientStatus = 'Active' | 'Onboarding' | 'At Risk' | 'Churned'

export type Client = {
  id: string
  name: string
  accountManager: string
  status: ClientStatus
  platform: 'iOS' | 'Android' | 'Both'
  country: string
  mrr: number // monthly recurring revenue, in USD
  apps: number
  lastContact: string // ISO date, e.g. "2026-07-21"
}

const sampleClients: Client[] = [
  { id: 'c1', name: 'PixelForge Studios', accountManager: 'Elena Nefedova', status: 'Active', platform: 'Both', country: 'United States', mrr: 42000, apps: 6, lastContact: '2026-07-24' },
  { id: 'c2', name: 'Nordic Games AB', accountManager: 'Marco Bianchi', status: 'Active', platform: 'iOS', country: 'Sweden', mrr: 31500, apps: 3, lastContact: '2026-07-21' },
  { id: 'c3', name: 'Dragon Byte Ltd', accountManager: 'Elena Nefedova', status: 'Onboarding', platform: 'Android', country: 'United Kingdom', mrr: 8000, apps: 1, lastContact: '2026-07-27' },
  { id: 'c4', name: 'Sunrise Mobile', accountManager: 'Priya Patel', status: 'At Risk', platform: 'Both', country: 'India', mrr: 15600, apps: 4, lastContact: '2026-06-30' },
  { id: 'c5', name: 'Kaiju Interactive', accountManager: 'Marco Bianchi', status: 'Active', platform: 'iOS', country: 'Japan', mrr: 27800, apps: 2, lastContact: '2026-07-25' },
  { id: 'c6', name: 'Cactus Games', accountManager: 'Priya Patel', status: 'Churned', platform: 'Android', country: 'Mexico', mrr: 0, apps: 0, lastContact: '2026-05-14' },
  { id: 'c7', name: 'Aurora Play', accountManager: 'Elena Nefedova', status: 'Active', platform: 'Both', country: 'Canada', mrr: 19400, apps: 5, lastContact: '2026-07-28' },
  { id: 'c8', name: 'Zephyr Softworks', accountManager: 'Marco Bianchi', status: 'Onboarding', platform: 'iOS', country: 'Germany', mrr: 5000, apps: 1, lastContact: '2026-07-26' },
]

/**
 * Returns the list of clients shown in the Clients tab.
 *
 * Today it returns the sample list above. To connect Airtable, replace the
 * body with the fetch shown in the comment below.
 */
export async function fetchClients(): Promise<Client[]> {
  return sampleClients
}

// ---------------------------------------------------------------------------
// HOW TO CONNECT AIRTABLE (do this when you have your API key + base ID).
//
// 1. In Airtable: create a Personal Access Token and note your Base ID
//    (starts with "app...") and the exact Table name.
// 2. Put them in a file called `.env` in the project root (see .env.example):
//       VITE_AIRTABLE_TOKEN=your_token_here
//       VITE_AIRTABLE_BASE=appXXXXXXXXXXXXXX
//       VITE_AIRTABLE_TABLE=Clients
// 3. Replace the body of fetchClients() above with this:
//
// export async function fetchClients(): Promise<Client[]> {
//   const token = import.meta.env.VITE_AIRTABLE_TOKEN
//   const base = import.meta.env.VITE_AIRTABLE_BASE
//   const table = import.meta.env.VITE_AIRTABLE_TABLE
//   const res = await fetch(
//     `https://api.airtable.com/v0/${base}/${encodeURIComponent(table)}`,
//     { headers: { Authorization: `Bearer ${token}` } },
//   )
//   const data = await res.json()
//   // Airtable returns { records: [{ id, fields: {...} }] }. Map each record's
//   // `fields` onto the Client shape. Change the field names on the right-hand
//   // side to match YOUR Airtable column names exactly.
//   return data.records.map((r: any) => ({
//     id: r.id,
//     name: r.fields['Client'],
//     accountManager: r.fields['Account Manager'],
//     status: r.fields['Status'],
//     platform: r.fields['Platform'],
//     country: r.fields['Country'],
//     mrr: r.fields['MRR'] ?? 0,
//     apps: r.fields['Apps'] ?? 0,
//     lastContact: r.fields['Last Contact'],
//   }))
// }
//
// NOTE (important): calling Airtable directly from the browser exposes your
// token to anyone who opens the page. That's fine for a private, internal
// prototype on your own machine. Before sharing this dashboard with others,
// the call should be moved to a tiny backend so the token stays secret — I
// can set that up for you when you get there.
// ---------------------------------------------------------------------------
