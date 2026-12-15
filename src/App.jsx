/** App shell: navigation, period switcher, lazy pages and global modals. */
import { lazy, Suspense, useEffect, useState } from "react"
import { BudgetProvider, useBudgetStore } from "./store/budgetStore.jsx"
import { PeriodProvider, usePeriod } from "./store/periodStore.jsx"
import { NavProvider, useNav } from "./store/navStore.jsx"
import { useT } from "./store/I18nContext.jsx"
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts.js"
import ErrorBoundary from "./components/ErrorBoundary.jsx"
import { UpdatePrompt } from "./components/UpdatePrompt.jsx"
import PeriodSwitcher from "./components/PeriodSwitcher.jsx"
import Onboarding from "./components/Onboarding.jsx"
import TransactionForm from "./components/TransactionForm.jsx"
import Overview from "./pages/Overview.jsx"
import Transactions from "./pages/Transactions.jsx"
import Budgets from "./pages/Budgets.jsx"
import Goals from "./pages/Goals.jsx"
import Accounts from "./pages/Accounts.jsx"
import Categories from "./pages/Categories.jsx"
import Recurring from "./pages/Recurring.jsx"
import Settings from "./pages/Settings.jsx"
import { Modal } from "./ui/Modal.jsx"
import { todayLocal, monthKey } from "./lib/dates.js"
import { IconButton } from "./ui/IconButton.jsx"
import { Icon } from "./ui/Icon.jsx"
import { Skeleton } from "./ui/Skeleton.jsx"
import { ToastProvider } from "./ui/Toast.jsx"

const Reports = lazy(() => import("./pages/Reports.jsx"))

const NAV = [
  { key: "overview", icon: "dashboard", label: "nav.overview" },
  { key: "transactions", icon: "creditCard", label: "nav.transactions" },
  { key: "budgets", icon: "target", label: "nav.budgets" },
  { key: "goals", icon: "sparkles", label: "nav.goals" },
  { key: "accounts", icon: "wallet", label: "nav.accounts" },
  { key: "categories", icon: "package", label: "nav.categories" },
  { key: "recurring", icon: "repeat", label: "recurring.title" },
  { key: "reports", icon: "calculator", label: "nav.reports" },
  { key: "settings", icon: "settings", label: "nav.settings" },
]

function Shell() {
  const { data, actions, state } = useBudgetStore()
  const { section, navigate } = useNav()
  const { shiftMonth } = usePeriod()
  const t = useT()
  const [formOpen, setFormOpen] = useState(false)
  const { showHelp, setShowHelp } = useKeyboardShortcuts({
    openForm: () => setFormOpen(true),
    navigate,
    shiftMonth,
  })

  const currentMonth = monthKey(todayLocal())
  useEffect(() => {
    if (!data.settings.onboardingDone || data.recurring.length === 0) return
    actions.generateRecurring(new Date(), { recurring: data.recurring, transactions: data.transactions })
  }, [data.settings.onboardingDone, data.recurring, data.transactions, actions, currentMonth])

  if (!data.settings.onboardingDone) {
    return <Onboarding onComplete={actions.completeOnboarding} />
  }

  const openForm = () => setFormOpen(true)
  const renderPage = () => {
    switch (section) {
      case "transactions": return <Transactions openForm={openForm} />
      case "budgets": return <Budgets />
      case "goals": return <Goals />
      case "accounts": return <Accounts />
      case "categories": return <Categories />
      case "recurring": return <Recurring />
      case "reports": return <Suspense fallback={<Skeleton lines={6} />}><Reports /></Suspense>
      case "settings": return <Settings />
      default: return <Overview openForm={openForm} />
    }
  }

  return (
    <div className="shell">
      <a className="skip-link" href="#main">{t("common.skipToContent")}</a>
      <header className="topbar">
        <div className="topbar__brand">
          <span className="brand-glyph" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M4 18 10 6l4 9 3-5 3 8" /></svg></span>
          <span className="brand-wordmark">{t("app.name")}</span>
        </div>
        <PeriodSwitcher />
        <div className="topbar__actions">
          <IconButton name="circle" label={t("shortcuts.title")} onClick={() => setShowHelp(true)} size={17} />
          <IconButton
            name={data.settings.theme === "dark" ? "sun" : data.settings.theme === "light" ? "moon" : "circle"}
            label={t(`settings.${data.settings.theme}`)}
            onClick={() => {
              const cycle = ["system", "light", "dark"]
              actions.updateSettings({ theme: cycle[(cycle.indexOf(data.settings.theme) + 1) % cycle.length] })
            }}
          />
        </div>
      </header>

      <nav className="rail" aria-label={t("nav.sections")}>
        <ul>
          {NAV.map((item) => (
            <li key={item.key}>
              <button type="button" className={`rail__item ${section === item.key ? "is-active" : ""}`}
                aria-current={section === item.key ? "page" : undefined}
                onClick={() => navigate(item.key)}>
                <Icon name={item.icon} size={17} />
                <span>{t(item.label)}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <main id="main" className="main-content">{renderPage()}</main>

      <nav className="mobile-tabs" aria-label={t("nav.sections")}>
        {NAV.map((item) => (
          <button type="button" key={item.key} className={section === item.key ? "is-active" : ""}
            onClick={() => navigate(item.key)} aria-label={t(item.label)} aria-current={section === item.key ? "page" : undefined}>
            <Icon name={item.icon} size={18} />
            <span>{t(item.label)}</span>
          </button>
        ))}
      </nav>
      <button type="button" className="fab" onClick={openForm} aria-label={t("a11y.fab")}><Icon name="plus" size={22} /></button>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={t("transaction.add")}>
        <TransactionForm onClose={() => setFormOpen(false)} />
      </Modal>
      <Modal open={showHelp} onClose={() => setShowHelp(false)} title={t("shortcuts.title")}>
        <ul className="shortcut-list">
          {[
            ["N", t("shortcuts.new")], ["/", t("shortcuts.search")],
            ["← / →", t("shortcuts.prevMonth")], ["G then R/T/B/S", t("shortcuts.go")],
            ["?", t("shortcuts.help")],
          ].map(([key, label]) => <li key={key}><kbd>{key}</kbd><span>{label}</span></li>)}
        </ul>
      </Modal>
      <UpdatePrompt />
      {state.storageError && (
        <div className="storage-notice" role="status">{t("toast.storageError", { message: state.storageError })}</div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <BudgetProvider>
        <ToastProvider>
          <NavProvider>
            <PeriodProvider>
              <Shell />
            </PeriodProvider>
          </NavProvider>
        </ToastProvider>
      </BudgetProvider>
    </ErrorBoundary>
  )
}
