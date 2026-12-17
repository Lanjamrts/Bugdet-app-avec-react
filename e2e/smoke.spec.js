import { test, expect } from "@playwright/test"

test("onboarding, add, edit, switch month, theme and export", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { name: /Bienvenue dans Marge/ })).toBeVisible()
  await page.getByRole("button", { name: "Commencer vide" }).click()
  await page.getByRole("button", { name: "Suivant" }).click()

  await page.getByRole("button", { name: "Nouvelle transaction" }).first().click()
  await page.getByLabel("Montant").fill("12,50")
  await page.getByLabel("Note").fill("Café test")
  await page.getByRole("button", { name: "Enregistrer" }).click()

  await page.getByRole("button", { name: /^Transactions/ }).first().click()
  await expect(page.getByText("Café test")).toBeVisible()

  const row = page.locator(".tx-row", { hasText: "Café test" })
  await row.hover()
  await row.getByRole("button", { name: "Modifier la transaction" }).click()
  await page.getByLabel("Note").fill("Café modifié")
  await page.getByRole("button", { name: "Enregistrer" }).click()
  await expect(page.getByText("Café modifié")).toBeVisible()

  const monthTrigger = page.getByRole("button", { name: "Choisir un mois" })
  const initialMonth = (await monthTrigger.textContent()).trim()
  await page.getByRole("button", { name: "Mois précédent" }).click()
  await expect(monthTrigger).not.toHaveText(initialMonth)
  await page.getByRole("button", { name: "Aujourd'hui" }).click()
  await expect(monthTrigger).toHaveText(initialMonth)

  await page.getByRole("radio", { name: "Sombre" }).click()
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
  await page.getByRole("radio", { name: "Clair" }).click()
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light")

  await page.getByRole("button", { name: /^Réglages/ }).first().click()
  const downloadPromise = page.waitForEvent("download")
  await page.getByRole("button", { name: "Exporter en CSV" }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/budget-.*\.csv/)
})

test("persists data across reloads and shows dashboard summary", async ({ page }) => {
  await page.goto("/")
  if (await page.getByRole("button", { name: "Suivant" }).isVisible().catch(() => false)) {
    await page.getByRole("button", { name: "Commencer vide" }).click()
    await page.getByRole("button", { name: "Suivant" }).click()
  }
  await expect(page.getByText(/Solde de la période/)).toBeVisible()
  await page.reload()
  await expect(page.getByText(/Solde de la période/)).toBeVisible()
  await expect(page.getByRole("heading", { name: /Bienvenue/ })).toHaveCount(0)
})

test("edits the total budget and adds a goal contribution", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Charger la démo" }).click()
  await page.getByRole("button", { name: "Suivant" }).click()

  await page.getByRole("button", { name: /^Budgets/ }).first().click()
  await page.getByRole("button", { name: "Définir un budget total" }).click()
  const totalInput = page.getByLabel("Budget total", { exact: true })
  await totalInput.fill("1500")
  await totalInput.press("Enter")
  await expect(page.getByRole("button", { name: "Modifier le budget total" })).toContainText(/1\s?500,00/)
  await expect(page.locator(".budget-total")).toContainText("Reste")

  await page.getByRole("button", { name: /^Objectifs/ }).first().click()
  await page.getByRole("button", { name: "Nouvel objectif" }).click()
  const goalDialog = page.getByRole("dialog", { name: "Nouvel objectif" })
  await goalDialog.getByLabel("Nom de l'objectif").fill("Voyage")
  await goalDialog.getByLabel("Cible").fill("1000")
  await goalDialog.getByRole("button", { name: "Enregistrer" }).click()

  const card = page.locator(".goal-card", { hasText: "Voyage" })
  await expect(card).toBeVisible()
  await card.getByRole("button", { name: "Ajouter", exact: true }).click()
  const contributionDialog = page.getByRole("dialog", { name: "Ajouter" })
  await contributionDialog.getByLabel("Ajouter", { exact: true }).fill("100")
  await contributionDialog.getByRole("button", { name: "Enregistrer" }).click()
  await expect(card.locator(".goal-card__ring")).toContainText(/10\s*%/)
})

test("switches to English and selects a month with the picker", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Commencer vide" }).click()
  await page.getByRole("button", { name: "Suivant" }).click()

  await page.getByRole("radio", { name: "English" }).click()
  await expect(page.locator("html")).toHaveAttribute("lang", "en")

  const trigger = page.getByRole("button", { name: "Pick a month" })
  const initial = (await trigger.textContent()).trim()
  const year = Number(initial.match(/\d{4}/)[0])
  await trigger.click()
  const dialog = page.getByRole("dialog", { name: "Pick a month" })
  await dialog.getByRole("button", { name: "Next year" }).click()
  await expect(dialog.locator(".month-picker__year")).toHaveText(String(year + 1))
  await dialog.getByRole("button", { name: "March" }).click()
  await expect(trigger).toContainText(`March ${year + 1}`)
  await expect(page).toHaveURL(new RegExp(`month=${year + 1}-03`))
})

test("mobile navigation exposes five tabs and a More sheet", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await page.getByRole("button", { name: "Charger la démo" }).click()
  await page.getByRole("button", { name: "Suivant" }).click()

  const tabs = page.locator(".mobile-tabs")
  await expect(tabs).toBeVisible()
  await expect(tabs.getByRole("button")).toHaveCount(5)
  await tabs.getByRole("button", { name: "Plus" }).click()
  const sheet = page.getByRole("dialog", { name: "Plus" })
  await sheet.getByRole("button", { name: "Réglages" }).click()
  await expect(page.getByRole("heading", { name: "Réglages", level: 1 })).toBeVisible()
  await expect(tabs.getByRole("button", { name: "Plus" })).toHaveClass(/is-active/)
})
