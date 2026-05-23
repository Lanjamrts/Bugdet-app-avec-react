import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts"

function fmt(n) {
  return n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip__label">{d.name}</span>
      <span className="chart-tooltip__value" style={{ color: d.payload.color }}>
        {fmt(d.value)}
      </span>
    </div>
  )
}

function CustomLegend({ payload }) {
  return (
    <ul className="chart-legend">
      {payload.map((entry) => (
        <li key={entry.value} className="chart-legend__item">
          <span
            className="chart-legend__dot"
            style={{ background: entry.payload.color }}
          />
          <span className="chart-legend__name">{entry.value}</span>
          <span className="chart-legend__val">{fmt(entry.payload.value)}</span>
        </li>
      ))}
    </ul>
  )
}

function Chart({ chartData }) {
  if (!chartData || chartData.length === 0) {
    return (
      <div className="chart-card">
        <h2 className="section-title">🥧 Répartition des dépenses</h2>
        <div className="empty-state">Aucune dépense ce mois-ci</div>
      </div>
    )
  }

  return (
    <div className="chart-card">
      <h2 className="section-title">🥧 Répartition des dépenses</h2>
      <div className="chart-inner">
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius="52%"
              outerRadius="78%"
              paddingAngle={3}
              dataKey="value"
            >
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              content={<CustomLegend />}
              layout="vertical"
              align="right"
              verticalAlign="middle"
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default Chart
