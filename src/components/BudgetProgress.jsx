/** Per-category and total budgets with inline limits and three explicit states. */
import { useEffect, useMemo, useRef, useState } from "react"
import { useBudgetStore } from "../store/budgetStore.jsx"
import { usePeriod } from "../store/periodStore.jsx"
import { usePeriodTransactions } from "../hooks/useScoped.js"
import { useT } from "../store/I18nContext.jsx"
import { byCategory, projectedMonthSpend } from "../lib/stats.js"
import { shiftMonthKey, daysInMonthKey, todayLocal } from "../lib/dates.js"
import { toMinor, fromMinor } from "../lib/money.js"
import { money } from "../lib/i18n.js"
import { ProgressBar } from "../ui/ProgressBar.jsx"
import { Icon } from "../ui/Icon.jsx"
import { Button } from "../ui/Button.jsx"

const STATE_ICON = { under: "check", warning: "circle", over: "arrowUp", "no-limit": "minus" }

function stateFor(spent, limit) {
  if (limit === null) return { state: "no-limit", label: "budget.noLimit" }
  const ratio = spent / limit
  if (ratio >= 1) return { state: "over", label: "budget.over" }
  if (ratio >= 0.8) return { state: "warning", label: "budget.warning" }
  return { state: "under", label: "budget.under" }
}

function LimitEditor({ value, currency, onSave, onCancel, label }) {
  const [raw, setRaw] = useState(value === null ? "" : String(fromMinor(value, currency)))
  const inputRef = useRef(null)
  useEffect(() => { inputRef.current?.focus() }, [])
  return (
    <span className="limit-editor">
      <input
        ref={inputRef}
        className="limit-editor__input"
        value={raw}
        aria-label={label}
        onChange={(event) => setRaw(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            const minor = raw.trim() === "" ? null : toMinor(raw, currency)
            onSave(Number.isSafeInteger(minor) && minor >= 0 ? minor : null)
          }
          if (event.key === "Escape") onCancel()
        }}
        onBlur={() => {
          const minor = raw.trim() === "" ? null : toMinor(raw, currency)
          onSave(Number.isSafeInteger(minor) && minor >= 0 ? minor : null)
        }}
      />
    </span>
  )
}

export default function BudgetProgress() {
  const { data, actions } = useBudgetStore()
  const { state: periodState } = usePeriod()
  const transactions = usePeriodTransactions()
  const t = useT()
  const currency = data.settings.currency
  const month = periodState.month
  const prevMonth = shiftMonthKey(month, -1) || month
  const totals = useMemo(() => byCategory(transactions, "expense"), [transactions])
  const [editing, setEditing] = useState(null)

  const bars = useMemo(() => data.categories
    .filter((category) => category.type === "expense")
    .map((category) => {
      const spent = totals[category.id] || 0
      const limit = data.budgets.byMonth[month]?.[category.id] ?? data.budgets.defaults[category.id] ?? null
      return { category, spent, limit }
    }), [data.categories, data.budgets, month, totals])

  const totalSpent = Object.values(totals).reduce((sum, value) => sum + value, 0)
  const totalLimit = data.budgets.total.byMonth[month] ?? data.budgets.total.default
  const projected = projectedMonthSpend(totalSpent, Math.max(1, Number(todayLocal().slice(8, 10))), daysInMonthKey(month) || 30)

  return (
    <section className="panel">
      <div className="panel__head">
        <h2 className="panel__title">{t("budget.title")}</h2>
        <Button variant="ghost" size="sm" onClick={() => actions.copyBudgets(prevMonth, month)}>
          <Icon name="copy" size={14} /> {t("budget.copyLastMonth")}
        </Button>
      </div>
      <div className="budget-total">
        <div>
          <span className="budget-total__label">{t("budget.total")}</span>
          <span className="budget-total__value">{money(totalSpent, currency)}</span>
          {editing === "total" ? (
            <LimitEditor
              value={totalLimit ?? null}
              currency={currency}
              label={t("budget.total")}
              onSave={(value) => { actions.setTotalBudget(value, null); setEditing(null) }}
              onCancel={() => setEditing(null)}
            />
          ) : (
            <button type="button" className="budget-total__limit" onClick={() => setEditing("total")}>
              / {totalLimit === null || totalLimit === undefined ? t("budget.noLimit") : money(totalLimit, currency)} <Icon name="pencil" size={12} />
            </button>
          )}
        </div>
        <span className="budget-total__projected">{t("budget.projected", { amount: money(projected, currency) })}</span>
      </div>
      <ul className="budget-list">
        {bars.map(({ category, spent, limit }) => {
          const { state: barState, label } = stateFor(spent, limit)
          const isEditing = editing === category.id
          return (
            <li key={category.id} className={`budget-row budget-row--${barState}`}>
              <span className="budget-row__dot" style={{ background: category.color }} aria-hidden="true" />
              <span className="budget-row__name">{t(category.nameKey || category.name) || category.name}</span>
              <div className="budget-row__bar">
                <ProgressBar
                  value={spent}
                  max={limit ?? Math.max(spent, 1)}
                  state={barState}
                  label={`${t(category.nameKey || category.name) || category.name}: ${t("a11y.progress")}`}
                />
              </div>
              <span className="budget-row__numbers">
                <span className="numeric">{money(spent, currency)}</span>
                {isEditing ? (
                  <LimitEditor
                    value={limit}
                    currency={currency}
                    label={t("budget.editLimit")}
                    onSave={(value) => { actions.setBudget(category.id, value, null); setEditing(null) }}
                    onCancel={() => setEditing(null)}
                  />
                ) : (
                  <button type="button" className="budget-row__limit" onClick={() => setEditing(category.id)}>
                    {limit === null ? t("budget.noLimit") : money(limit, currency)} <Icon name="pencil" size={11} />
                  </button>
                )}
              </span>
              <span className={`budget-row__state budget-row__state--${barState}`}>
                <Icon name={STATE_ICON[barState]} size={13} />
                {barState === "over"
                  ? t(label, { amount: money(spent - limit, currency) })
                  : t(label)}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
