import { useState, useEffect, useMemo } from "react"
import { SAMPLE_TRANSACTIONS, CATEGORIES } from "../data/initialData"

function loadFromStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

export function useBudget() {
  const [transactions, setTransactions] = useState(() =>
    loadFromStorage("budget-transactions", SAMPLE_TRANSACTIONS)
  )
  const [budgets, setBudgets] = useState(() =>
    loadFromStorage(
      "budget-limits",
      Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget]))
    )
  )
  const [dark, setDark] = useState(() =>
    localStorage.getItem("budget-theme") === "dark"
  )

  // Persist
  useEffect(() => {
    localStorage.setItem("budget-transactions", JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    localStorage.setItem("budget-limits", JSON.stringify(budgets))
  }, [budgets])

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light")
    localStorage.setItem("budget-theme", dark ? "dark" : "light")
  }, [dark])

  // ── Stats calculées ──────────────────────────────

  const stats = useMemo(() => {
    const now = new Date()
    const month = now.getMonth()
    const year = now.getFullYear()

    const thisMonth = transactions.filter((t) => {
      const d = new Date(t.date)
      return d.getMonth() === month && d.getFullYear() === year
    })

    const income = thisMonth
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0)

    const expenses = thisMonth
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0)

    // Dépenses par catégorie ce mois
    const byCategory = {}
    CATEGORIES.forEach((c) => { byCategory[c.id] = 0 })
    thisMonth
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        if (byCategory[t.category] !== undefined) {
          byCategory[t.category] += t.amount
        }
      })

    // Pour recharts
    const chartData = CATEGORIES
      .filter((c) => byCategory[c.id] > 0)
      .map((c) => ({
        name: c.label,
        value: byCategory[c.id],
        color: c.color,
        icon: c.icon,
      }))

    return { income, expenses, balance: income - expenses, byCategory, chartData }
  }, [transactions])

  // ── Actions ─────────────────────────────────────

  function addTransaction(tx) {
    const newTx = { ...tx, id: "t-" + Date.now() }
    setTransactions((prev) => [newTx, ...prev])
  }

  function deleteTransaction(id) {
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }

  function updateBudget(categoryId, amount) {
    setBudgets((prev) => ({ ...prev, [categoryId]: Number(amount) }))
  }

  function exportCSV() {
    const headers = ["Date", "Type", "Catégorie", "Note", "Montant"]
    const rows = transactions.map((t) => {
      const cat = CATEGORIES.find((c) => c.id === t.category)
      return [
        t.date,
        t.type === "income" ? "Revenu" : "Dépense",
        cat?.label || t.category,
        t.note,
        t.type === "expense" ? -t.amount : t.amount,
      ]
    })
    const csv = [headers, ...rows].map((r) => r.join(";")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `budget-${new Date().toISOString().slice(0, 7)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return {
    transactions,
    budgets,
    dark,
    stats,
    setDark,
    addTransaction,
    deleteTransaction,
    updateBudget,
    exportCSV,
  }
}