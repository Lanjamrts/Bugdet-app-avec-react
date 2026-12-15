/** Period switcher: month arrows, Today, view modes, month picker, custom range. */
import { usePeriod } from "../store/periodStore.jsx"
import { useT } from "../store/I18nContext.jsx"
import { IconButton } from "../ui/IconButton.jsx"
import { SegmentedControl } from "../ui/SegmentedControl.jsx"

export function PeriodSwitcher() {
  const { state, label, setMonth, shiftMonth, goToday, setView, setCustom } = usePeriod()
  const t = useT()
  const views = [
    { value: "month", label: t("period.thisMonth") },
    { value: "last3", label: t("period.last3") },
    { value: "year", label: t("period.thisYear") },
    { value: "custom", label: t("period.custom") },
  ]

  return (
    <div className="period-switcher">
      <div className="period-switcher__row">
        <IconButton name="chevronLeft" label={t("period.previous")} onClick={() => shiftMonth(-1)} />
        <span className="period-switcher__label" aria-live="polite">{label}</span>
        <IconButton name="chevronRight" label={t("period.next")} onClick={() => shiftMonth(1)} />
        <button type="button" className="button button--ghost button--sm" onClick={goToday}>{t("common.today")}</button>
      </div>
      <div className="period-switcher__row period-switcher__row--views">
        <SegmentedControl options={views} value={state.view} onChange={setView} label={t("period.pickMonth")} />
        {state.view === "month" && (
          <input
            type="month"
            className="field__input field__input--compact"
            value={state.month}
            onChange={(event) => setMonth(event.target.value)}
            aria-label={t("period.pickMonth")}
          />
        )}
        {state.view === "custom" && (
          <div className="period-switcher__range">
            <input type="date" className="field__input field__input--compact" value={state.from} onChange={(e) => setCustom(e.target.value, state.to)} aria-label={t("period.from")} />
            <span>–</span>
            <input type="date" className="field__input field__input--compact" value={state.to} onChange={(e) => setCustom(state.from, e.target.value)} aria-label={t("period.to")} />
          </div>
        )}
      </div>
    </div>
  )
}

export default PeriodSwitcher
