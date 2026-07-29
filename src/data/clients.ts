// ---------------------------------------------------------------------------
// CLIENTS data (the "Clients" tab).
//
// The browser NEVER talks to Airtable directly (that would leak the secret
// token to your teammates). Instead it calls our own backend at /api/clients,
// and the backend talks to Airtable using a token kept safely on the server.
//
// The fields below match your real Airtable "Clients" table. The column-name
// mapping lives in server/airtable.js (FIELD_MAP).
// ---------------------------------------------------------------------------

export type Client = {
  id: string
  name: string // Client Name
  accountOwner: string // Account Owner
  priorityTier: string // Priority Tier
  communicationStatus: string // Communication Status
  totalFeeMonthly: number // Total Fee (USD) monthly
  adRevenueMonthly: number // Ad Revenue Monthly (USD)
  region: string // Geo / Region
  apps: string // Apps
  mainContact: string // Main Contact
  satisfactionRate: number | null // Satisfaction Rate
  daysSinceLastContact: number | null // Days Since Last Contact
  lastContacted: string // Last Contacted / Updated
  nextAction: string // Next Action / Follow-Up
}

export type ClientsResponse = {
  source: 'airtable' | 'sample'
  clients: Client[]
}

/**
 * Loads the clients shown in the Clients tab from our backend.
 * The backend returns real Airtable data when configured, or sample data
 * until then. Throws with a readable message if the backend reports a problem.
 */
export async function fetchClients(): Promise<ClientsResponse> {
  const res = await fetch('/api/clients')
  if (!res.ok) {
    let msg = `The server returned an error (status ${res.status}).`
    try {
      const body = await res.json()
      if (body?.error) msg = body.error
    } catch {
      // response wasn't JSON; keep the generic message
    }
    throw new Error(msg)
  }
  return res.json() as Promise<ClientsResponse>
}
