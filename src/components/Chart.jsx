/** Donut chart of expenses by category with an accessible table toggle. */
import { useMemo, useState } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"
import { useBudgetStore } from "../store/budgetStore.jsx"
import { usePeriodTransactions } from "../hooks/useScoped.js"
import { useT } from "../store/I18nContext.jsx"
import { byCategory } from "../lib/stats.js"
import { money } from "../lib/i18n.js"
import { SegmentedControl } from "../ui/SegmentedControl.jsx"
import { EmptyState } from "../ui/EmptyState.jsx"
import { DonutPercentLabel } from "./DonutPercentLabel.jsx"

export default function Chart() {
  const { data } = useBudgetStore()
  const transactions = usePeriodTransactions()
  const t = useT()
  const [view, setView] = useState("chart")
  const totals = useMemo(() => byCategory(transactions, "expense"), [transactions])

  const entries = useMemo(() => Object.entries(totals)
    .filter(([, amount]) => amount > 0)
    .map(([categoryId, amount]) => {
      const category = data.categories.find((c) => c.id === categoryId) || {}
      return {
        key: categoryId,
        name: t(category.nameKey || category.name) || categoryId,
        value: amount,
        color: category.color || "#767A99",
      }
    })
    .sort((a, b) => b.value - a.value), [totals, data.categories, t])

  const total = entries.reduce((sum, entry) => sum + entry.value, 0)
  const currency = data.settings.currency

  if (!entries.length) {
    return <EmptyState title={t("empty.chart")} hint={t("empty.chartHint")} />
  }

  const views = [
    { value: "chart", label: t("common.chartView") },
    { value: "table", label: t("common.tableView") },
  ]

  return (
    <section className="panel">
      <div className="panel__head">
        <h2 className="panel__title">{t("reports.breakdown")}</h2>
        <SegmentedControl options={views} value={view} onChange={setView} label={t("common.filter")} />
      </div>
      {view === "chart" ? (
        <div className="donut">
          <div className="donut__chart">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={entries} cx="50%" cy="50%" innerRadius="58%" outerRadius="82%"
                  paddingAngle={1.5} dataKey="value" stroke="var(--surface)" strokeWidth={2}
                  label={DonutPercentLabel} labelLine={false} isAnimationActive={false}
                >
                  {entries.map((entry) => <Cell key={entry.key} fill={entry.color} stroke="var(--surface)" strokeWidth={2} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="donut__center">
              <span className="donut__total">{money(total, currency)}</span>
              <span className="donut__caption">{t("summary.expense")}</span>
            </div>
          </div>
          <ul className="donut__legend">
            {entries.map((entry) => (
              <li key={entry.key} className="donut__legend-item">
                <span className="donut__dot" style={{ background: entry.color }} aria-hidden="true" />
                <span className="donut__name">{entry.name}</span>
                <span className="donut__value">{money(entry.value, currency)}</span>
                <span className="donut__pct">{total ? Math.round((entry.value / total) * 100) : 0} %</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <table className="data-table">
          <caption className="sr-only">{t("a11y.tableAlternative")}</caption>
          <thead><tr><th>{t("common.category")}</th><th className="numeric">{t("common.amount")}</th><th className="numeric">%</th></tr></thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.key}>
                <td>{entry.name}</td>
                <td className="numeric">{money(entry.value, currency)}</td>
                <td className="numeric">{total ? Math.round((entry.value / total) * 100) : 0} %</td>
              </tr>
            ))}
            <tr className="data-table__total"><td>{t("common.all")}</td><td className="numeric">{money(total, currency)}</td><td className="numeric">100 %</td></tr>
          </tbody>
        </table>
      )}
    </section>
  )
}
