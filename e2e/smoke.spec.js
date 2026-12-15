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

  const monthInput = page.getByRole("textbox", { name: "Choisir un mois" })
  const initialMonth = await monthInput.inputValue()
  await page.getByRole("button", { name: "Mois précédent" }).click()
  await expect(monthInput).not.toHaveValue(initialMonth)
  await page.getByRole("button", { name: "Aujourd'hui" }).click()
  await expect(monthInput).toHaveValue(initialMonth)

  const before = await page.locator("html").getAttribute("data-theme")
  await page.getByRole("button", { name: /Système|Clair|Sombre/ }).click()
  const after = await page.locator("html").getAttribute("data-theme")
  expect(after === "light" || after === "dark").toBe(true)
  expect(typeof before).toBe("string")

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
