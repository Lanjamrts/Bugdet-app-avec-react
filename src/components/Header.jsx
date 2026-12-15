/** Top bar: app wordmark, current period, theme toggle, export CSV. */
import { useBudgetStore } from "../store/budgetStore.jsx"
import { useT } from "../store/I18nContext.jsx"
import { monthLabel } from "../lib/i18n.js"
import { exportCSV } from "../lib/csv.js"
import { IconButton } from "../ui/IconButton.jsx"

/**
 * Build CSV rows from current transactions and categories.
 * @param {{transactions: Array, categories: Array}} data
 */
function buildCsvRows({ transactions, categories }) {
  const byId = new Map(categories.map((c) => [c.id, c]))
  const headers = ["Date", "Type", "Category", "Account", "Note", "Amount"]
  const rows = transactions.map((tx) => {
    const category = byId.get(tx.categoryId) || {}
    const amount = tx.type === "expense" ? -tx.amount : tx.amount
    return [
      tx.date,
      tx.type === "income" ? "income" : tx.type === "transfer" ? "transfer" : "expense",
      category.nameKey || category.name,
      tx.accountId,
      tx.note,
      amount,
    ]
  })
  return [headers, ...rows]
}

export default function Header() {
  const { data, actions } = useBudgetStore()
  const t = useT()
  const settings = data.settings
  const currentMonth = data.transactions.length
    ? data.transactions[0].date.slice(0, 7)
    : ""

  const themeCycle = ["system", "light", "dark"]
  const themeIndex = themeCycle.indexOf(settings.theme)
  const nextTheme = themeCycle[(themeIndex + 1) % themeCycle.length]

  const onExport = () => {
    const blob = new Blob([exportCSV(buildCsvRows(data))], {
      type: "text/csv;charset=utf-8",
    })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `budget-${currentMonth || "all"}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <header className="header">
      <div className="header-left">
        <span className="brand-mark" aria-hidden="true">M</span>
        <h1 className="header-title">{t("app.name")}</h1>
        <span className="period-chip">{monthLabel(currentMonth || "") || t("common.today")}</span>
      </div>
      <div className="header-right">
        <button type="button" className="btn btn-ghost" onClick={onExport} aria-label={t("common.export")}>
          {t("common.export")}
        </button>
        <IconButton
          name={settings.theme === "dark" ? "sun" : settings.theme === "light" ? "moon" : "circle"}
          label={t(`settings.${settings.theme}`) || settings.theme}
          onClick={() => actions.updateSettings({ theme: nextTheme })}
        />
      </div>
    </header>
  )
}
