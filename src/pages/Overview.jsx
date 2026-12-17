/** Overview: hero figures, charts, budgets and a quiet context column. */
import { lazy, Suspense, useMemo } from "react"
import { useBudgetStore } from "../store/budgetStore.jsx"
import { useT } from "../store/I18nContext.jsx"
import { money, date } from "../lib/i18n.js"
import { todayLocal } from "../lib/dates.js"
import { upcomingOccurrences } from "../lib/recurring.js"
import { accountBalances, netWorth } from "../lib/stats.js"
import Summary from "../components/Summary.jsx"
import BudgetProgress from "../components/BudgetProgress.jsx"
import { ProgressBar } from "../ui/ProgressBar.jsx"
import { Skeleton } from "../ui/Skeleton.jsx"

const Chart = lazy(() => import("../components/Chart.jsx"))

export default function Overview({ openForm }) {
  const { data } = useBudgetStore()
  const t = useT()
  const currency = data.settings.currency
  const today = todayLocal()

  const upcoming = useMemo(() => data.recurring
    .flatMap((rule) => upcomingOccurrences(rule, today, 30).map((occurrence) => ({ rule, date: occurrence })))
    .sort((a, b) => a.date.localeCompare(b.date)), [data.recurring, today])

  const balances = useMemo(() => accountBalances(data.accounts, data.transactions), [data.accounts, data.transactions])
  const worth = useMemo(() => netWorth(data.accounts, data.transactions), [data.accounts, data.transactions])

  return (
    <div className="overview-layout">
      <div className="overview-layout__main">
        <Summary />
        <Suspense fallback={<Skeleton lines={5} />}><Chart /></Suspense>
        <BudgetProgress />
      </div>
      <aside className="overview-layout__aside">
        <section className="aside-block">
          <h2 className="aside-block__title">{t("recurring.upcoming")}</h2>
          {upcoming.length === 0 ? (
            <p className="aside-block__empty">{t("recurring.none")}</p>
          ) : (
            <ul className="aside-list">
              {upcoming.slice(0, 6).map(({ rule, date: day }) => (
                <li key={`${rule.id}-${day}`} className="aside-list__item">
                  <span className="aside-list__label">{rule.note || t(rule.type === "income" ? "summary.income" : "summary.expense")}</span>
                  <span className="aside-list__meta">{date(day)}</span>
                  <span className="numeric">{money(rule.amount, currency)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="aside-block">
          <h2 className="aside-block__title">{t("goal.title")}</h2>
          {data.goals.length === 0 ? (
            <p className="aside-block__empty">{t("goal.emptyHint")}</p>
          ) : (
            data.goals.slice(0, 3).map((goal) => (
              <div key={goal.id} className="aside-goal">
                <div className="aside-goal__head"><span>{goal.name}</span><span className="numeric">{Math.round((goal.saved / goal.target) * 100)} %</span></div>
                <ProgressBar value={goal.saved} max={goal.target} state={goal.saved >= goal.target ? "under" : "neutral"} label={goal.name} />
                <div className="aside-goal__foot"><span>{money(goal.saved, currency)}</span><span>{money(goal.target, currency)}</span></div>
              </div>
            ))
          )}
        </section>
        <section className="aside-block">
          <h2 className="aside-block__title">{t("summary.netWorth")}</h2>
          <p className="aside-networth">{money(worth, currency)}</p>
          <ul className="aside-list">
            {data.accounts.filter((a) => !a.archived).map((account) => (
              <li key={account.id} className="aside-list__item">
                <span className="aside-list__label">{t(account.nameKey || account.name) || account.name}</span>
                <span className="numeric">{money(balances[account.id] || 0, currency)}</span>
              </li>
            ))}
          </ul>
        </section>
        {data.transactions.length === 0 && (
          <section className="aside-block aside-block--action">
            <p className="aside-block__empty">{t("empty.dashboard")}</p>
            <button type="button" className="button button--primary button--sm" onClick={openForm}>{t("transaction.add")}</button>
          </section>
        )}
      </aside>
    </div>
  )
}
