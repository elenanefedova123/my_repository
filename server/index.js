// ---------------------------------------------------------------------------
// The backend server.
//
// Two jobs:
//   1. Expose GET /api/clients  → the Clients tab calls this. The Airtable
//      token stays here on the server and is never sent to the browser.
//   2. In production, serve the built dashboard (the `dist` folder) so the
//      whole thing runs from one place your team can open.
// ---------------------------------------------------------------------------

import 'dotenv/config'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getClients } from './airtable.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001

// --- API: the Clients tab fetches this ---
app.get('/api/clients', async (_req, res) => {
  try {
    const { source, clients } = await getClients()
    res.json({ source, clients })
  } catch (err) {
    console.error('Failed to load clients:', err)
    // Pass the real reason back so the Clients tab can show it.
    res.status(502).json({ error: String(err?.message || err) })
  }
})

// --- Serve the built frontend in production ---
const distDir = path.join(__dirname, '..', 'dist')
app.use(express.static(distDir))
// Any non-API route returns the app so client-side navigation works.
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'))
})

app.listen(PORT, () => {
  const configured = process.env.AIRTABLE_TOKEN ? 'Airtable' : 'sample data'
  console.log(`API + dashboard running on http://localhost:${PORT} (using ${configured})`)
})
