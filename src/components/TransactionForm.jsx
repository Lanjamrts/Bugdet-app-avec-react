import { useState } from "react"
import { CATEGORIES } from "../data/initialData"

const today = new Date().toISOString().slice(0, 10)

function TransactionForm({ onAdd }) {
  const [type, setType]         = useState("expense")
  const [amount, setAmount]     = useState("")
  const [category, setCategory] = useState(CATEGORIES[0].id)
  const [note, setNote]         = useState("")
  const [date, setDate]         = useState(today)

  function handleSubmit() {
    if (!amount || isNaN(amount) || Number(amount) <= 0) return
    onAdd({ type, amount: Number(amount), category, note, date })
    setAmount("")
    setNote("")
    setDate(today)
  }

  return (
    <div className="form-card">
      <h2 className="section-title">➕ Nouvelle transaction</h2>

      {/* Type toggle */}
      <div className="type-toggle">
        <button
          className={`type-btn ${type === "expense" ? "type-btn--active expense" : ""}`}
          onClick={() => setType("expense")}
        >
          📉 Dépense
        </button>
        <button
          className={`type-btn ${type === "income" ? "type-btn--active income" : ""}`}
          onClick={() => setType("income")}
        >
          📈 Revenu
        </button>
      </div>

      {/* Champs */}
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Montant (€)</label>
          <input
            className="form-input"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Catégorie</label>
          <select
            className="form-input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Date</label>
          <input
            className="form-input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Note</label>
          <input
            className="form-input"
            type="text"
            placeholder="Ex: Courses du weekend..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
        </div>
      </div>

      <button className="btn btn-primary btn-full" onClick={handleSubmit}>
        Ajouter
      </button>
    </div>
  )
}

export default TransactionForm