/** Add a transaction form with inline validation and keyboard handling. */
import { useMemo, useRef, useState } from "react"
import { useBudgetStore } from "../store/budgetStore.jsx"
import { useT } from "../store/I18nContext.jsx"
import { toMinor } from "../lib/money.js"
import { todayLocal } from "../lib/dates.js"

const VALID_TYPES = ["expense", "income"]

function parseAmount(raw, currency) {
  const minor = toMinor(raw, currency)
  return Number.isSafeInteger(minor) ? minor : null
}

export default function TransactionForm() {
  const { data, actions } = useBudgetStore()
  const t = useT()
  const settings = data.settings
  const [type, setType] = useState("expense")
  const [amountRaw, setAmountRaw] = useState("")
  const [categoryId, setCategoryId] = useState(() => data.categories.find((c) => c.type === "expense")?.id || "")
  const [accountId, setAccountId] = useState(() => data.accounts.find((a) => !a.archived)?.id || "")
  const [date, setDate] = useState(todayLocal())
  const [note, setNote] = useState("")
  const [errors, setErrors] = useState({})
  const amountInput = useRef(null)
  const submittingRef = useRef(false)

  const categories = useMemo(() => data.categories.filter((c) => c.type === type), [data.categories, type])
  const accounts = data.accounts.filter((a) => !a.archived)

  const validate = () => {
    const next = {}
    if (!amountRaw.trim()) next.amount = t("validation.amountRequired")
    else {
      const minor = parseAmount(amountRaw, settings.currency)
      if (minor === null) next.amount = t("validation.amountInvalid")
      else if (minor <= 0) next.amount = t("validation.amountPositive")
    }
    if (!categoryId) next.category = t("validation.categoryRequired")
    if (!date) next.date = t("validation.dateInvalid")
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (submittingRef.current) return
    if (!validate()) return
    const minor = parseAmount(amountRaw, settings.currency)
    actions.addTransaction({ type, amount: minor, categoryId, accountId, note, date })
    setAmountRaw("")
    setNote("")
    setDate(todayLocal())
    setErrors({})
    submittingRef.current = true
    setTimeout(() => { submittingRef.current = false }, 300)
  }

  const handleKey = (e) => {
    if (e.key === "Escape") {
      setAmountRaw("")
      setNote("")
      setErrors({})
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} onKeyDown={handleKey}>
      <h2 className="section-title">{t("transaction.add")}</h2>
      <div className="type-toggle" role="group" aria-label={t("common.type")}>
        {VALID_TYPES.map((value) => (
          <button
            type="button"
            key={value}
            className={`type-btn ${type === value ? "type-btn--active " + value : ""}`}
            onClick={() => {
              setType(value)
              setCategoryId(data.categories.find((c) => c.type === value)?.id || "")
            }}
            aria-pressed={type === value}
          >
            {t(`transaction.${value}`)}
          </button>
        ))}
      </div>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="amount">{t("common.amount")}</label>
          <input
            id="amount"
            ref={amountInput}
            className={`form-input ${errors.amount ? "input--error" : ""}`}
            type="text"
            placeholder="0,00"
            value={amountRaw}
            onChange={(e) => setAmountRaw(e.target.value)}
            aria-describedby={errors.amount ? "amount-error" : undefined}
            aria-invalid={!!errors.amount}
          />
          {errors.amount && <span id="amount-error" className="error-message" role="alert">{errors.amount}</span>}
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="category">{t("common.category")}</label>
          <select id="category" className="form-input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-describedby={errors.category ? "category-error" : undefined} aria-invalid={!!errors.category}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {t(category.nameKey || category.name) || category.name}
              </option>
            ))}
          </select>
          {errors.category && <span id="category-error" className="error-message" role="alert">{errors.category}</span>}
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="account">{t("common.account")}</label>
          <select id="account" className="form-input" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>{t(account.nameKey || account.name) || account.name}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="date">{t("common.date")}</label>
          <input id="date" className="form-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="note">{t("common.note")}</label>
          <input id="note" className="form-input" type="text" placeholder={t("common.optional")} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={() => {
          setAmountRaw("")
          setNote("")
          setErrors({})
        }}>{t("common.reset")}</button>
        <button type="submit" className="btn btn-primary btn-full">{t("common.save")}</button>
      </div>
    </form>
  )
}
