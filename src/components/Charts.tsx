// Two tiny charts drawn with plain SVG so we don't need any chart library.
// You don't need to understand the math here — just know that LineChart draws
// the revenue-over-time graph and BarChart draws the horizontal bars.

const MONEY = (n: number) =>
  '$' + Math.round(n).toLocaleString('en-US')

export function LineChart({
  data,
}: {
  data: { date: string; revenue: number }[]
}) {
  const width = 640
  const height = 220
  const pad = 32
  const max = Math.max(...data.map((d) => d.revenue))
  const min = Math.min(...data.map((d) => d.revenue))
  const x = (i: number) =>
    pad + (i * (width - pad * 2)) / (data.length - 1)
  const y = (v: number) =>
    height - pad - ((v - min) / (max - min || 1)) * (height - pad * 2)

  const points = data.map((d, i) => `${x(i)},${y(d.revenue)}`).join(' ')
  const area = `${pad},${height - pad} ${points} ${width - pad},${height - pad}`

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="chart" role="img" aria-label="Revenue trend">
      <polygon points={area} fill="rgba(99,102,241,0.12)" />
      <polyline
        points={points}
        fill="none"
        stroke="#6366f1"
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {data.map((d, i) => (
        <g key={d.date}>
          <circle cx={x(i)} cy={y(d.revenue)} r={3} fill="#6366f1" />
          {i % 2 === 0 && (
            <text x={x(i)} y={height - 8} textAnchor="middle" className="chart-axis">
              {d.date}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}

export function BarChart({
  data,
  labelKey,
}: {
  data: { revenue: number; [k: string]: string | number }[]
  labelKey: string
}) {
  const max = Math.max(...data.map((d) => d.revenue))
  return (
    <div className="bars">
      {data.map((d) => (
        <div className="bar-row" key={String(d[labelKey])}>
          <div className="bar-label">{String(d[labelKey])}</div>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{ width: `${(d.revenue / max) * 100}%` }}
            />
          </div>
          <div className="bar-value">{MONEY(d.revenue)}</div>
        </div>
      ))}
    </div>
  )
}
