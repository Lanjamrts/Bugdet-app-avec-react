/** First launch: choose language, currency, and whether to load demo data. */
import { useState } from "react"
import { useBudgetStore } from "../store/budgetStore.jsx"
import { useT } from "../store/I18nContext.jsx"
import { getCurrencyOptions, setLocale } from "../lib/i18n.js"
import { ThemeControl } from "./ThemeControl.jsx"

const CURRENCY_CHOICES = ["EUR", "USD", "GBP", "CHF", "MGA"]

export default function Onboarding({ onComplete }) {
  const { data, actions } = useBudgetStore()
  const t = useT()
  const [locale, setLocaleState] = useState("fr")
  const [currency, setCurrency] = useState("EUR")
  const [demo, setDemo] = useState(false)

  const options = getCurrencyOptions(locale).filter((o) => CURRENCY_CHOICES.includes(o.code))

  return (
    <section className="onboarding">
      <div className="onboarding__card">
        <h1 className="onboarding__title">{t("onboarding.title")}</h1>
        <p className="onboarding__subtitle">{t("onboarding.subtitle")}</p>
        <div className="onboarding__field">
          <label className="onboarding__label" htmlFor="locale">{t("onboarding.language")}</label>
          <select id="locale" className="onboarding__select" value={locale} onChange={(e) => { setLocale(e.target.value); setLocaleState(e.target.value) }}>
            {["fr", "en"].map((code) => (
              <option key={code} value={code}>{t(`settings.language`)}: {code === "fr" ? "Français" : "English"}</option>
            ))}
          </select>
        </div>
        <div className="onboarding__field">
          <label className="onboarding__label" htmlFor="currency">{t("onboarding.currency")}</label>
          <select id="currency" className="onboarding__select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {options.map((option) => (
              <option key={option.code} value={option.code}>
                {option.code} — {option.label}
              </option>
            ))}
          </select>
          <p className="onboarding__note">{t("onboarding.currencyNote")}</p>
        </div>
        <div className="onboarding__field">
          <span className="onboarding__label">{t("onboarding.appearance")}</span>
          <p className="onboarding__note">{t("onboarding.appearanceNote")}</p>
          <ThemeControl
            value={data.settings.theme}
            onChange={(theme) => actions.updateSettings({ theme })}
          />
        </div>
        <div className="onboarding__field">
          <label className="onboarding__label">{t("onboarding.demoTitle")}</label>
          <p className="onboarding__note">{t("onboarding.demoText")}</p>
          <div className="choice">
            <button type="button" className={`btn ${demo ? "btn-primary" : "btn-ghost"}`} onClick={() => setDemo(true)}>
              {t("onboarding.loadDemo")}
            </button>
            <button type="button" className={`btn ${!demo ? "btn-primary" : "btn-ghost"}`} onClick={() => setDemo(false)}>
              {t("onboarding.startEmpty")}
            </button>
          </div>
        </div>
        <p className="onboarding__privacy">{t("onboarding.privacy")}</p>
        <button type="button" className="btn btn-primary btn-full" onClick={() => onComplete({ locale, currency, demo })}>
          {t("common.next")}
        </button>
      </div>
      <p className="onboarding__tagline">{t("app.tagline")}</p>
    </section>
  )
}
