// ---------------------------------------------------------------------------
// Talks to Airtable on the SERVER side, so your secret token never reaches
// the browser / your teammates. Called by server/index.js.
//
// Supports reading, creating, updating, and deleting client records.
// If Airtable isn't configured yet (no token in .env), reads return sample
// data and writes return a friendly "connect Airtable first" error.
// ---------------------------------------------------------------------------

import { sampleClients } from './sampleClients.js'

// Maps the fields the dashboard shows (left) onto your Airtable COLUMN NAMES
// (right). These match the real "Clients" table.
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

// Only these fields can be edited/created from the dashboard. (We deliberately
// leave out computed columns like "Days Since Last Contact", which Airtable
// calculates and won't let anyone write to.)
const WRITABLE_MAP = {
  name: 'Client Name',
  accountOwner: 'Account Owner',
  priorityTier: 'Priority Tier',
  communicationStatus: 'Communication Status',
  region: 'Geo / Region',
  totalFeeMonthly: 'Total Fee (USD) monthly',
  mainContact: 'Main Contact',
  lastContacted: 'Last Contacted / Updated',
  nextAction: 'Next Action / Follow-Up',
}
const NUMERIC_FIELDS = new Set(['totalFeeMonthly'])

// ---- value coercion (Airtable cells can be text, numbers, selects, etc.) ----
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

// Turn a partial dashboard object into the Airtable `fields` payload,
// keeping only writable columns.
function buildFields(partial) {
  const fields = {}
  for (const [key, col] of Object.entries(WRITABLE_MAP)) {
    if (partial[key] === undefined) continue
    let v = partial[key]
    if (NUMERIC_FIELDS.has(key)) v = asNumber(v)
    if (v === '') v = null // empty input clears the cell
    fields[col] = v
  }
  return fields
}

// ---- configuration + shared request helper ----
function config() {
  return {
    token: process.env.AIRTABLE_TOKEN,
    base: process.env.AIRTABLE_BASE,
    table: process.env.AIRTABLE_TABLE || 'Clients',
  }
}
function requireConfig() {
  const c = config()
  if (!c.token || !c.base) {
    throw new Error(
      'Airtable isn’t connected yet. Add AIRTABLE_TOKEN and AIRTABLE_BASE to your .env file to enable this.',
    )
  }
  return c
}
function hintFor(status, table) {
  if (status === 401) return 'Airtable rejected the token (401). Check AIRTABLE_TOKEN in .env.'
  if (status === 403)
    return 'The token isn’t allowed to do this (403). Give the token BOTH the data.records:read AND data.records:write scopes, and access to this base.'
  if (status === 404) return `Base or table not found (404). Check AIRTABLE_BASE and AIRTABLE_TABLE ("${table}") in .env.`
  if (status === 422)
    return 'Airtable couldn’t accept a value (422) — a column may be read-only (e.g. a formula) or a value didn’t match the column type.'
  return `Airtable responded ${status}.`
}
async function call(method, pathSuffix, body) {
  const { token, base, table } = requireConfig()
  const url = `https://api.airtable.com/v0/${base}/${encodeURIComponent(table)}${pathSuffix}`
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`${hintFor(res.status, table)} — ${text}`)
  }
  return res.json()
}

// ---- the operations used by the API ----
export async function getClients() {
  const { token, base } = config()
  if (!token || !base) return { source: 'sample', clients: sampleClients }

  const all = []
  let offset
  do {
    const suffix = `?pageSize=100${offset ? `&offset=${encodeURIComponent(offset)}` : ''}`
    const data = await call('GET', suffix)
    all.push(...data.records.map(mapRecord))
    offset = data.offset
  } while (offset)

  return { source: 'airtable', clients: all }
}

export async function createClient(partial) {
  const data = await call('POST', '', { fields: buildFields(partial), typecast: true })
  return mapRecord(data)
}

export async function updateClient(id, partial) {
  const data = await call('PATCH', `/${id}`, { fields: buildFields(partial), typecast: true })
  return mapRecord(data)
}

export async function deleteClient(id) {
  await call('DELETE', `/${id}`)
  return { id, deleted: true }
}
