/** One transaction row with selection and row actions. */
import { useBudgetStore } from "../store/budgetStore.jsx"
import { useT } from "../store/I18nContext.jsx"
import { money, date } from "../lib/i18n.js"
import { IconButton } from "../ui/IconButton.jsx"

/** @param {{transaction: object, selected: boolean, onToggle: () => void, onEdit: () => void, onDuplicate: () => void, onDelete: () => void}} props */
export default function TransactionRow({ transaction, selected, onToggle, onEdit, onDuplicate, onDelete }) {
  const { data } = useBudgetStore()
  const t = useT()
  const category = data.categories.find((c) => c.id === transaction.categoryId) || {}
  const account = data.accounts.find((a) => a.id === transaction.accountId)
  const isExpense = transaction.type === "expense"
  const sign = isExpense ? "−" : transaction.type === "income" ? "+" : ""
  const amount = isExpense ? -transaction.amount : transaction.amount

  return (
    <li className={`tx-row ${selected ? "is-selected" : ""}`}>
      <label className="tx-row__check">
        <input type="checkbox" checked={selected} onChange={onToggle}
          aria-label={`${t("common.select")} ${transaction.note || category.name}`} />
      </label>
      <span className="tx-row__icon" style={{ background: `${category.color || "#767A99"}1f`, color: category.color }}>
        <IconButton name={category.icon || "package"} label={t(category.nameKey || category.name) || category.name} size={16} />
      </span>
      <span className="tx-row__info">
        <span className="tx-row__note">{transaction.note || t(category.nameKey || category.name) || category.name}</span>
        <span className="tx-row__meta">
          {t(category.nameKey || category.name) || category.name}
          {account ? ` · ${t(account.nameKey || account.name) || account.name}` : ""}
          {transaction.recurringId ? ` · ${t("transaction.recurringBadge")}` : ""}
        </span>
      </span>
      <span className={`tx-row__amount numeric ${isExpense ? "tx-row__amount--expense" : "tx-row__amount--income"}`}>
        {sign}{money(amount, data.settings.currency)}
      </span>
      <span className="tx-row__date">{date(transaction.date)}</span>
      <span className="tx-row__actions">
        <IconButton name="pencil" label={t("a11y.editTransaction")} size={14} onClick={onEdit} />
        <IconButton name="copy" label={t("common.duplicate")} size={14} onClick={onDuplicate} />
        <IconButton name="trash" label={t("a11y.deleteTransaction")} size={14} onClick={onDelete} />
      </span>
    </li>
  )
}
