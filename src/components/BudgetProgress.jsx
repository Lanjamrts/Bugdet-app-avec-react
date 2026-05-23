import { useState } from "react"
import { CATEGORIES } from "../data/initialData"

function fmt(n) {
  return n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })
}

function BudgetBar({ category, spent, limit, onUpdateLimit }) {
  const [editing, setEditing] = useState(false)
  const [inputVal, setInputVal] = useState(String(limit))

  const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0
  const over = spent > limit && limit > 0

  function handleBlur() {
    const num = parseFloat(inputVal)
    if (!isNaN(num) && num > 0) onUpdateLimit(category.id, num)
    else setInputVal(String(limit))
    setEditing(false)
  }

  function handleKey(e) {
    if (e.key === "Enter") e.target.blur()
    if (e.key === "Escape") {
      setInputVal(String(limit))
      setEditing(false)
    }
  }

  return (
    <div className={`budget-bar ${over ? "budget-bar--over" : ""}`}>
      {/* Header row */}
      <div className="budget-bar__header">
        <div className="budget-bar__cat">
          <span
            className="budget-bar__icon"
            style={{ background: category.color + "22", color: category.color }}
          >
            {category.icon}
          </span>
          <span className="budget-bar__name">{category.label}</span>
        </div>

        <div className="budget-bar__amounts">
          <span className={`budget-bar__spent ${over ? "budget-bar__spent--over" : ""}`}>
            {fmt(spent)}
          </span>
          <span className="budget-bar__sep">/</span>

          {editing ? (
            <input
              className="budget-bar__input"
              type="number"
              value={inputVal}
              autoFocus
              onChange={(e) => setInputVal(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={handleKey}
            />
          ) : (
            <button
              className="budget-bar__limit"
              title="Cliquer pour modifier"
              onClick={() => {
                setInputVal(String(limit))
                setEditing(true)
              }}
            >
              {fmt(limit)} ✏️
            </button>
          )}
        </div>
      </div>

      {/* Progress track */}
      <div className="budget-track">
        <div
          className="budget-fill"
          style={{
            width: `${pct}%`,
            background: over
              ? "var(--expense)"
              : category.color,
            transition: "width 0.4s ease",
          }}
        />
      </div>

      {over && (
        <p className="budget-bar__warning">
          ⚠️ Dépassement de {fmt(spent - limit)}
        </p>
      )}
    </div>
  )
}

function BudgetProgress({ byCategory, budgets, onUpdateLimit }) {
  const cats = CATEGORIES.filter((c) => (byCategory[c.id] || 0) > 0 || budgets[c.id] > 0)

  if (cats.length === 0) {
    return (
      <div className="budget-card">
        <h2 className="section-title">🎯 Budget par catégorie</h2>
        <div className="empty-state">Aucune donnée ce mois-ci</div>
      </div>
    )
  }

  return (
    <div className="budget-card">
      <div className="budget-card__header">
        <h2 className="section-title" style={{ margin: 0 }}>🎯 Budget par catégorie</h2>
        <span className="budget-card__hint">Cliquer sur le montant limite pour le modifier</span>
      </div>
      <div className="budget-list">
        {cats.map((cat) => (
          <BudgetBar
            key={cat.id}
            category={cat}
            spent={byCategory[cat.id] || 0}
            limit={budgets[cat.id] || cat.budget}
            onUpdateLimit={onUpdateLimit}
          />
        ))}
      </div>
    </div>
  )
}

export default BudgetProgress
