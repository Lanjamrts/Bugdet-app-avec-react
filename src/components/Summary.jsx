function fmt(n) {
  return n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })
}

function StatCard({ label, amount, type }) {
  return (
    <div className={`stat-card stat-card--${type}`}>
      <span className="stat-label">{label}</span>
      <span className="stat-amount">{fmt(amount)}</span>
    </div>
  )
}

function Summary({ stats }) {
  return (
    <div className="summary">
      <StatCard label="💳 Solde" amount={stats.balance} type="balance" />
      <StatCard label="📈 Revenus" amount={stats.income} type="income" />
      <StatCard label="📉 Dépenses" amount={stats.expenses} type="expense" />
    </div>
  )
}

export default Summary