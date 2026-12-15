/** Hero balance and period figures. */
import { useBudgetStore } from "../store/budgetStore.jsx"
import { usePeriod } from "../store/periodStore.jsx"
import { usePeriodStats } from "../hooks/useScoped.js"
import { useT } from "../store/I18nContext.jsx"
import { money, moneyParts, number } from "../lib/i18n.js"
import { Icon } from "../ui/Icon.jsx"

function Figure({ label, value, tone }) {
  return (
    <div className={`figure figure--${tone}`}>
      <span className="figure__label">{label}</span>
      <span className="figure__value">{value}</span>
    </div>
  )
}

export default function Summary() {
  const { data } = useBudgetStore()
  const { label } = usePeriod()
  const stats = usePeriodStats()
  const t = useT()
  const currency = data.settings.currency
  const parts = moneyParts(stats.balance, currency)

  return (
    <section className="overview-hero" aria-label={t("summary.balance")}>
      <div className="overview-hero__main">
        <p className="overview-hero__period">{label}</p>
        <p className="overview-hero__balance">
          <span className="overview-hero__sign">{parts.negative ? "−" : ""}</span>
          {parts.integer}
          <span className="overview-hero__decimals">{parts.decimal}{parts.fraction}</span>
          <span className="overview-hero__currency">{parts.currency}</span>
        </p>
        <p className="overview-hero__caption">{t("summary.balance")} · {t("summary.monthProgress")}</p>
      </div>
      <div className="overview-hero__figures">
        <Figure label={t("summary.income")} value={money(stats.income, currency)} currency={currency} tone="income" />
        <Figure label={t("summary.expense")} value={money(stats.expense, currency)} currency={currency} tone="expense" />
        <Figure label={t("summary.savingsRate")} value={`${number(stats.savingsRate)} %`} currency={currency} tone="neutral" />
        <Figure label={t("summary.averageDaily")} value={money(stats.averageDaily, currency)} currency={currency} tone="neutral" />
        <Figure label={t("summary.projected")} value={money(stats.projected, currency)} currency={currency} tone="neutral" />
      </div>
      <div className="overview-hero__spark" aria-hidden="true">
        <Icon name="trending" size={20} />
      </div>
    </section>
  )
}
