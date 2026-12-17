import { describe, it, expect } from "vitest"
import { generateDemoData } from "../data/demo.js"
import { budgetStatus, byCategory, filterByPeriod } from "../lib/stats.js"
import { monthKey } from "../lib/dates.js"
import { DEFAULT_CATEGORIES } from "../lib/schema.js"

describe("demo dataset", () => {
  it("demonstrates every budget state with realistic, non-identical limits", () => {
    const now = new Date(2026, 11, 17)
    const demo = generateDemoData({ now })
    const month = monthKey(now)
    const spent = byCategory(filterByPeriod(demo.transactions, { kind: "month", key: month }))
    const states = new Set()
    for (const category of DEFAULT_CATEGORIES.filter((item) => item.type === "expense")) {
      const limit = demo.budgets.defaults[category.id] ?? null
      states.add(budgetStatus(spent[category.id] || 0, limit).state)
    }
    expect(states).toEqual(new Set(["under", "warning", "reached", "over", "no-limit"]))
    expect(demo.budgets.defaults.housing).not.toBe(spent.housing)
    expect(budgetStatus(spent.housing, demo.budgets.defaults.housing).state).toBe("warning")
  })
})
