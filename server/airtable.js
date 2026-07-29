// ---------------------------------------------------------------------------
// Talks to Airtable on the SERVER side, so your secret token never reaches
// the browser / your teammates. Called by server/index.js.
//
// If Airtable isn't configured yet (no token in .env), it returns the sample
// clients so the dashboard still works.
// ---------------------------------------------------------------------------

import { sampleClients } from './sampleClients.js'

// Maps the fields the dashboard shows (left) onto your Airtable COLUMN NAMES
// (right). These match Elena's real "Clients" table. If you rename a column in
// Airtable, update the matching string on the right here.
const FIELD_MAP = {
  name: 'Client Name',
  accountOwner: 'Account Owner',
  priorityTier: 'Priority Tier',
  communicationStatus: 'Communication Status',
  totalFeeMonthly: 'Total Fee (USD) monthly',
  adRevenueMonthly: 'Ad Revenue Monthly (USD)',
  region: 'Geo / Region',
  apps: 'Apps',
  mainContact: 'Main Contact',
  satisfactionRate: 'Satisfaction Rate',
  daysSinceLastContact: 'Days Since Last Contact',
  lastContacted: 'Last Contacted / Updated',
  nextAction: 'Next Action / Follow-Up',
}

// Airtable cells can be text, numbers, single-selects, collaborators (objects),
// or arrays. These helpers turn any of those into a plain string or number.
function asText(v) {
  if (v == null) return ''
  if (Array.isArray(v)) return v.map(asText).filter(Boolean).join(', ')
  if (typeof v === 'object') return v.name || v.text || v.email || v.label || ''
  return String(v)
}

function asNumber(v) {
  if (v == null || v === '') return null
  if (typeof v === 'number') return v
  const n = Number(String(v).replace(/[^0-9.\-]/g, '')) // strip $ , % etc.
  return Number.isFinite(n) ? n : null
}

function mapRecord(record) {
  const f = record.fields || {}
  return {
    id: record.id,
    name: asText(f[FIELD_MAP.name]) || '(no name)',
    accountOwner: asText(f[FIELD_MAP.accountOwner]),
    priorityTier: asText(f[FIELD_MAP.priorityTier]),
    communicationStatus: asText(f[FIELD_MAP.communicationStatus]),
    totalFeeMonthly: asNumber(f[FIELD_MAP.totalFeeMonthly]) ?? 0,
    adRevenueMonthly: asNumber(f[FIELD_MAP.adRevenueMonthly]) ?? 0,
    region: asText(f[FIELD_MAP.region]),
    apps: asText(f[FIELD_MAP.apps]),
    mainContact: asText(f[FIELD_MAP.mainContact]),
    satisfactionRate: asNumber(f[FIELD_MAP.satisfactionRate]),
    daysSinceLastContact: asNumber(f[FIELD_MAP.daysSinceLastContact]),
    lastContacted: asText(f[FIELD_MAP.lastContacted]),
    nextAction: asText(f[FIELD_MAP.nextAction]),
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
      // Turn Airtable's raw error into a plain-language hint.
      let hint = `Airtable responded ${res.status}.`
      if (res.status === 401) hint = 'Airtable rejected the token (401). Check AIRTABLE_TOKEN in .env.'
      else if (res.status === 403) hint = 'Token lacks access to this base (403). Add the base + data.records:read scope to the token.'
      else if (res.status === 404) hint = `Base or table not found (404). Check AIRTABLE_BASE and AIRTABLE_TABLE ("${table}") in .env.`
      throw new Error(`${hint} — ${body}`)
    }
    const data = await res.json()
    all.push(...data.records.map(mapRecord))
    offset = data.offset
  } while (offset)

  return { source: 'airtable', clients: all }
}
