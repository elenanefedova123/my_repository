import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchClients, deleteClient, importFromAirtable, type Client } from '../data/clients'
import ClientEditor from './ClientEditor'

const MONEY = (n: number) => '$' + Math.round(n).toLocaleString('en-US')

function badgeClass(value: string) {
  const v = value.toLowerCase()
  if (v.includes('active')) return 'status active'
  if (v.includes('onboard')) return 'status onboarding'
  if (v.includes('risk')) return 'status at-risk'
  if (v.includes('churn')) return 'status churned'
  return 'status neutral'
}

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [tier, setTier] = useState('All')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [editorOpen, setEditorOpen] = useState(false)
  const [editorClient, setEditorClient] = useState<Client | null>(null) // null = new
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    fetchClients()
      .then((r) => setClients(r.clients))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Suggestions for the editor's dropdowns, built from existing values.
  const suggestions = useMemo(() => {
    const collect = (key: keyof Client) => {
      const set = new Set<string>()
      clients.forEach((c) => {
        const v = c[key]
        if (typeof v === 'string' && v) set.add(v)
      })
      return Array.from(set).sort()
    }
    return {
      accountOwner: collect('accountOwner'),
      priorityTier: collect('priorityTier'),
      communicationStatus: collect('communicationStatus'),
      region: collect('region'),
    } as Record<string, string[]>
  }, [clients])

  const tiers = useMemo(() => {
    const set = new Set<string>()
    clients.forEach((c) => c.priorityTier && set.add(c.priorityTier))
    return ['All', ...Array.from(set).sort()]
  }, [clients])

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
  const sats = filtered.map((c) => c.satisfactionRate).filter((v): v is number => v != null)
  const avgSat = sats.length ? Math.round(sats.reduce((a, b) => a + b, 0) / sats.length) : null

  // --- selection helpers ---
  const allVisibleSelected = filtered.length > 0 && filtered.every((c) => selected.has(c.id))
  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }
  function toggleAll() {
    setSelected((prev) => {
      if (filtered.every((c) => prev.has(c.id))) return new Set()
      return new Set(filtered.map((c) => c.id))
    })
  }

  // --- actions ---
  function openAdd() {
    setEditorClient(null)
    setEditorOpen(true)
  }
  function openEdit(c: Client) {
    setEditorClient(c)
    setEditorOpen(true)
  }
  function onSaved() {
    setEditorOpen(false)
    load()
  }

  async function deleteSelected() {
    const ids = [...selected]
    if (ids.length === 0) return
    const ok = window.confirm(
      `Delete ${ids.length} client${ids.length > 1 ? 's' : ''} from this dashboard? ` +
        `This does NOT affect Airtable, but it can't be undone here.`,
    )
    if (!ok) return
    setBusy(true)
    setError(null)
    try {
      for (const id of ids) await deleteClient(id)
      setSelected(new Set())
      load()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  async function importAirtable() {
    const ok = window.confirm(
      'Re-import from Airtable? This replaces the dashboard\'s current clients ' +
        'with a fresh copy from Airtable. Any edits, additions, or deletions you ' +
        'made here will be overwritten. (Airtable itself is only read, never changed.)',
    )
    if (!ok) return
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const count = await importFromAirtable()
      setSelected(new Set())
      setNotice(`Imported ${count} client${count === 1 ? '' : 's'} from Airtable.`)
      load()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Clients</h1>
          <p className="muted">
            This dashboard's own copy · {clients.length} records · independent from Airtable
          </p>
        </div>
        <div className="head-actions">
          <span className="pill live">● Independent copy</span>
          <button className="btn" onClick={importAirtable} disabled={busy}>
            ⟳ Import from Airtable
          </button>
          <button className="btn btn-primary" onClick={openAdd}>
            + Add client
          </button>
        </div>
      </header>

      {notice && <div className="notice-box">{notice}</div>}

      {error && (
        <div className="error-box">
          <strong>Something went wrong.</strong>
          <div>{error}</div>
        </div>
      )}

      {!error && !loading && clients.length === 0 && (
        <div className="error-box warn">
          <strong>No clients yet.</strong>
          <div className="muted">
            Add one with the “+ Add client” button, or pull your existing list in
            with “⟳ Import from Airtable”.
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

      {/* Bulk action bar (appears when rows are selected) */}
      {selected.size > 0 && (
        <div className="action-bar">
          <span>{selected.size} selected</span>
          <button className="btn btn-danger" onClick={deleteSelected} disabled={busy}>
            {busy ? 'Deleting…' : `Delete selected`}
          </button>
          <button className="btn" onClick={() => setSelected(new Set())} disabled={busy}>
            Clear
          </button>
        </div>
      )}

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
                  <th className="check">
                    <input type="checkbox" checked={allVisibleSelected} onChange={toggleAll} />
                  </th>
                  <th>Client</th>
                  <th>Account owner</th>
                  <th>Tier</th>
                  <th>Status</th>
                  <th>Region</th>
                  <th className="num">Fee / mo</th>
                  <th className="num">Ad rev. / mo</th>
                  <th className="num">Days since contact</th>
                  <th>Last contacted</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className={selected.has(c.id) ? 'row-selected' : ''}>
                    <td className="check">
                      <input
                        type="checkbox"
                        checked={selected.has(c.id)}
                        onChange={() => toggleOne(c.id)}
                      />
                    </td>
                    <td>{c.name}</td>
                    <td>{c.accountOwner || '—'}</td>
                    <td>{c.priorityTier ? <span className="status neutral">{c.priorityTier}</span> : '—'}</td>
                    <td>
                      {c.communicationStatus ? (
                        <span className={badgeClass(c.communicationStatus)}>{c.communicationStatus}</span>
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
                    <td>
                      <button className="btn btn-sm" onClick={() => openEdit(c)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editorOpen && (
        <ClientEditor
          client={editorClient}
          suggestions={suggestions}
          onClose={() => setEditorOpen(false)}
          onSaved={onSaved}
        />
      )}
    </div>
  )
}
