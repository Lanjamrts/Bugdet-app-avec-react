/** Reports: 12-month history, category breakdown, daily heat strip and highlights. */
import { useMemo, useState } from "react"
import {
  ComposedChart, Bar, Line, PieChart, Pie, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, ReferenceLine, LabelList,
} from "recharts"
import { useBudgetStore } from "../store/budgetStore.jsx"
import { usePeriod } from "../store/periodStore.jsx"
import { useT } from "../store/I18nContext.jsx"
import { money, number, monthLabel, date, compactCurrency } from "../lib/i18n.js"
import {
  history, categoryBreakdownForPeriod, dailyHeatmap, topExpenses, averageDailySpend,
  biggestCategoryChange,
} from "../lib/stats.js"
import { formatShortMonthLabel, shiftMonthKey, daysBetween, parseISODate, toISODate } from "../lib/dates.js"
import { usePeriodTransactions } from "../hooks/useScoped.js"
import { fromMinor } from "../lib/money.js"
import { SegmentedControl } from "../ui/SegmentedControl.jsx"
import { EmptyState } from "../ui/EmptyState.jsx"
import { SpendCalendar } from "../components/SpendCalendar.jsx"
import { DonutPercentLabel } from "../components/DonutPercentLabel.jsx"

function ChartTableToggle({ view, setView, t }) {
  return <SegmentedControl
    options={[{ value: "chart", label: t("common.chartView") }, { value: "table", label: t("common.tableView") }]}
    value={view} onChange={setView} label={t("common.filter")} />
}

function previousPeriod(period) {
  if (!period) return null
  if (period.kind === "month") return { kind: "month", key: shiftMonthKey(period.key, -1) }
  if (period.kind === "months") {
    return { kind: "months", keys: period.keys.map((key) => shiftMonthKey(key, -period.keys.length)).filter(Boolean) }
  }
  if (period.kind === "year") return { kind: "year", year: period.year - 1 }
  if (period.kind === "range") {
    const span = daysBetween(period.start, period.end)
    const startDate = parseISODate(period.start)
    if (!startDate) return null
    startDate.setDate(startDate.getDate() - 1)
    const end = toISODate(startDate)
    const previousStart = parseISODate(end)
    if (!previousStart) return null
    previousStart.setDate(previousStart.getDate() - span)
    const start = toISODate(previousStart)
    return start && end ? { kind: "range", start, end } : null
  }
  return null
}

function HistoryTooltip({ active, payload, label, currency, t }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <div className="chart-tooltip">
      <strong className="chart-tooltip__label">{label}</strong>
      <div className="chart-tooltip__row"><span>{t("summary.income")}</span><span className="numeric">{money(row.income, currency)}</span></div>
      <div className="chart-tooltip__row"><span>{t("summary.expense")}</span><span className="numeric">{money(row.expense, currency)}</span></div>
      <div className="chart-tooltip__row"><span>{t("reports.netSavings")}</span><span className="numeric">{money(row.net, currency)}</span></div>
    </div>
  )
}

function EndNetLabel({ x, y, value, index, lastIndex, currency }) {
  if (index !== lastIndex || !Number.isFinite(value)) return null
  return (
    <text x={x + 6} y={y + 4} className="chart-end-label" textAnchor="start">
      {compactCurrency(value, currency)}
    </text>
  )
}

