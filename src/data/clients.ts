// ---------------------------------------------------------------------------
// CLIENTS data (the "Clients" tab).
//
// The browser NEVER talks to Airtable directly (that would leak the secret
// token to your teammates). Instead it calls our own backend at /api/clients,
// and the backend talks to Airtable using a token kept safely on the server.
//
// The fields below match the real Airtable "Clients" table. The column-name
// mapping lives in server/airtable.js (FIELD_MAP / WRITABLE_MAP).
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

// Fields the dashboard is allowed to send when creating/updating a client.
export type ClientInput = Partial<Pick<
  Client,
  | 'name'
  | 'accountOwner'
  | 'priorityTier'
  | 'communicationStatus'
  | 'region'
  | 'totalFeeMonthly'
  | 'mainContact'
  | 'lastContacted'
  | 'nextAction'
>>

export type ClientsResponse = {
  source: 'local' | 'airtable' | 'sample'
  clients: Client[]
}

// Pull the human-readable error message out of a failed response.
async function errorMessage(res: Response): Promise<string> {
  try {
    const body = await res.json()
    if (body?.error) return body.error
  } catch {
    // not JSON — fall through
  }
  return `The server returned an error (status ${res.status}).`
}

/** Load all clients (real Airtable data when configured, else sample data). */
export async function fetchClients(): Promise<ClientsResponse> {
  const res = await fetch('/api/clients')
  if (!res.ok) throw new Error(await errorMessage(res))
  return res.json() as Promise<ClientsResponse>
}

/** Create a new client in the dashboard's own store. */
export async function createClient(fields: ClientInput): Promise<Client> {
  const res = await fetch('/api/clients', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  })
  if (!res.ok) throw new Error(await errorMessage(res))
  return res.json() as Promise<Client>
}

/** Update an existing client in the dashboard's own store. */
export async function updateClient(id: string, fields: ClientInput): Promise<Client> {
  const res = await fetch(`/api/clients/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  })
  if (!res.ok) throw new Error(await errorMessage(res))
  return res.json() as Promise<Client>
}

/** Delete a client from the dashboard's own store (Airtable is not affected). */
export async function deleteClient(id: string): Promise<void> {
  const res = await fetch(`/api/clients/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error(await errorMessage(res))
}

/**
 * Re-import a fresh copy from Airtable, replacing the dashboard's current
 * clients. Read-only against Airtable. Returns how many were imported.
 */
export async function importFromAirtable(): Promise<number> {
  const res = await fetch('/api/import-airtable', { method: 'POST' })
  if (!res.ok) throw new Error(await errorMessage(res))
  const body = (await res.json()) as { imported: number }
  return body.imported
}
