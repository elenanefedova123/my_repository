// ---------------------------------------------------------------------------
// CLIENTS data (the "Clients" tab).
//
// The browser NEVER talks to Airtable directly (that would leak the secret
// token to your teammates). Instead it calls our own backend at /api/clients,
// and the backend talks to Airtable using a token kept safely on the server.
//
// See server/airtable.js for the Airtable call, and .env.example for the
// settings you provide once.
// ---------------------------------------------------------------------------

export type ClientStatus = 'Active' | 'Onboarding' | 'At Risk' | 'Churned'

export type Client = {
  id: string
  name: string
  accountManager: string
  status: ClientStatus
  platform: 'iOS' | 'Android' | 'Both' | string
  country: string
  mrr: number // monthly recurring revenue, in USD
  apps: number
  lastContact: string // e.g. "2026-07-21"
}

/**
 * Loads the clients shown in the Clients tab from our backend.
 * The backend returns real Airtable data when configured, or sample data
 * until then.
 */
export async function fetchClients(): Promise<Client[]> {
  const res = await fetch('/api/clients')
  if (!res.ok) throw new Error(`Failed to load clients (status ${res.status})`)
  const data = await res.json()
  return data.clients as Client[]
}
