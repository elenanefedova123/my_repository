import { useEffect, useMemo, useState } from 'react'
import { fetchClients, type Client } from '../data/clients'

const MONEY = (n: number) => '$' + Math.round(n).toLocaleString('en-US')

// Turn a status/tier value into a CSS class so known ones get a color.
function badgeClass(value: string) {
  const v = value.toLowerCase()
  if (v.includes('active')) return 'status active'
  if (v.includes('onboard')) return 'status onboarding'
  if (v.includes('risk')) return 'status at-risk'
  if (v.includes('churn')) return 'status churned'
  return 'status neutral'
}

// The "Clients" page — your Airtable data lives here.
export default function Clients() {
  const [clients, setClients] = useState<Client[]>([])
  const [source, setSource] = useState<'airtable' | 'sample'>('sample')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [tier, setTier] = useState('All')

  // Load the clients once when the page first appears.
  useEffect(() => {
    fetchClients()
      .then((r) => {
        setClients(r.clients)
        setSource(r.source)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  // Build the tier filter buttons from whatever tiers actually exist.
  const tiers = useMemo(() => {
    const set = new Set<string>()
    clients.forEach((c) => c.priorityTier && set.add(c.priorityTier))
    return ['All', ...Array.from(set).sort()]
  }, [clients])

  // Apply the search box + tier filter.
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return clients.filter((c) => {
      const matchesText =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.accountOwner.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.mainContact.toLowerCase().includes(q)
      const matchesTier = tier === 'All' || c.priorityTier === tier
      return matchesText && matchesTier
    })
  }, [clients, search, tier])

  const totalFee = filtered.reduce((s, c) => s + c.totalFeeMonthly, 0)
  const totalAdRev = filtered.reduce((s, c) => s + c.adRevenueMonthly, 0)
  const sats = filtered
    .map((c) => c.satisfactionRate)
    .filter((v): v is number => v != null)
  const avgSat = sats.length ? Math.round(sats.reduce((a, b) => a + b, 0) / sats.length) : null

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Clients</h1>
          <p className="muted">
            {source === 'airtable'
              ? `Live from Airtable · ${clients.length} records`
              : `Sample data · ${clients.length} records`}
          </p>
        </div>
        <span className={source === 'airtable' ? 'pill live' : 'pill sample'}>
          {source === 'airtable' ? '● Airtable' : '● Sample data'}
        </span>
      </header>

      {/* Error banner — shows the real reason if Airtable fails */}
      {error && (
        <div className="error-box">
          <strong>Couldn't load your clients.</strong>
          <div>{error}</div>
          <div className="muted">
            Fix the value in your <code>.env</code> file, then stop the app
            (Ctrl + C) and run <code>npm run dev</code> again.
          </div>
        </div>
      )}

      {/* Connected but no rows came back */}
      {!error && !loading && source === 'airtable' && clients.length === 0 && (
        <div className="error-box warn">
          <strong>Connected to Airtable, but the table is empty.</strong>
          <div className="muted">
            Double-check <code>AIRTABLE_TABLE</code> in <code>.env</code> matches
            your table name exactly.
          </div>
        </div>
      )}

      {/* Summary cards */}
      <section className="kpi-grid">
        <div className="card stat">
          <div className="stat-label">Clients</div>
          <div className="stat-value">{filtered.length}</div>
        </div>
        <div className="card stat">
          <div className="stat-label">Total fee / month</div>
          <div className="stat-value">{MONEY(totalFee)}</div>
        </div>
        <div className="card stat">
          <div className="stat-label">Ad revenue / month</div>
          <div className="stat-value">{MONEY(totalAdRev)}</div>
        </div>
        <div className="card stat">
          <div className="stat-label">Avg. satisfaction</div>
          <div className="stat-value">{avgSat == null ? '—' : `${avgSat}%`}</div>
        </div>
      </section>

      {/* Search + tier filter */}
      <div className="toolbar">
        <input
          className="search"
          placeholder="Search by client, owner, region, or contact…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filters">
          {tiers.map((t) => (
            <button
              key={t}
              className={tier === t ? 'chip active' : 'chip'}
              onClick={() => setTier(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Clients table */}
      <section className="card">
        {loading ? (
          <p className="muted">Loading clients…</p>
        ) : filtered.length === 0 ? (
          <p className="muted">No clients match your search.</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Account owner</th>
                  <th>Tier</th>
                  <th>Status</th>
                  <th>Region</th>
                  <th className="num">Fee / mo</th>
                  <th className="num">Ad rev. / mo</th>
                  <th className="num">Days since contact</th>
                  <th>Last contacted</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>{c.accountOwner || '—'}</td>
                    <td>{c.priorityTier ? <span className="status neutral">{c.priorityTier}</span> : '—'}</td>
                    <td>
                      {c.communicationStatus ? (
                        <span className={badgeClass(c.communicationStatus)}>
                          {c.communicationStatus}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>{c.region || '—'}</td>
                    <td className="num">{MONEY(c.totalFeeMonthly)}</td>
                    <td className="num">{MONEY(c.adRevenueMonthly)}</td>
                    <td className="num">
                      {c.daysSinceLastContact == null ? (
                        '—'
                      ) : (
                        <span className={c.daysSinceLastContact > 30 ? 'danger' : ''}>
                          {c.daysSinceLastContact}
                        </span>
                      )}
                    </td>
                    <td>{c.lastContacted || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
