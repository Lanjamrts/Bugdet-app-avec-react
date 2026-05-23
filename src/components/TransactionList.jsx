import { useState } from "react"
import { CATEGORIES } from "../data/initialData"

function fmt(n) {
  return n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })
}

function TransactionList({ transactions, onDelete }) {
  const [filter, setFilter] = useState("all")

  const filtered = transactions.filter((t) => {
    if (filter === "all") return true
    return t.type === filter
  })

  function getCat(id) {
    return CATEGORIES.find((c) => c.id === id) || { icon: "📦", label: id, color: "#94a3b8" }
  }

  return (
    <div className="list-card">
      <div className="list-header">
        <h2 className="section-title" style={{ margin: 0 }}>
          💳 Historique
        </h2>

        {/* Filtres */}
        <div className="filter-tabs">
          {[
            { key: "all",     label: "Tout" },
            { key: "expense", label: "📉 Dépenses" },
            { key: "income",  label: "📈 Revenus" },
          ].map((f) => (
            <button
              key={f.key}
              className={`filter-tab ${filter === f.key ? "filter-tab--active" : ""}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Liste */}
      <div className="tx-list">
        {filtered.length === 0 && (
          <p className="empty-state">Aucune transaction</p>
        )}

        {filtered.map((tx) => {
          const cat = getCat(tx.category)
          const isExpense = tx.type === "expense"

          return (
            <div key={tx.id} className="tx-row">
              {/* Icône catégorie */}
              <div
                className="tx-icon"
                style={{ backgroundColor: cat.color + "22", color: cat.color }}
              >
                {cat.icon}
              </div>

              {/* Info */}
              <div className="tx-info">
                <span className="tx-note">{tx.note || cat.label}</span>
                <span className="tx-meta">
                  {cat.label} · {new Date(tx.date).toLocaleDateString("fr-FR")}
                </span>
              </div>

              {/* Montant */}
              <span className={`tx-amount ${isExpense ? "tx-expense" : "tx-income"}`}>
                {isExpense ? "-" : "+"}{fmt(tx.amount)}
              </span>

              {/* Supprimer */}
              <button
                className="btn-danger"
                onClick={() => onDelete(tx.id)}
                title="Supprimer"
              >
                🗑️
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default TransactionList