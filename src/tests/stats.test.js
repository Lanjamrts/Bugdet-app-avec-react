import { describe, it, expect } from "vitest"
import {
  summarize,
  byCategory,
  byDay,
  dailyHeatmap,
  history,
  savingsRate,
  averageDailySpend,
  topCategories,
  compare,
  projectedMonthSpend,
  filterByPeriod,
  matchesPeriod,
  accountBalances,
  netWorth,
  categoryBreakdown,
  biggestCategoryChange,
  topExpenses,
} from "../lib/stats.js"

const tx = (overrides) => ({
  id: "t1",
  type: "expense",
  amount: 1000,
  categoryId: "groceries",
  note: "x",
  date: "2026-05-10",
  accountId: "acc1",
  createdAt: "2026-05-10T10:00:00Z",
  updatedAt: "2026-05-10T10:00:00Z",
  ...overrides,
})

const transactions = [
  tx({ id: "t1", type: "income", amount: 300000, categoryId: "salary", date: "2026-05-01" }),
  tx({ id: "t2", type: "expense", amount: 120000, categoryId: "housing", date: "2026-05-02" }),
  tx({ id: "t3", type: "expense", amount: 8500, categoryId: "groceries", date: "2026-05-10" }),
  tx({ id: "t4", type: "expense", amount: 8500, categoryId: "groceries", date: "2026-05-11" }),
  tx({ id: "t5", type: "expense", amount: 4500, categoryId: "transport", date: "2026-05-12" }),
  tx({ id: "t6", type: "income", amount: 50000, categoryId: "freelance", date: "2026-05-18" }),
  tx({ id: "t7", type: "expense", amount: 12000, categoryId: "shopping", date: "2026-05-20" }),
  tx({ id: "t8", type: "expense", amount: 30000, categoryId: "housing", date: "2026-04-25" }),
  tx({ id: "t9", type: "transfer", amount: 20000, categoryId: "other", accountId: "acc1", date: "2026-05-05", transferDirection: "out" }),
  tx({ id: "t10", type: "transfer", amount: 20000, categoryId: "other", accountId: "acc2", date: "2026-05-05", transferDirection: "in" }),
]

describe("matchesPeriod / filterByPeriod", () => {
  it("filters by month key", () => {
    const may = filterByPeriod(transactions, { kind: "month", key: "2026-05" })
    expect(may.map((t) => t.id)).toEqual(["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t9", "t10"])
  })
  it("matchesPeriod respects transfers too", () => {
    expect(matchesPeriod(transactions[0], { kind: "month", key: "2026-05" })).toBe(true)
    expect(matchesPeriod(transactions[7], { kind: "month", key: "2026-05" })).toBe(false)
  })
})

describe("summarize", () => {
  it("excludes transfers by default", () => {
    const may = filterByPeriod(transactions, { kind: "month", key: "2026-05" })
    const totals = summarize(may)
    expect(totals.income).toBe(350000)
    expect(totals.expense).toBe(153500)
    expect(totals.balance).toBe(196500)
  })
  it("includes transfers when requested", () => {
    const may = filterByPeriod(transactions, { kind: "month", key: "2026-05" })
    const totals = summarize(may, { includeTransfers: true })
    expect(totals.income).toBe(350000)
    expect(totals.expense).toBe(153500)
  })
})

describe("byCategory", () => {
  it("groups expenses by category", () => {
    const may = filterByPeriod(transactions, { kind: "month", key: "2026-05" })
    expect(byCategory(may, "expense")).toEqual({
      housing: 120000, groceries: 17000, transport: 4500, shopping: 12000,
    })
  })
})

describe("byDay", () => {
  it("aggregates per day ascending", () => {
    const may = filterByPeriod(transactions, { kind: "month", key: "2026-05" })
    const days = byDay(may)
    expect(days[0]).toMatchObject({ date: "2026-05-01", income: 300000, expense: 0, net: 300000 })
    const day10 = days.find((d) => d.date === "2026-05-10")
    expect(day10.expense).toBe(8500)
  })
})

