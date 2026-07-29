// ---------------------------------------------------------------------------
// The dashboard's OWN client store — completely independent from Airtable.
//
// Data is kept in server/data/clients.json on this server. All adds, edits,
// and deletes happen here and never touch Airtable. (Airtable is only ever
// READ, and only when you press "Import from Airtable".)
// ---------------------------------------------------------------------------

import { randomUUID } from 'node:crypto'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')
const FILE = path.join(DATA_DIR, 'clients.json')

let cache = null // null = not loaded from disk yet

async function loadFromDisk() {
  try {
    const data = JSON.parse(await readFile(FILE, 'utf8'))
    cache = Array.isArray(data.clients) ? data.clients : []
  } catch {
    cache = null // file doesn't exist yet
  }
}

async function persist() {
  await mkdir(DATA_DIR, { recursive: true })
  await writeFile(FILE, JSON.stringify({ clients: cache }, null, 2))
}

// Fill in any missing fields with sensible defaults.
function normalize(fields) {
  return {
    name: fields.name ?? '',
    accountOwner: fields.accountOwner ?? '',
    priorityTier: fields.priorityTier ?? '',
    communicationStatus: fields.communicationStatus ?? '',
    totalFeeMonthly: Number(fields.totalFeeMonthly ?? 0) || 0,
    adRevenueMonthly: Number(fields.adRevenueMonthly ?? 0) || 0,
    region: fields.region ?? '',
    apps: fields.apps ?? '',
    mainContact: fields.mainContact ?? '',
    satisfactionRate: fields.satisfactionRate ?? null,
    daysSinceLastContact: fields.daysSinceLastContact ?? null,
    lastContacted: fields.lastContacted ?? '',
    nextAction: fields.nextAction ?? '',
  }
}

/** Has the store ever been filled? (false on a brand-new server.) */
export async function isInitialized() {
  if (cache === null) await loadFromDisk()
  return cache !== null
}

export async function getAll() {
  if (cache === null) await loadFromDisk()
  return cache || []
}

/** Replace the entire store (used by the one-time / re-import from Airtable). */
export async function replaceAll(clients) {
  cache = clients.map((c) => ({ ...normalize(c), id: c.id || randomUUID() }))
  await persist()
  return cache
}

export async function createOne(fields) {
  if (cache === null) await loadFromDisk()
  if (cache === null) cache = []
  const client = { id: randomUUID(), ...normalize(fields) }
  cache.push(client)
  await persist()
  return client
}

export async function updateOne(id, fields) {
  if (cache === null) await loadFromDisk()
  const idx = (cache || []).findIndex((c) => c.id === id)
  if (idx === -1) throw new Error('That client no longer exists in the dashboard.')
  const merged = { ...cache[idx] }
  for (const [k, v] of Object.entries(fields)) {
    if (v !== undefined) merged[k] = v // only overwrite fields that were sent
  }
  cache[idx] = merged
  await persist()
  return merged
}

export async function deleteOne(id) {
  if (cache === null) await loadFromDisk()
  cache = (cache || []).filter((c) => c.id !== id)
  await persist()
  return { id, deleted: true }
}
