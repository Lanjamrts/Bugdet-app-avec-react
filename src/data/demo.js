/**
 * Demo data generator. Nothing is hard-coded to a calendar month: every date
 * is derived from the current local date so the demo always looks alive.
 */
import { createId } from "../lib/id.js"
import { toMinor } from "../lib/money.js"
import { addMonths, monthKey, daysInMonthKey } from "../lib/dates.js"

/**
 * Small deterministic PRNG so demo amounts are varied but reproducible.
 * @param {number} seed
 * @returns {() => number}
 */
function mulberry32(seed) {
  let value = seed >>> 0
  return () => {
    value += 0x6d2b79f5
    let result = value
    result = Math.imul(result ^ (result >>> 15), result | 1)
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61)
    return ((result ^ (result >>> 14)) >>> 0) / 4_294_967_296
  }
}

/**
 * Build a `YYYY-MM-DD` date inside a given month, clamped to its length.
 * @param {string} key month key.
 * @param {number} day
 * @returns {string}
 */
function dateInMonth(key, day) {
  return `${key}-${String(Math.min(day, daysInMonthKey(key))).padStart(2, "0")}`
}

/**
 * Generate a realistic demo dataset anchored on the current month.
 * @param {{currency?: string, now?: Date, seed?: number}} [options]
 * @returns {{transactions: import("../lib/schema.js").Transaction[], budgets: import("../lib/schema.js").BudgetStateRoot["budgets"], goals: import("../lib/schema.js").Goal[], recurring: import("../lib/schema.js").RecurringRule[]}}
 */
export function generateDemoData({ currency = "EUR", now = new Date(), seed = 7 } = {}) {
  const random = mulberry32(seed)
  const todayKey = monthKey(now)
  const amount = (value) => toMinor(value, currency)
  const transactions = []
  const currentDay = now.getDate()
  const todayDate = dateInMonth(todayKey, currentDay)

  const push = (type, categoryId, note, date, major) => {
    transactions.push({
      id: createId("tx"),
      type,
      amount: amount(major),
      categoryId,
      note,
      date,
      accountId: "account-default",
      createdAt: `${date}T09:00:00.000Z`,
      updatedAt: `${date}T09:00:00.000Z`,
    })
  }

  for (let offset = 5; offset >= 0; offset -= 1) {
    const key = monthKey(addMonths(now, -offset))
    const isCurrent = key === todayKey
    const lastDay = isCurrent ? currentDay : daysInMonthKey(key)

    push("income", "salary", "Salaire", dateInMonth(key, 1), 2980 + Math.round(random() * 120))

    if (lastDay >= 3) push("expense", "housing", "Loyer", dateInMonth(key, 3), 980)
    if (lastDay >= 5) push("expense", "bills", "Électricité & internet", dateInMonth(key, 5), 82 + random() * 28)
    if (lastDay >= 6) push("expense", "subscriptions", "Abonnements", dateInMonth(key, 6), 34.9)
    if (lastDay >= 8) push("expense", "transport", "Carburant", dateInMonth(key, 8), 42 + random() * 26)
    if (lastDay >= 10) push("expense", "groceries", "Courses", dateInMonth(key, 10), 58 + random() * 46)
    if (lastDay >= 14) push("expense", "leisure", "Sortie", dateInMonth(key, 14), 24 + random() * 40)
    if (lastDay >= 17) push("expense", "groceries", "Courses", dateInMonth(key, 17), 44 + random() * 38)
    if (lastDay >= 21) push("expense", "shopping", "Achats divers", dateInMonth(key, 21), 35 + random() * 70)
    if (lastDay >= 24) push("expense", "health", "Pharmacie", dateInMonth(key, 24), 18 + random() * 22)

    if (offset % 2 === 1 && lastDay >= 12) {
      push("income", "freelance", "Mission freelance", dateInMonth(key, 12), 240 + random() * 260)
    }
    if (offset === 2 && lastDay >= 19) {
      push("expense", "education", "Livre", dateInMonth(key, 19), 29.9)
    }
  }

  transactions.sort((a, b) => b.date.localeCompare(a.date) || a.createdAt.localeCompare(b.createdAt))

  const budgets = {
    defaults: {
      housing: amount(980),
      groceries: amount(320),
      transport: amount(120),
      bills: amount(130),
      subscriptions: amount(40),
      leisure: amount(120),
      shopping: amount(150),
      health: amount(60),
    },
    byMonth: {},
    total: { default: null, byMonth: {} },
  }

  const saved = amount(640)
  const goals = [
    {
      id: createId("goal"),
      name: "Fonds de sécurité",
      target: amount(3000),
      saved,
      color: "#4F7A6A",
      contributions: [
        { id: createId("contrib"), amount: amount(200), date: dateInMonth(todayKey, Math.max(1, currentDay - 20)) },
        { id: createId("contrib"), amount: amount(240), date: dateInMonth(todayKey, Math.max(1, currentDay - 10)) },
        { id: createId("contrib"), amount: amount(200), date: dateInMonth(todayKey, Math.max(1, currentDay - 3)) },
      ],
    },
  ]

  const recurring = [
    {
      id: createId("rec"),
      type: "income",
      amount: amount(2980),
      categoryId: "salary",
      accountId: "account-default",
      note: "Salaire",
      frequency: "monthly",
      startDate: dateInMonth(todayKey, 1),
      lastGeneratedDate: todayDate,
    },
    {
      id: createId("rec"),
      type: "expense",
      amount: amount(34.9),
      categoryId: "subscriptions",
      accountId: "account-default",
      note: "Abonnements",
      frequency: "monthly",
      startDate: dateInMonth(todayKey, 6),
      lastGeneratedDate: todayDate,
    },
  ]

  return { transactions, budgets, goals, recurring }
}
