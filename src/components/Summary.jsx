/** Key figures for the selected period. */
import { useBudgetStore } from "../store/budgetStore.jsx"
import { useT } from "../store/I18nContext.jsx"
import { summarize } from "../lib/stats.js"
import { money as moneyFn } from "../lib/i18n.js"

function StatCard({ label, amount, type }) {
  return (
    <div className={`stat-card stat-card--${type}`}>
      <span className="stat-label">{label}</span>
      <span className="stat-amount">{amount}</span>
    </div>
  )
}

export default function Summary() {
  const { data } = useBudgetStore()
  const transactions = data.transactions
  const t = useT()
  const settings = data.settings

  const totals = summarize(transactions)

  return (
    <div className="summary">
      <StatCard label={t("summary.balance")} amount={moneyFn(totals.balance, settings.currency)} type="balance" />
      <StatCard label={t("summary.income")} amount={moneyFn(totals.income, settings.currency)} type="income" />
      <StatCard label={t("summary.expense")} amount={moneyFn(totals.expense, settings.currency)} type="expense" />
    </div>
  )
}