describe("dailyHeatmap", () => {
  it("fills every day of the month with zeros", () => {
    const may = filterByPeriod(transactions, { kind: "month", key: "2026-05" })
    const heat = dailyHeatmap(may, "2026-05")
    expect(heat).toHaveLength(31)
    expect(heat[0]).toMatchObject({ date: "2026-05-01", amount: 0 })
    const d10 = heat.find((d) => d.date === "2026-05-10")
    expect(d10.amount).toBe(8500)
  })
})

describe("history", () => {
  it("returns the last N months ascending", () => {
    const h = history(transactions, { months: 3, endKey: "2026-05" })
    expect(h.map((e) => e.key)).toEqual(["2026-03", "2026-04", "2026-05"])
    expect(h[2].income).toBe(350000)
    expect(h[1].expense).toBe(30000)
  })
})

describe("savingsRate", () => {
  it("is zero when no income", () => {
    expect(savingsRate({ income: 0, expense: 100, balance: -100 })).toBe(0)
  })
  it("computes a percentage", () => {
    expect(savingsRate({ income: 300000, expense: 150000, balance: 150000 })).toBe(50)
  })
})

describe("averageDailySpend", () => {
  it("uses elapsed days for the current month", () => {
    // 2026-05-15 → 15 days, May expense 153500 → 10233
    expect(averageDailySpend(transactions, { kind: "month", key: "2026-05" }, "2026-05-15")).toBe(10233)
  })
  it("uses all days for a past month", () => {
    // April expense 30000 over 30 days → 1000
    expect(averageDailySpend(transactions, { kind: "month", key: "2026-04" }, "2026-05-15")).toBe(1000)
  })
})

describe("topCategories", () => {
  it("ranks descending with percent", () => {
    const may = filterByPeriod(transactions, { kind: "month", key: "2026-05" })
    const top = topCategories(byCategory(may, "expense"), 2)
    expect(top[0].categoryId).toBe("housing")
    expect(top[0].amount).toBe(120000)
  })
})

describe("compare", () => {
  it("computes absolute and percent change", () => {
    const c = compare({ income: 300, expense: 200, balance: 100 }, { income: 200, expense: 100, balance: 100 })
    expect(c.income.absolute).toBe(100)
    expect(c.income.percent).toBe(50)
    expect(c.expense.percent).toBe(100)
    expect(c.balance.percent).toBe(0)
  })
})

describe("projectedMonthSpend", () => {
  it("projects linearly", () => {
    expect(projectedMonthSpend(10000, 10, 30)).toBe(30000)
  })
})

describe("accountBalances / netWorth", () => {
  const accounts = [
    { id: "acc1", openingBalance: 100000 },
    { id: "acc2", openingBalance: 50000 },
  ]
  it("computes balances with transfer legs", () => {
    const may = filterByPeriod(transactions, { kind: "month", key: "2026-05" })
    const balances = accountBalances(accounts, may)
    // acc1: 100000 + 300000 + 50000 (income) - 120000 - 8500 - 8500 - 4500 - 12000 (expense) - 20000 (transfer out)
    expect(balances.acc1).toBe(276500)
    // acc2: 50000 + 20000 transfer in
    expect(balances.acc2).toBe(70000)
  })
  it("net worth excludes archived by default", () => {
    const withArchived = [...accounts, { id: "acc3", openingBalance: 999999, archived: true }]
    expect(netWorth(withArchived, transactions)).toBe(316500)
    expect(netWorth(withArchived, transactions, { includeArchived: true })).toBe(1316499)
  })
})

describe("categoryBreakdown / biggestChange / topExpenses", () => {
  it("breaks down with delta vs previous month", () => {
    const breakdown = categoryBreakdown(transactions, "2026-05", [
      { id: "housing" }, { id: "groceries" },
    ])
    const housing = breakdown.find((b) => b.categoryId === "housing")
    expect(housing.amount).toBe(120000)
    expect(housing.previous).toBe(30000)
    expect(housing.delta).toBe(90000)
  })
  it("biggest change", () => {
    const breakdown = categoryBreakdown(transactions, "2026-05", [
      { id: "housing" }, { id: "groceries" },
    ])
    expect(biggestCategoryChange(breakdown).categoryId).toBe("housing")
  })
  it("top expenses", () => {
    const top = topExpenses(transactions, 3)
    expect(top.map((t) => t.id)).toEqual(["t2", "t8", "t7"])
  })
})
