// ---------------------------------------------------------------------------
// Talks to Airtable on the SERVER side, so your secret token never reaches
// the browser / your teammates. Called by server/index.js.
//
// If Airtable isn't configured yet (no token in .env), it returns the sample
// clients so the dashboard still works.
// ---------------------------------------------------------------------------

import { sampleClients } from './sampleClients.js'

// Map your Airtable COLUMN NAMES (right side) onto the fields the dashboard
// expects (left side). If your Airtable columns are named differently, change
// ONLY the strings on the right to match them exactly.
const FIELD_MAP = {
  name: 'Client',
  accountManager: 'Account Manager',
  status: 'Status',
  platform: 'Platform',
  country: 'Country',
  mrr: 'MRR',
  apps: 'Apps',
  lastContact: 'Last Contact',
}

function mapRecord(record) {
  const f = record.fields || {}
  return {
    id: record.id,
    name: f[FIELD_MAP.name] ?? '(no name)',
    accountManager: f[FIELD_MAP.accountManager] ?? '—',
    status: f[FIELD_MAP.status] ?? 'Active',
    platform: f[FIELD_MAP.platform] ?? '—',
    country: f[FIELD_MAP.country] ?? '—',
    mrr: Number(f[FIELD_MAP.mrr] ?? 0),
    apps: Number(f[FIELD_MAP.apps] ?? 0),
    lastContact: f[FIELD_MAP.lastContact] ?? '',
  }
}

export async function getClients() {
  const token = process.env.AIRTABLE_TOKEN
  const base = process.env.AIRTABLE_BASE
  const table = process.env.AIRTABLE_TABLE || 'Clients'

  // Not configured yet → fall back to sample data.
  if (!token || !base) {
    return { source: 'sample', clients: sampleClients }
  }

  // Airtable returns at most 100 rows per request and gives an `offset`
  // token to fetch the next page. Loop until there are no more pages.
  const all = []
  let offset
  do {
    const url = new URL(`https://api.airtable.com/v0/${base}/${encodeURIComponent(table)}`)
    url.searchParams.set('pageSize', '100')
    if (offset) url.searchParams.set('offset', offset)

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) {
      const body = await res.text()
      throw new Error(`Airtable responded ${res.status}: ${body}`)
    }
    const data = await res.json()
    all.push(...data.records.map(mapRecord))
    offset = data.offset
  } while (offset)

  return { source: 'airtable', clients: all }
}
