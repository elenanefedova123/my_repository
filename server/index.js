// ---------------------------------------------------------------------------
// The backend server.
//
// Jobs:
//   1. Serve the dashboard's OWN client data (from server/store.js) and let
//      it be added to / edited / deleted — independently of Airtable.
//   2. Offer a read-only "import from Airtable" to (re)seed that data.
//   3. In production, serve the built dashboard (the `dist` folder).
// ---------------------------------------------------------------------------

import 'dotenv/config'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  isInitialized,
  getAll,
  replaceAll,
  createOne,
  updateOne,
  deleteOne,
} from './store.js'
import { fetchFromAirtable, airtableConfigured } from './airtable.js'
import { sampleClients } from './sampleClients.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001

app.use(express.json())

function handle(fn) {
  return async (req, res) => {
    try {
      res.json(await fn(req))
    } catch (err) {
      console.error('API error:', err)
      res.status(502).json({ error: String(err?.message || err) })
    }
  }
}

// On first ever launch, fill the local store once — from Airtable if it's
// configured, otherwise with sample data. After that, the local store is the
// source of truth and Airtable is only touched via the Import button.
async function ensureSeeded() {
  if (await isInitialized()) return
  if (airtableConfigured()) {
    try {
      const clients = await fetchFromAirtable()
      await replaceAll(clients)
      console.log(`Seeded local store with ${clients.length} clients imported from Airtable.`)
      return
    } catch (err) {
      console.warn('Could not import from Airtable, using sample data instead:', err.message)
    }
  }
  await replaceAll(sampleClients)
  console.log('Seeded local store with sample data.')
}

// Read all clients (from the dashboard's own store)
app.get('/api/clients', handle(async () => ({ source: 'local', clients: await getAll() })))

// Create / update / delete — all local, Airtable is never modified
app.post('/api/clients', handle(async (req) => await createOne(req.body?.fields || {})))
app.patch('/api/clients/:id', handle(async (req) => await updateOne(req.params.id, req.body?.fields || {})))
app.delete('/api/clients/:id', handle(async (req) => await deleteOne(req.params.id)))

// Re-import a fresh copy from Airtable (read-only), replacing the local store
app.post(
  '/api/import-airtable',
  handle(async () => {
    const clients = await fetchFromAirtable()
    await replaceAll(clients)
    return { imported: clients.length, clients }
  }),
)

// --- Serve the built frontend in production ---
const distDir = path.join(__dirname, '..', 'dist')
app.use(express.static(distDir))
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'))
})

await ensureSeeded()
app.listen(PORT, () => {
  console.log(`API + dashboard running on http://localhost:${PORT}`)
})
