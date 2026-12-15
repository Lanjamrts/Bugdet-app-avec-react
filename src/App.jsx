/** Shell: onboarding first, then the dashboard. */
import { useEffect, useRef } from "react"
import { useBudgetStore } from "./store/budgetStore.jsx"
import Header from "./components/Header.jsx"
import Summary from "./components/Summary.jsx"
import Chart from "./components/Chart.jsx"
import BudgetProgress from "./components/BudgetProgress.jsx"
import TransactionForm from "./components/TransactionForm.jsx"
import TransactionList from "./components/TransactionList.jsx"
import Onboarding from "./components/Onboarding.jsx"

export default function App() {
  const { data, actions } = useBudgetStore()
  const generatedMonth = useRef(null)

  useEffect(() => {
    if (!data.settings.onboardingDone) return
    const month = new Date().toISOString().slice(0, 7)
    if (generatedMonth.current === month) return
    generatedMonth.current = month
    actions.generateRecurring(new Date(), {
      recurring: data.recurring,
      transactions: data.transactions,
    })
  }, [data.settings.onboardingDone, data.recurring, data.transactions, actions])
  if (!data.settings.onboardingDone) {
    return <Onboarding onComplete={actions.completeOnboarding} />
  }

  return (
    <div className="app">
      <Header />
      <main className="main">
        <Summary />
        <div className="two-col">
          <Chart />
          <BudgetProgress />
        </div>
        <TransactionForm autoFocus />
        <TransactionList />
      </main>
    </div>
  )
}
