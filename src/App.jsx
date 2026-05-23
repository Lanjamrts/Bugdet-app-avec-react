import { useBudget } from "./hooks/useBudget"
import Header from "./components/Header"
import Summary from "./components/Summary"
import TransactionForm from "./components/TransactionForm"
import TransactionList from "./components/TransactionList"
import Chart from "./components/Chart"
import BudgetProgress from "./components/BudgetProgress"

function App() {
  const budget = useBudget()

  return (
    <div className="app">
      <Header dark={budget.dark} setDark={budget.setDark} onExport={budget.exportCSV} />
      <main className="main">
        <Summary stats={budget.stats} />

        <div className="two-col">
          <Chart chartData={budget.stats.chartData} />
          <BudgetProgress
            byCategory={budget.stats.byCategory}
            budgets={budget.budgets}
            onUpdateLimit={budget.updateBudget}
          />
        </div>

        <TransactionForm onAdd={budget.addTransaction} />
        <TransactionList
          transactions={budget.transactions}
          onDelete={budget.deleteTransaction}
        />
      </main>
    </div>
  )
}

export default App
