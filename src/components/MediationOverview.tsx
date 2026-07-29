import {
  kpis,
  revenueTrend,
  revenueByNetwork,
  revenueByFormat,
  topApps,
} from '../data/mediation'
import StatCard from './StatCard'
import { LineChart, BarChart } from './Charts'

// The "Mediation Overview" page — the equivalent of the console's overview tab.
export default function MediationOverview() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Mediation Overview</h1>
          <p className="muted">Last 14 days · all apps · sample data</p>
        </div>
        <span className="pill">Demo</span>
      </header>

      {/* Row of KPI cards */}
      <section className="kpi-grid">
        {kpis.map((k) => (
          <StatCard key={k.label} kpi={k} />
        ))}
      </section>

      {/* Revenue trend line chart */}
      <section className="card">
        <h2>Ad Revenue trend</h2>
        <LineChart data={revenueTrend} />
      </section>

      {/* Two side-by-side breakdowns */}
      <section className="two-col">
        <div className="card">
          <h2>Revenue by network</h2>
          <BarChart data={revenueByNetwork} labelKey="network" />
        </div>
        <div className="card">
          <h2>Revenue by ad format</h2>
          <BarChart data={revenueByFormat} labelKey="format" />
        </div>
      </section>

      {/* Top apps table */}
      <section className="card">
        <h2>Top apps</h2>
        <table>
          <thead>
            <tr>
              <th>App</th>
              <th>Platform</th>
              <th className="num">Revenue</th>
              <th className="num">eCPM</th>
              <th className="num">Impressions</th>
            </tr>
          </thead>
          <tbody>
            {topApps.map((a) => (
              <tr key={a.app}>
                <td>{a.app}</td>
                <td>
                  <span className={`tag ${a.platform === 'iOS' ? 'ios' : 'android'}`}>
                    {a.platform}
                  </span>
                </td>
                <td className="num">${a.revenue.toLocaleString('en-US')}</td>
                <td className="num">${a.ecpm.toFixed(2)}</td>
                <td className="num">{a.impressions.toLocaleString('en-US')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
