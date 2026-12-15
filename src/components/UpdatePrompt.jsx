/** PWA update prompt with a manual reload action. */
import { useRegisterSW } from "virtual:pwa-register/react"
import { useT } from "../store/I18nContext.jsx"
import { Button } from "../ui/Button.jsx"

export function UpdatePrompt() {
  const t = useT()
  const { offlineReady, needRefresh, updateServiceWorker } = useRegisterSW()
  if (!needRefresh && !offlineReady) return null
  return (
    <div className="update-prompt" role="status">
      <span>{needRefresh ? t("toast.updateAvailable") : t("app.tagline")}</span>
      {needRefresh && <Button size="sm" onClick={() => updateServiceWorker(true)}>{t("toast.reload")}</Button>}
    </div>
  )
}
