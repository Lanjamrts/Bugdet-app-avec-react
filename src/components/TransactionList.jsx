/** Transaction list: sorted, grouped by day, searchable, deletable with undo. */
import { useMemo, useState } from "react"
import { useBudgetStore } from "../store/budgetStore.jsx"
import { useT } from "../store/I18nContext.jsx"
import { useToast } from "../ui/Toast.jsx"
import { isToday, isYesterday, formatDate } from "../lib/dates.js"
import { money as moneyFn } from "../lib/i18n.js"
import { IconButton } from "../ui/IconButton.jsx"

export default function TransactionList() {
  const { data, actions } = useBudgetStore()
  const t = useT()
  const settings = data.settings
  const { notify } = useToast()
  const [search, setSearch] = useState("")

  const transactions = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return data.transactions
    return data.transactions.filter((tx) => {
      const category = data.categories.find((c) => c.id === tx.categoryId)
      const categoryName = (t(category.nameKey || category.name) || category.name || "").toLowerCase()
      return (
        tx.note.toLowerCase().includes(term) ||
        categoryName.includes(term) ||
        moneyFn(tx.amount, settings.currency).toLowerCase().includes(term) ||
        tx.date.includes(term)
      )
    })
  }, [data.transactions, search, data.categories, settings.currency, t])

  const groups = useMemo(() => {
    const result = []
    let current = null
    let running = 0
    let dayTxs = []
    for (const tx of transactions) {
      if (current !== tx.date) {
        if (current !== null) result.push({ date: current, transactions: dayTxs, subtotal: running })
        current = tx.date
        dayTxs = []
        running = 0
      }
      dayTxs.push(tx)
      running += tx.type === "expense" ? -tx.amount : tx.type === "income" ? tx.amount : 0
    }
    if (current !== null) result.push({ date: current, transactions: dayTxs, subtotal: running })
    return result
  }, [transactions])

  const handleDelete = (id) => {
    const index = data.transactions.findIndex((t) => t.id === id)
    actions.deleteTransaction(id)
    notify(t("transaction.deleted"), {
      actionLabel: t("common.undo"),
      onAction: () => {
        if (index >= 0) actions.restoreLastDeleted()
      },
    })
  }

  return (
    <div className="list-card">
      <div className="list-header">
        <h2 className="section-title" style={{ margin: 0 }}>
          {t("nav.transactions")}
        </h2>
        <div className="search-wrap">
          <input
            className="form-input search-input"
            type="search"
            placeholder={t("transaction.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={t("common.search")}
          />
          {search && (
            <button type="button" className="btn btn-ghost" onClick={() => setSearch("")} aria-label={t("common.reset")}>
              {t("common.reset")}
            </button>
          )}
        </div>
      </div>
      <div className="tx-list">
        {transactions.length === 0 ? (
          <p className="empty-state">
            {t("transaction.noTransactions")}{" "}
            {t("transaction.noTransactionsHint")}
          </p>
        ) : (
          groups.map(({ date: day, transactions: dayTxs, subtotal }) => (
            <div key={day} className="day-group">
              <div className="day-header">
                <span className="day-label">{isToday(day) ? t("common.today") : isYesterday(day) ? t("common.yesterday") : formatDate(day)}</span>
                <span className="day-subtotal">{moneyFn(subtotal, settings.currency)}</span>
              </div>
              <ul className="tx-list-inner" role="list">
                {dayTxs.map((tx) => {
                  const category = data.categories.find((c) => c.id === tx.categoryId) || {}
                  const isExpense = tx.type === "expense"
                  const amount = isExpense ? -tx.amount : tx.amount
                  return (
                    <li key={tx.id} className="tx-row">
                      <span className="tx-icon" style={{ background: `${category.color}22`, color: category.color }}>
                        <IconButton name={category.icon} label={t(category.nameKey || category.name) || category.name} size={16} />
                      </span>
                      <div className="tx-info">
                        <span className="tx-note">{tx.note || t(category.nameKey || category.name) || category.name}</span>
                        <span className="tx-meta">{t(category.nameKey || category.name) || category.name} · {formatDate(tx.date)}</span>
                      </div>
                      <span className={`tx-amount ${isExpense ? "tx-expense" : "tx-income"}`}>{isExpense ? "−" : "+"}{moneyFn(amount, settings.currency)}</span>
                      <IconButton name="trash" label={t("a11y.deleteTransaction")} size={16} variant="ghost" onClick={() => handleDelete(tx.id)} />
                    </li>
                  )
                })}
              </ul>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
