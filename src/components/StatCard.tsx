import type { Kpi } from '../data/mediation'

// A single "big number" card, like the ones across the top of the console.
export default function StatCard({ kpi }: { kpi: Kpi }) {
  const up = kpi.change >= 0
  return (
    <div className="card stat">
      <div className="stat-label">{kpi.label}</div>
      <div className="stat-value">{kpi.value}</div>
      <div className={up ? 'stat-change up' : 'stat-change down'}>
        {up ? '▲' : '▼'} {Math.abs(kpi.change)}%
        <span className="stat-change-note">vs. prev. period</span>
      </div>
    </div>
  )
}
