// ---------------------------------------------------------------------------
// The backend server.
//
// Jobs:
//   1. Expose the /api/clients endpoints (read / create / update / delete).
//      The Airtable token stays here on the server, never in the browser.
//   2. In production, serve the built dashboard (the `dist` folder) so the
//      whole thing runs from one place your team can open.
// ---------------------------------------------------------------------------

import 'dotenv/config'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getClients, createClient, updateClient, deleteClient } from './airtable.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001

app.use(express.json()) // lets us read JSON bodies on POST/PATCH

// Small wrapper so every route reports errors the same friendly way.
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

// Read all clients
app.get('/api/clients', handle(async () => await getClients()))

// Create a new client
app.post('/api/clients', handle(async (req) => await createClient(req.body?.fields || {})))

// Update one client
app.patch('/api/clients/:id', handle(async (req) => await updateClient(req.params.id, req.body?.fields || {})))

// Delete one client
app.delete('/api/clients/:id', handle(async (req) => await deleteClient(req.params.id)))

// --- Serve the built frontend in production ---
const distDir = path.join(__dirname, '..', 'dist')
app.use(express.static(distDir))
// Any non-API GET returns the app so client-side navigation works.
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'))
})

app.listen(PORT, () => {
  const configured = process.env.AIRTABLE_TOKEN ? 'Airtable' : 'sample data'
  console.log(`API + dashboard running on http://localhost:${PORT} (using ${configured})`)
})
