import { describe, it, expect, beforeEach, afterEach } from "vitest"
import { act } from "@testing-library/react"
import { render, screen, within, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import App from "../App.jsx"
import TransactionForm from "../components/TransactionForm.jsx"
import BudgetProgress from "../components/BudgetProgress.jsx"
import PeriodSwitcher from "../components/PeriodSwitcher.jsx"
import { BudgetProvider, useBudgetStore } from "../store/budgetStore.jsx"
import { ToastProvider } from "../ui/Toast.jsx"
import { PeriodProvider } from "../store/periodStore.jsx"
import { createDefaultState, serializeState, STORAGE_KEY } from "../lib/schema.js"
import { todayLocal, monthKey, shiftMonthKey } from "../lib/dates.js"
import { setLocale } from "../lib/i18n.js"

const today = todayLocal()

function waitForChecked(name) {
  expect(screen.getByRole("radio", { name })).toHaveAttribute("aria-checked", "true")
}

function seed(overrides = {}) {
  const state = createDefaultState()
  state.settings.onboardingDone = true
  Object.assign(state, overrides)
  localStorage.setItem(STORAGE_KEY, serializeState(state))
  return state
}

function sampleTx(overrides = {}) {
  return {
    id: "tx-a",
    type: "expense",
    amount: 2500,
    categoryId: "groceries",
    accountId: "account-default",
    note: "Marché",
    date: today,
    createdAt: `${today}T10:00:00.000Z`,
    updatedAt: `${today}T10:00:00.000Z`,
    ...overrides,
  }
}

function StoreProbe() {
  const { data } = useBudgetStore()
  return <div data-testid="probe">{data.transactions.length}:{data.transactions[0]?.note}:{data.transactions[0]?.amount}</div>
}

beforeEach(() => {
  setLocale("fr")
  window.history.replaceState(null, "", "/")
})

function installMatchMedia(initial = false) {
  let matches = initial
  const listeners = new Set()
  const media = {
    media: "(prefers-color-scheme: dark)",
    get matches() { return matches },
    addEventListener(type, listener) { if (type === "change") listeners.add(listener) },
    removeEventListener(type, listener) { if (type === "change") listeners.delete(listener) },
  }
  globalThis.matchMedia = () => media
  return {
    set(next) {
      matches = next
      listeners.forEach((listener) => listener({ matches: next, media: media.media }))
    },
    listenerCount: () => listeners.size,
  }
}

afterEach(() => {
  globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} })
})

describe("onboarding and theme", () => {
  it("starts with onboarding on a fresh profile and enters the app", async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.getByRole("heading", { name: /Bienvenue dans Marge/ })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Suivant" }))
    expect(screen.queryByRole("heading", { name: /Bienvenue dans Marge/ })).not.toBeInTheDocument()
    expect(screen.getByText(/Solde de la période/)).toBeInTheDocument()
  })

  it("defaults a fresh profile to light even when the OS is dark and previews onboarding choices", async () => {
    installMatchMedia(true)
    const user = userEvent.setup()
    render(<App />)
    expect(document.documentElement.dataset.theme).toBe("light")
    expect(document.documentElement.style.colorScheme).toBe("light")
    expect(document.querySelector('meta[name="theme-color"]').getAttribute("content")).toBe("#F6F4EF")
    expect(screen.getByRole("radiogroup", { name: "Thème" })).toBeInTheDocument()

    waitForChecked("Clair")
    await user.click(screen.getByRole("radio", { name: "Sombre" }))
    expect(document.documentElement.dataset.theme).toBe("dark")
    expect(document.documentElement.style.colorScheme).toBe("dark")
    expect(document.querySelector('meta[name="theme-color"]').getAttribute("content")).toBe("#16150F")

    await user.click(screen.getByRole("radio", { name: "Système" }))
    expect(document.documentElement.dataset.theme).toBe("dark")
    await user.click(screen.getByRole("radio", { name: "Clair" }))
    expect(document.documentElement.dataset.theme).toBe("light")
  })

  it("keeps an existing saved theme", () => {
    const state = createDefaultState()
    state.settings.onboardingDone = true
    state.settings.theme = "dark"
    localStorage.setItem(STORAGE_KEY, serializeState(state))
    render(<App />)
    expect(document.documentElement.dataset.theme).toBe("dark")
    expect(screen.getByRole("radio", { name: "Sombre" })).toHaveAttribute("aria-checked", "true")
  })

  it("follows the OS live in system mode and detaches when an explicit theme is picked", async () => {
    const media = installMatchMedia(false)
    const state = createDefaultState()
    state.settings.onboardingDone = true
    state.settings.theme = "system"
    localStorage.setItem(STORAGE_KEY, serializeState(state))
    const user = userEvent.setup()
    render(<App />)
    expect(document.documentElement.dataset.theme).toBe("light")
    expect(media.listenerCount()).toBe(1)

    act(() => media.set(true))
    expect(document.documentElement.dataset.theme).toBe("dark")

    await user.click(screen.getByRole("radio", { name: "Clair" }))
    expect(document.documentElement.dataset.theme).toBe("light")
    expect(media.listenerCount()).toBe(0)
    act(() => media.set(false))
    act(() => media.set(true))
    expect(document.documentElement.dataset.theme).toBe("light")
  })

  it("supports arrow-key navigation in the theme radiogroup", async () => {
    seed()
    const user = userEvent.setup()
    render(<App />)
    const light = screen.getByRole("radio", { name: "Clair" })
    await user.click(light)
    expect(light).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("radio", { name: "Sombre" })).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("radio", { name: "Sombre" })).toHaveFocus()
    await user.keyboard("{End}")
    expect(screen.getByRole("radio", { name: "Système" })).toHaveAttribute("aria-checked", "true")
  })

  it("persists the selected theme across a reload", async () => {
    seed()
    const user = userEvent.setup()
    const first = render(<App />)
    await user.click(screen.getByRole("radio", { name: "Sombre" }))
    expect(document.documentElement.dataset.theme).toBe("dark")
    await waitFor(() => expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).settings.theme).toBe("dark"))
    first.unmount()
    document.documentElement.removeAttribute("data-theme")
    render(<App />)
    expect(document.documentElement.dataset.theme).toBe("dark")
    expect(document.querySelector('meta[name="theme-color"]').getAttribute("content")).toBe("#16150F")
  })
})

