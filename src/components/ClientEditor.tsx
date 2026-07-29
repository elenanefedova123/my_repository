import { useState } from 'react'
import { createClient, updateClient, type Client, type ClientInput } from '../data/clients'

type FieldKey = keyof ClientInput
type Field = { key: FieldKey; label: string; type: 'text' | 'number' | 'textarea'; suggest?: boolean }

const FIELDS: Field[] = [
  { key: 'name', label: 'Client Name', type: 'text' },
  { key: 'accountOwner', label: 'Account Owner', type: 'text', suggest: true },
  { key: 'priorityTier', label: 'Priority Tier', type: 'text', suggest: true },
  { key: 'communicationStatus', label: 'Communication Status', type: 'text', suggest: true },
  { key: 'region', label: 'Geo / Region', type: 'text', suggest: true },
  { key: 'totalFeeMonthly', label: 'Total Fee (USD) / month', type: 'number' },
  { key: 'mainContact', label: 'Main Contact', type: 'text' },
  { key: 'lastContacted', label: 'Last Contacted / Updated (YYYY-MM-DD)', type: 'text' },
  { key: 'nextAction', label: 'Next Action / Follow-Up', type: 'textarea' },
]

export default function ClientEditor({
  client, // null = creating a brand-new client
  suggestions,
  onClose,
  onSaved,
}: {
  client: Client | null
  suggestions: Record<string, string[]>
  onClose: () => void
  onSaved: () => void
}) {
  const [form, setForm] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {}
    for (const f of FIELDS) {
      const v = client ? client[f.key] : ''
      init[f.key] = v == null ? '' : String(v)
    }
    return init
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function save() {
    setSaving(true)
    setError(null)
    const payload: ClientInput = {}
    for (const f of FIELDS) {
      const raw = form[f.key]
      if (f.type === 'number') {
        // empty string clears the value; otherwise send a number
        ;(payload[f.key] as number | undefined) = raw === '' ? undefined : Number(raw)
      } else {
        ;(payload[f.key] as string) = raw
      }
    }
    try {
      if (client) await updateClient(client.id, payload)
      else await createClient(payload)
      onSaved()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{client ? 'Edit client' : 'Add client'}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {error && (
          <div className="error-box">
            <strong>Couldn't save.</strong>
            <div>{error}</div>
          </div>
        )}

        <div className="form-grid">
          {FIELDS.map((f) => (
            <label key={f.key} className={f.type === 'textarea' ? 'field wide' : 'field'}>
              <span>{f.label}</span>
              {f.type === 'textarea' ? (
                <textarea
                  value={form[f.key]}
                  onChange={(e) => set(f.key, e.target.value)}
                  rows={2}
                />
              ) : (
                <>
                  <input
                    type={f.type === 'number' ? 'number' : 'text'}
                    value={form[f.key]}
                    list={f.suggest ? `list-${f.key}` : undefined}
                    onChange={(e) => set(f.key, e.target.value)}
                  />
                  {f.suggest && (
                    <datalist id={`list-${f.key}`}>
                      {(suggestions[f.key] || []).map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  )}
                </>
              )}
            </label>
          ))}
        </div>

        <div className="modal-foot">
          <button className="btn" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? 'Saving…' : client ? 'Save changes' : 'Create client'}
          </button>
        </div>
      </div>
    </div>
  )
}
