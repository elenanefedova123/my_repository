// ---------------------------------------------------------------------------
// READ-ONLY Airtable access, used only to IMPORT a fresh copy of your clients
// into the dashboard's own store. This never creates, edits, or deletes
// anything in Airtable.
// ---------------------------------------------------------------------------

// Maps the fields the dashboard uses (left) onto your Airtable COLUMN NAMES
// (right). If you rename a column in Airtable, update the string on the right.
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

function asText(v) {
  if (v == null) return ''
  if (Array.isArray(v)) return v.map(asText).filter(Boolean).join(', ')
  if (typeof v === 'object') return v.name || v.text || v.email || v.label || ''
  return String(v)
}
function asNumber(v) {
  if (v == null || v === '') return null
  if (typeof v === 'number') return v
  const n = Number(String(v).replace(/[^0-9.\-]/g, ''))
  return Number.isFinite(n) ? n : null
}

function mapRecord(record) {
  const f = record.fields || {}
  return {
    // Note: we keep Airtable's record id as the initial id, but once imported
    // the record lives independently in the dashboard's own store.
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

function config() {
  return {
    token: process.env.AIRTABLE_TOKEN,
    base: process.env.AIRTABLE_BASE,
    table: process.env.AIRTABLE_TABLE || 'Clients',
  }
}

/** True when a token + base are set in .env. */
export function airtableConfigured() {
  const { token, base } = config()
  return Boolean(token && base)
}

function hintFor(status, table) {
  if (status === 401) return 'Airtable rejected the token (401). Check AIRTABLE_TOKEN in .env.'
  if (status === 403) return 'The token lacks access (403). Add the base and the data.records:read scope to the token.'
  if (status === 404) return `Base or table not found (404). Check AIRTABLE_BASE and AIRTABLE_TABLE ("${table}") in .env.`
  return `Airtable responded ${status}.`
}

/** Read every client from Airtable and return them mapped to our field names. */
export async function fetchFromAirtable() {
  const { token, base, table } = config()
  if (!token || !base) {
    throw new Error('Airtable isn’t connected. Add AIRTABLE_TOKEN and AIRTABLE_BASE to .env to import.')
  }

  const all = []
  let offset
  do {
    const url = new URL(`https://api.airtable.com/v0/${base}/${encodeURIComponent(table)}`)
    url.searchParams.set('pageSize', '100')
    if (offset) url.searchParams.set('offset', offset)

    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
    if (!res.ok) {
      const body = await res.text()
      throw new Error(`${hintFor(res.status, table)} — ${body}`)
    }
    const data = await res.json()
    all.push(...data.records.map(mapRecord))
    offset = data.offset
  } while (offset)

  return all
}