export default function Reports() {
  const { data } = useBudgetStore()
  const { state, period } = usePeriod()
  const scoped = usePeriodTransactions()
  const t = useT()
  const currency = data.settings.currency
  const [historyView, setHistoryView] = useState("chart")
  const [breakdownView, setBreakdownView] = useState("table")

  const monthly = useMemo(() => history(data.transactions, { months: 12, endKey: state.month }), [data.transactions, state.month])
  const breakdown = useMemo(
    () => categoryBreakdownForPeriod(data.transactions, period, previousPeriod(period), data.categories),
    [data.transactions, period, data.categories]
  )
  const heat = useMemo(() => dailyHeatmap(data.transactions, state.month), [data.transactions, state.month])
  const top = useMemo(() => topExpenses(scoped, 5), [scoped])
  const average = useMemo(() => averageDailySpend(data.transactions, period), [data.transactions, period])
  const biggest = biggestCategoryChange(breakdown)
  const hasData = data.transactions.length > 0

  if (!hasData) return <EmptyState title={t("reports.empty")} hint={t("empty.reports")} />

  const catName = (id) => {
    const category = data.categories.find((c) => c.id === id)
    return category ? (t(category.nameKey || category.name) || category.name) : id
  }
  const axisLabel = (key) => formatShortMonthLabel(key, data.settings.locale === "en" ? "en-US" : "fr-FR")

  const historyRows = monthly.map((row) => ({
    ...row,
    label: axisLabel(row.key),
    incomeMajor: fromMinor(row.income, currency),
    expenseMajor: fromMinor(row.expense, currency),
    netMajor: fromMinor(row.net, currency),
  }))

  return (
    <div className="reports page-stack">
      <h1 className="page-title">{t("reports.title")}</h1>
      <section className="panel">
        <div className="panel__head">
          <h2 className="panel__title">{t("reports.incomeVsExpense")} · {t("reports.netSavings")}</h2>
          <ChartTableToggle view={historyView} setView={setHistoryView} t={t} />
        </div>
        {historyView === "chart" ? (
          <div className="report-chart">
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={historyRows} margin={{ top: 16, right: 56, bottom: 0, left: 0 }} barGap={2}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={10} interval="preserveStartEnd" />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={10}
                  width={52}
                  domain={[(dataMin) => Math.min(0, dataMin), (dataMax) => Math.max(0, dataMax)]}
                  tickFormatter={(value) => compactCurrency(value, currency)}
                />
                <ReferenceLine y={0} stroke="var(--border-strong)" />
                <Tooltip content={<HistoryTooltip currency={currency} t={t} />} cursor={{ fill: "var(--surface-2)" }} />
                <Bar dataKey="incomeMajor" name={t("summary.income")} fill="var(--income)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="expenseMajor" name={t("summary.expense")} fill="var(--expense)" radius={[3, 3, 0, 0]} />
                <Line type="monotone" dataKey="netMajor" name={t("reports.netSavings")} stroke="var(--accent)" strokeWidth={2} dot={false}>
                  <LabelList
                    dataKey="netMajor"
                    content={(props) => (
                      <EndNetLabel {...props} lastIndex={historyRows.length - 1} currency={currency} />
                    )}
                  />
                </Line>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <table className="data-table">
            <caption className="sr-only">{t("a11y.tableAlternative")}</caption>
            <thead><tr><th>{t("common.date")}</th><th className="numeric">{t("summary.income")}</th><th className="numeric">{t("summary.expense")}</th><th className="numeric">{t("reports.netSavings")}</th></tr></thead>
            <tbody>{monthly.map((row) => (
              <tr key={row.key}>
                <td>{monthLabel(row.key)}</td>
                <td className="numeric">{money(row.income, currency)}</td>
                <td className="numeric">{money(row.expense, currency)}</td>
                <td className="numeric">{money(row.net, currency)}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </section>

      <section className="panel">
        <div className="panel__head">
          <h2 className="panel__title">{t("reports.breakdown")}</h2>
          <ChartTableToggle view={breakdownView} setView={setBreakdownView} t={t} />
        </div>
        {breakdown.length === 0 ? <p className="panel__hint">{t("reports.empty")}</p> : (
          <table className="data-table">
            <caption className="sr-only">{t("a11y.tableAlternative")}</caption>
            <thead><tr><th>{t("common.category")}</th><th className="numeric">{t("common.amount")}</th><th className="numeric">%</th><th className="numeric">{t("summary.vsPrevious")}</th></tr></thead>
            <tbody>{breakdown.map((row) => (
              <tr key={row.categoryId}>
                <td><span className="legend-dot" style={{ background: data.categories.find((c) => c.id === row.categoryId)?.color }} aria-hidden="true" />{catName(row.categoryId)}</td>
                <td className="numeric">{money(row.amount, currency)}</td>
                <td className="numeric">{number(row.percent)} %</td>
                <td className={`numeric ${row.delta > 0 ? "text-expense" : row.delta < 0 ? "text-income" : ""}`}>
                  {row.delta > 0 ? "+" : ""}{number(row.deltaPercent)} %
                </td>
              </tr>
            ))}</tbody>
          </table>
        )}
        {breakdownView === "chart" && breakdown.length > 0 && (
          <div className="breakdown-visual">
            <div className="breakdown-visual__donut">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={breakdown} dataKey="amount" nameKey="categoryId" cx="50%" cy="50%"
                    innerRadius="55%" outerRadius="80%" paddingAngle={1.5}
                    stroke="var(--surface)" strokeWidth={2} label={DonutPercentLabel} labelLine={false} isAnimationActive={false}
                  >
                    {breakdown.map((row) => (
                      <Cell
                        key={row.categoryId}
                        fill={data.categories.find((c) => c.id === row.categoryId)?.color || "#767A99"}
                        stroke="var(--surface)" strokeWidth={2}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="breakdown-bars" aria-hidden="true">
              {breakdown.slice(0, 8).map((row) => (
                <div key={row.categoryId} className="breakdown-bar">
                  <span>{catName(row.categoryId)}</span>
                  <span className="breakdown-bar__track"><span style={{ width: `${row.percent}%`, background: data.categories.find((c) => c.id === row.categoryId)?.color }} /></span>
                  <span className="numeric">{number(row.percent)} %</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="panel report-heatmap">
        <h2 className="panel__title">{t("reports.dailySpend")} · {monthLabel(state.month)}</h2>
        <SpendCalendar
          month={state.month}
          days={heat}
          currency={currency}
          firstDayOfWeek={data.settings.firstDayOfWeek}
        />
        <div className="table-scroll">
          <table className="data-table data-table--compact">
            <caption className="sr-only">{t("reports.dailySpend")} — {monthLabel(state.month)}</caption>
            <thead><tr><th>{t("common.date")}</th><th className="numeric">{t("common.amount")}</th></tr></thead>
            <tbody>{heat.map((day) => (
              <tr key={day.date}><td>{date(day.date)}</td><td className="numeric">{money(day.amount, currency)}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>

      <section className="report-highlights">
        <div className="panel"><h2 className="panel__title">{t("reports.top5")}</h2>
          <ol className="report-list">{top.map((tx) => (
            <li key={tx.id}><span>{tx.note || catName(tx.categoryId)}</span><span className="numeric">{money(tx.amount, currency)}</span></li>
          ))}</ol>
        </div>
        <div className="panel"><h2 className="panel__title">{t("summary.averageDaily")}</h2>
          <p className="report-big">{money(average, currency)}</p>
        </div>
        <div className="panel"><h2 className="panel__title">{t("reports.biggestChange")}</h2>
          {biggest ? <p className="report-big">{catName(biggest.categoryId)}<br /><span className={biggest.delta > 0 ? "text-expense" : "text-income"}>{biggest.delta > 0 ? "+" : ""}{number(biggest.deltaPercent)} %</span></p> : <p className="panel__hint">{t("reports.empty")}</p>}
        </div>
      </section>
    </div>
  )
}
