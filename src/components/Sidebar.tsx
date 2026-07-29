// The left navigation. Each entry is a "tab". Clicking one changes `active`,
// which App.tsx uses to decide which page to show on the right.

export type TabId = 'overview' | 'clients'

const tabs: { id: TabId; label: string; icon: string }[] = [
  { id: 'overview', label: 'Mediation Overview', icon: '📈' },
  { id: 'clients', label: 'Clients', icon: '🧑‍💼' },
]

export default function Sidebar({
  active,
  onChange,
}: {
  active: TabId
  onChange: (id: TabId) => void
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-dot" /> Monetization
      </div>
      <nav>
        {tabs.map((t) => (
          <button
            key={t.id}
            className={t.id === active ? 'nav-item active' : 'nav-item'}
            onClick={() => onChange(t.id)}
          >
            <span className="nav-icon">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
      <div className="sidebar-foot">Starter build · sample data</div>
    </aside>
  )
}
