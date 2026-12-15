/** Per-category budget limits with inline editing and three states. */
import { useMemo, useState } from "react"
import { useBudgetStore } from "../store/budgetStore.jsx"
import { useT } from "../store/I18nContext.jsx"
import { byCategory } from "../lib/stats.js"
import { shiftMonthKey } from "../lib/dates.js"
import { toMinor, fromMinor } from "../lib/money.js"
import { money as moneyFn } from "../lib/i18n.js"
import { Icon } from "../ui/Icon.jsx"

export default function BudgetProgress() {
  const { data, actions } = useBudgetStore()
  const t = useT()
  const settings = data.settings
  const now = new Date()
  const month = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0")
  const prevMonth = shiftMonthKey(month, -1) || month
  const expenseByCat = byCategory(data.transactions, "expense")

  const bars = useMemo(() => {
    return data.categories
      .filter((category) => category.type === "expense")
      .map((category) => {
        const spent = expenseByCat[category.id] || 0
        const limit =
          data.budgets.byMonth[month]?.[category.id] ?? data.budgets.defaults[category.id] ?? null
        return { category, spent, limit }
      })
  }, [data.categories, expenseByCat, data.budgets, month])

  const [editingId, setEditingId] = useState(null)
  const [inputValue, setInputValue] = useState("")

  const startEdit = (category) => {
    setEditingId(category.id)
    setInputValue(category.limit === null ? "" : String(fromMinor(category.limit, settings.currency)))
  }

  const saveEdit = (category) => {
    const raw = inputValue.replace(/[^0-9.,]/g, "")
    const minor = raw === "" ? null : toMinor(raw, settings.currency)
    if (minor === null || minor < 0) {
      setInputValue(category.limit === null ? "" : String(fromMinor(category.limit, settings.currency)))
      setEditingId(null)
      return
    }
    actions.setBudget(category.id, minor, null)
    setEditingId(null)
  }

  const cancelEdit = (category) => {
    setInputValue(category.limit === null ? "" : String(fromMinor(category.limit, settings.currency)))
    setEditingId(null)
  }

  const stateFor = (spent, limit) => {
    if (limit === null) return { state: "no-limit" }
    const pct = spent / limit
    if (pct >= 1) return { state: "over", pct }
    if (pct >= 0.8) return { state: "warning", pct }
    return { state: "under", pct }
  }

  if (bars.length === 0) {
    return (
      <div className="budget-card empty-state">
        <h2 className="section-title">{t("budget.title")}</h2>
        <p>{t("empty.budget")}</p>
      </div>
    )
  }

  return (
    <div className="budget-card">
      <div className="budget-card__header">
        <h2 className="section-title" style={{ margin: 0 }}>
          {t("budget.title")}
        </h2>
        <span className="budget-card__hint">{t("budget.defaultHint")}</span>
      </div>
      <div className="budget-list">
        {bars.map(({ category, spent, limit }) => {
          const { state: barState } = stateFor(spent, limit)
          const isEditing = editingId === category.id
          return (
            <div key={category.id} className={`budget-bar budget-bar--${barState}`}>
              <div className="budget-bar__header">
                <div className="budget-bar__cat">
                  <span className="budget-bar__icon" style={{ background: `${category.color}22`, color: category.color }}>
                    <Icon name={category.icon} size={20} />
                  </span>
                  <span className="budget-bar__name">{t(category.nameKey || category.name) || category.name}</span>
                </div>
                <div className="budget-bar__amounts">
                  <span className="budget-bar__spent">{moneyFn(spent, settings.currency)}</span>
                  <span className="budget-bar__sep">/</span>
                  {isEditing ? (
                    <input
                      className="budget-bar__input"
                      type="text"
                      value={inputValue}
                      autoFocus
                      onChange={(e) => setInputValue(e.target.value)}
                      onBlur={() => saveEdit(category)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") e.target.blur()
                        if (e.key === "Escape") cancelEdit(category)
                      }}
                    />
                  ) : (
                    <button
                      type="button"
                      className="budget-bar__limit"
                      title={t("budget.editLimit")}
                      onClick={() => startEdit(category)}
                    >
                      {limit === null ? t("budget.noLimit") : moneyFn(limit, settings.currency)}{" "}
                      <Icon name="pencil" size={14} />
                    </button>
                  )}
                  <span className={`budget-bar__state ${barState}`}>{t(`budget.${barState}`)}</span>
                </div>
              </div>
              <div className="budget-track">
                <div
                  className="budget-fill"
                  style={{
                    width: limit === null ? 0 : Math.min(Math.round((spent / limit) * 100), 100),
                    role: "progressbar",
                    "aria-valuemin": 0,
                    "aria-valuemax": limit || 100,
                    "aria-valuenow": spent,
                  }}
                />
              </div>
              {barState === "over" && (
                <p className="budget-bar__warning">
                  {t("budget.over", { amount: moneyFn(spent - limit, settings.currency) })}
                </p>
              )}
            </div>
          )
        })}
      </div>
      <div className="budget-card__header" style={{ marginTop: 1.25, borderTop: "1px solid var(--border)" }}>
        <button type="button" className="btn btn-ghost" onClick={() => actions.copyBudgets(prevMonth, month)}>
          {t("budget.copyLastMonth")}
        </button>
      </div>
    </div>
  )
}
