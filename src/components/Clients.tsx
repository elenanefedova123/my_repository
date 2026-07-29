import { useEffect, useMemo, useState } from 'react'
import { fetchClients, type Client, type ClientStatus } from '../data/clients'

const MONEY = (n: number) => '$' + n.toLocaleString('en-US')

const STATUS_ORDER: ClientStatus[] = ['Active', 'Onboarding', 'At Risk', 'Churned']

// The "Clients" page — your Airtable data lives here.
export default function Clients() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | ClientStatus>('All')

  // Load the clients once when the page first appears.
  useEffect(() => {
    fetchClients()
      .then(setClients)
      .finally(() => setLoading(false))
  }, [])

  // Apply the search box + status filter.
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return clients.filter((c) => {
      const matchesText =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.accountManager.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter
      return matchesText && matchesStatus
    })
  }, [clients, search, statusFilter])

  const totalMrr = filtered.reduce((sum, c) => sum + c.mrr, 0)
  const activeCount = filtered.filter((c) => c.status === 'Active').length

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Clients</h1>
          <p className="muted">Migrated from Airtable · {clients.length} records</p>
        </div>
        <span className="pill">Demo</span>
      </header>

      {/* Summary cards */}
      <section className="kpi-grid">
        <div className="card stat">
          <div className="stat-label">Total clients</div>
          <div className="stat-value">{filtered.length}</div>
        </div>
        <div className="card stat">
          <div className="stat-label">Active</div>
          <div className="stat-value">{activeCount}</div>
        </div>
        <div className="card stat">
          <div className="stat-label">Combined MRR</div>
          <div className="stat-value">{MONEY(totalMrr)}</div>
        </div>
      </section>

      {/* Search + filter controls */}
      <div className="toolbar">
        <input
          className="search"
          placeholder="Search by client, manager, or country…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filters">
          {(['All', ...STATUS_ORDER] as const).map((s) => (
            <button
              key={s}
              className={statusFilter === s ? 'chip active' : 'chip'}
              onClick={() => setStatusFilter(s)}
            >
              {s}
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
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Account manager</th>
                <th>Status</th>
                <th>Platform</th>
                <th>Country</th>
                <th className="num">MRR</th>
                <th className="num">Apps</th>
                <th>Last contact</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.accountManager}</td>
                  <td>
                    <span className={`status ${c.status.replace(/\s+/g, '-').toLowerCase()}`}>
                      {c.status}
                    </span>
                  </td>
                  <td>{c.platform}</td>
                  <td>{c.country}</td>
                  <td className="num">{MONEY(c.mrr)}</td>
                  <td className="num">{c.apps}</td>
                  <td>{c.lastContact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
