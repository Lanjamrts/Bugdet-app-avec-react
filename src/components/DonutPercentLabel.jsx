/** Direct percentage label inside donut slices larger than 8%. */

const THRESHOLD = 0.08

/**
 * @param {object} props Recharts Pie label props.
 * @returns {import("react").ReactElement|null}
 */
export function DonutPercentLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }) {
  if (!Number.isFinite(percent) || percent <= THRESHOLD) return null
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const radians = (-midAngle * Math.PI) / 180
  const x = cx + radius * Math.cos(radians)
  const y = cy + radius * Math.sin(radians)
  const text = `${Math.round(percent * 100)} %`
  const width = Math.max(22, text.length * 5.8 + 8)
  return (
    <g className="donut__slice-label" pointerEvents="none" aria-hidden="true">
      <rect className="donut__slice-label-bg" x={x - width / 2} y={y - 8} width={width} height={16} rx={3} />
      <text className="donut__slice-label-text" x={x} y={y} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  )
}

export default DonutPercentLabel