describe("transaction form", () => {
  it("validates and creates a transaction", async () => {
    seed()
    const user = userEvent.setup()
    let closed = false
    render(
      <BudgetProvider>
        <ToastProvider>
          <TransactionForm onClose={() => { closed = true }} />
          <StoreProbe />
        </ToastProvider>
      </BudgetProvider>
    )
    await user.click(screen.getByRole("button", { name: "Enregistrer" }))
    expect(screen.getByText("Le montant doit être supérieur à zéro.")).toBeInTheDocument()
    expect(closed).toBe(false)

    const amount = screen.getByLabelText("Montant")
    await user.type(amount, "42,50")
    await user.type(screen.getByLabelText("Note"), "Boulangerie")
    await user.click(screen.getByRole("button", { name: "Enregistrer" }))
    expect(closed).toBe(true)
    expect(screen.getByTestId("probe").textContent).toBe("1:Boulangerie:4250")
  })
})

describe("transactions list: delete with undo and search", () => {
  it("deletes then restores via the undo toast", async () => {
    const state = seed({ transactions: [sampleTx()] })
    const user = userEvent.setup()
    window.history.replaceState(null, "", "/?view=month&month=" + monthKey(today))
    render(<App />)
    await user.click(screen.getAllByRole("button", { name: /Transactions/ })[0])
    expect(await screen.findByText("Marché")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Supprimer la transaction" }))
    expect(screen.queryByText("Marché")).not.toBeInTheDocument()
    await user.click(await screen.findByRole("button", { name: "Annuler" }))
    expect(await screen.findByText("Marché")).toBeInTheDocument()
    expect(state.transactions).toHaveLength(1)
  })

  it("filters transactions with the search field", async () => {
    seed({
      transactions: [
        sampleTx(),
        sampleTx({ id: "tx-b", note: "Essence", categoryId: "transport", amount: 6000 }),
      ],
    })
    const user = userEvent.setup()
    window.history.replaceState(null, "", "/?view=month&month=" + monthKey(today))
    render(<App />)
    await user.click(screen.getAllByRole("button", { name: /Transactions/ })[0])
    const search = await screen.findByPlaceholderText(/Rechercher une note/)
    await user.type(search, "essence")
    expect(screen.getByText("Essence")).toBeInTheDocument()
    expect(screen.queryByText("Marché")).not.toBeInTheDocument()
  })
})

describe("budget editing", () => {
  it("edits a category limit inline", async () => {
    const state = createDefaultState()
    state.settings.onboardingDone = true
    state.transactions = [sampleTx({ amount: 5000 })]
    state.budgets.defaults = { groceries: 10000 }
    localStorage.setItem(STORAGE_KEY, serializeState(state))
    const user = userEvent.setup()
    window.history.replaceState(null, "", "/?view=month&month=" + monthKey(today))
    render(
      <BudgetProvider>
        <PeriodProvider>
          <ToastProvider>
            <BudgetProgress />
          </ToastProvider>
        </PeriodProvider>
      </BudgetProvider>
    )
    const row = screen.getByText("Alimentation").closest("li")
    const edit = within(row).getByRole("button", { name: /100/ })
    await user.click(edit)
    const input = within(row).getByRole("textbox")
    await user.clear(input)
    await user.type(input, "250{Enter}")
    await waitFor(() => expect(within(row).getByRole("button", { name: /250/ })).toBeInTheDocument())
  })
})

describe("month navigation", () => {
  it("shifts the month and updates the URL", async () => {
    const current = monthKey(today)
    const previous = shiftMonthKey(current, -1)
    window.history.replaceState(null, "", `/?view=month&month=${current}`)
    const user = userEvent.setup()
    render(
      <BudgetProvider>
        <PeriodProvider>
          <PeriodSwitcher />
        </PeriodProvider>
      </BudgetProvider>
    )
    await user.click(screen.getByRole("button", { name: "Mois précédent" }))
    await waitFor(() => expect(window.location.search).toContain(`month=${previous}`))
    expect(screen.getByRole("button", { name: "Mois suivant" })).toBeInTheDocument()
  })
})
