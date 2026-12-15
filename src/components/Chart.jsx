/** Donut chart of expenses by category with a table alternative. */
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"
import { useBudgetStore } from "../store/budgetStore.jsx"
import { useT } from "../store/I18nContext.jsx"
import { byCategory } from "../lib/stats.js"
import { money as moneyFn } from "../lib/i18n.js"

function Chart() {
  const { data } = useBudgetStore()
  const t = useT()
  const settings = data.settings
  const expenseByCat = byCategory(data.transactions, "expense")

  const entries = Object.entries(expenseByCat)
    .filter(([, amount]) => amount > 0)
    .map(([categoryId, amount]) => {
      const category = data.categories.find((c) => c.id === categoryId) || {}
      return { name: t(category.nameKey || category.name) || categoryId, value: amount, color: category.color }
    })
    .sort((a, b) => b.value - a.value)

  const total = entries.reduce((sum, { value }) => sum + value, 0)

  if (!entries.length) {
    return (
      <div className="chart-card empty-chart">
        <h2 className="section-title">{t("reports.breakdown")}</h2>
        <p className="empty-state">{t("empty.chart")}</p>
      </div>
    )
  }

  return (
    <div className="chart-card">
      <div className="chart-wrapper">
        <h2 className="section-title">{t("reports.breakdown")}</h2>
        <div className="chart-inner">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={entries}
                cx="50%"
                cy="50%"
                innerRadius="52%"
                outerRadius="78%"
                paddingAngle={3}
                dataKey="value"
              >
                {entries.map((entry, i) => (
                  <Cell key={i} fill={entry.color} stroke="none" />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <table className="chart-table" aria-label={t("a11y.tableAlternative")}>
          <caption className="sr-only">{t("a11y.tableAlternative")}</caption>
          <thead>
            <tr>
              <th>{t("common.category")}</th>
              <th className="numeric">{t("common.amount")}</th>
              <th className="numeric">%</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.name}>
                <td>{entry.name}</td>
                <td className="numeric">{moneyFn(entry.value, settings.currency)}</td>
                <td className="numeric">{total ? Math.round((entry.value / total) * 100) : 0}</td>
              </tr>
            ))}
            <tr className="chart-table__total">
              <td>{t("common.all")}</td>
              <td className="numeric">{moneyFn(total, settings.currency)}</td>
              <td className="numeric">100</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Chart
