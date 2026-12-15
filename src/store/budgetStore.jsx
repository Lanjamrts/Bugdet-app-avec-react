/**
 * Budget store: reducer + Context, debounced persistence, cross-tab sync,
 * theme application and action creators.
 */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react"
import { reducer, ACTIONS, createInitialStoreState } from "./reducer.js"
import {
  loadState,
  saveState,
  isStorageAvailable,
  STORAGE_KEY,
} from "../lib/schema.js"
import { setLocale } from "../lib/i18n.js"
import { createId } from "../lib/id.js"
import { todayLocal } from "../lib/dates.js"
import { generateOccurrences } from "../lib/recurring.js"
import { generateDemoData } from "../data/demo.js"

const BudgetContext = createContext(null)

/**
 * @returns {Storage|null}
 */
function defaultStorage() {
  try {
    return globalThis.localStorage || null
  } catch {
    return null
  }
}

/**
 * @returns {import("./reducer.js").StoreState}
 */
function initStore() {
  const available = isStorageAvailable()
  const loaded = loadState()
  return {
    ...createInitialStoreState(),
    data: loaded.state,
    hydrated: true,
    storageAvailable: available,
    storageError: available ? null : "storage-unavailable",
  }
}

/**
 * Build action creators. Ids and timestamps are generated here, never in the
 * reducer, which keeps the reducer pure.
 * @param {(action: {type: string, payload?: object}) => void} dispatch
 */
function buildActions(dispatch) {
  const nowIso = () => new Date().toISOString()

  return {
    updateSettings(patch) {
      dispatch({ type: ACTIONS.UPDATE_SETTINGS, payload: { patch } })
    },
    setStorageError(error) {
      dispatch({ type: ACTIONS.SET_STORAGE_ERROR, payload: { error } })
    },
    completeOnboarding({ locale, currency, demo = false }) {
      const generated = demo
        ? generateDemoData({ currency, now: new Date() })
        : null
      dispatch({
        type: ACTIONS.COMPLETE_ONBOARDING,
        payload: { locale, currency, demo: generated },
      })
    },
    addTransaction(input) {
      const timestamp = nowIso()
      dispatch({
        type: ACTIONS.ADD_TRANSACTION,
        payload: {
          transaction: {
            id: createId("tx"),
            type: input.type,
            amount: input.amount,
            categoryId: input.categoryId,
            accountId: input.accountId,
            note: input.note || "",
            date: input.date,
            createdAt: timestamp,
            updatedAt: timestamp,
            ...(input.recurringId ? { recurringId: input.recurringId } : {}),
          },
        },
      })
    },
    addTransfer({ fromAccountId, toAccountId, amount, date, note = "" }) {
      const timestamp = nowIso()
      const transferId = createId("tr")
      dispatch({
        type: ACTIONS.ADD_TRANSACTIONS,
        payload: {
          transactions: [
            {
              id: createId("tx"), type: "transfer", amount, categoryId: "other",
              accountId: fromAccountId, note, date, createdAt: timestamp,
              updatedAt: timestamp, transferId, transferDirection: "out",
            },
            {
              id: createId("tx"), type: "transfer", amount, categoryId: "other",
              accountId: toAccountId, note, date, createdAt: timestamp,
              updatedAt: timestamp, transferId, transferDirection: "in",
            },
          ],
        },
      })
    },
    updateTransaction(id, patch) {
      dispatch({ type: ACTIONS.UPDATE_TRANSACTION, payload: { id, patch: { ...patch, updatedAt: nowIso() } } })
    },
    deleteTransaction(id) {
      dispatch({ type: ACTIONS.DELETE_TRANSACTION, payload: { id } })
    },
    restoreLastDeleted() {
      dispatch({ type: ACTIONS.RESTORE_LAST_DELETED })
    },
    bulkDelete(ids) {
      dispatch({ type: ACTIONS.BULK_DELETE, payload: { ids } })
    },
    bulkCategory(ids, categoryId) {
      dispatch({ type: ACTIONS.BULK_CATEGORY, payload: { ids, categoryId } })
    },
    addCategory(input) {
      dispatch({
        type: ACTIONS.ADD_CATEGORY,
        payload: { category: { id: createId("cat"), archived: false, ...input } },
      })
    },
    updateCategory(id, patch) {
      dispatch({ type: ACTIONS.UPDATE_CATEGORY, payload: { id, patch } })
    },
    moveCategory(id, direction) {
      dispatch({ type: ACTIONS.MOVE_CATEGORY, payload: { id, direction } })
    },
    archiveCategory(id, archived) {
      dispatch({ type: ACTIONS.ARCHIVE_CATEGORY, payload: { id, archived } })
    },
    deleteCategory(id, reassignTo) {
      dispatch({ type: ACTIONS.DELETE_CATEGORY, payload: { id, reassignTo } })
    },
    setBudget(categoryId, limit, month = null) {
      dispatch({ type: ACTIONS.SET_BUDGET, payload: { categoryId, limit, month } })
    },
    setTotalBudget(limit, month = null) {
      dispatch({ type: ACTIONS.SET_TOTAL_BUDGET, payload: { limit, month } })
    },
    copyBudgets(fromMonth, toMonth) {
      dispatch({ type: ACTIONS.COPY_BUDGETS, payload: { fromMonth, toMonth } })
    },
    addAccount(input) {
      dispatch({
        type: ACTIONS.ADD_ACCOUNT,
        payload: { account: { id: createId("acc"), archived: false, ...input } },
      })
    },
    updateAccount(id, patch) {
      dispatch({ type: ACTIONS.UPDATE_ACCOUNT, payload: { id, patch } })
    },
    archiveAccount(id, archived) {
      dispatch({ type: ACTIONS.ARCHIVE_ACCOUNT, payload: { id, archived } })
    },
    addGoal(input) {
      dispatch({
        type: ACTIONS.ADD_GOAL,
        payload: {
          goal: {
            id: createId("goal"),
            saved: 0,
            contributions: [],
            ...input,
          },
        },
      })
    },
    updateGoal(id, patch) {
      dispatch({ type: ACTIONS.UPDATE_GOAL, payload: { id, patch } })
    },
    deleteGoal(id) {
      dispatch({ type: ACTIONS.DELETE_GOAL, payload: { id } })
    },
    contributeGoal(id, amount, direction) {
      dispatch({
        type: direction === "withdraw" ? ACTIONS.WITHDRAW_GOAL : ACTIONS.CONTRIBUTE_GOAL,
        payload: {
          id,
          amount,
          contribution: { id: createId("contrib"), amount: direction === "withdraw" ? -amount : amount, date: todayLocal() },
        },
      })
    },
    addRecurring(input) {
      dispatch({
        type: ACTIONS.ADD_RECURRING,
        payload: { rule: { id: input.id || createId("rec"), ...input } },
      })
    },
    updateRecurring(id, patch) {
      dispatch({ type: ACTIONS.UPDATE_RECURRING, payload: { id, patch } })
    },
    deleteRecurring(id) {
      dispatch({ type: ACTIONS.DELETE_RECURRING, payload: { id } })
    },
    generateRecurring(now = new Date(), { recurring, transactions }) {
      const through = todayLocal(now)
      const existing = new Set(
        transactions.filter((tx) => tx.recurringId).map((tx) => `${tx.recurringId}:${tx.date}`)
      )
      const generated = []
      for (const rule of recurring) {
        const dates = generateOccurrences(rule, through)
        const fresh = dates.filter((date) => !existing.has(`${rule.id}:${date}`))
        if (!fresh.length) continue
        const timestamp = nowIso()
        for (const date of fresh) {
          generated.push({
            id: createId("tx"),
            type: rule.type,
            amount: rule.amount,
            categoryId: rule.categoryId,
            accountId: rule.accountId,
            note: rule.note,
            date,
            createdAt: timestamp,
            updatedAt: timestamp,
            recurringId: rule.id,
          })
        }
        dispatch({
          type: ACTIONS.MARK_GENERATED,
          payload: { id: rule.id, date: dates[dates.length - 1] },
        })
      }
      if (generated.length) dispatch({ type: ACTIONS.ADD_TRANSACTIONS, payload: { transactions: generated } })
      return generated.length
    },
    loadDemo(currency) {
      dispatch({ type: ACTIONS.LOAD_DEMO, payload: { demo: generateDemoData({ currency, now: new Date() }) } })
    },
    clearAll() {
      dispatch({ type: ACTIONS.CLEAR_ALL })
    },
    importState(data, mode) {
      dispatch({ type: ACTIONS.IMPORT_STATE, payload: { data, mode } })
    },
    hydrate(data) {
      dispatch({ type: ACTIONS.HYDRATE, payload: { data } })
    },
  }
}

/**
 * Provider for the budget store.
 * @param {{children: import("react").ReactNode, storage?: Storage|null}} props
 */
export function BudgetProvider({ children, storage }) {
  const activeStorage = storage === undefined ? defaultStorage() : storage
  const [state, dispatch] = useReducer(reducer, undefined, initStore)
  const skipPersist = useRef(false)
  const firstPersist = useRef(true)
  const latestData = useRef(state.data)

  useEffect(() => {
    latestData.current = state.data
  }, [state.data])

  useEffect(() => {
    setLocale(state.data.settings.locale)
  }, [state.data.settings.locale])

  useEffect(() => {
    if (firstPersist.current) {
      firstPersist.current = false
      return
    }
    if (skipPersist.current) {
      skipPersist.current = false
      return
    }
    if (!state.storageAvailable || !activeStorage) return
    const timer = setTimeout(() => {
      const result = saveState(state.data, activeStorage)
      dispatch({ type: ACTIONS.SET_STORAGE_ERROR, payload: { error: result.ok ? null : result.error } })
    }, 250)
    return () => clearTimeout(timer)
  }, [state.data, state.storageAvailable, activeStorage])

  useEffect(() => {
    if (!activeStorage || !state.storageAvailable) return undefined
    const flush = () => saveState(latestData.current, activeStorage)
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush()
    }
    globalThis.addEventListener?.("pagehide", flush)
    globalThis.addEventListener?.("beforeunload", flush)
    document.addEventListener?.("visibilitychange", onVisibility)
    return () => {
      globalThis.removeEventListener?.("pagehide", flush)
      globalThis.removeEventListener?.("beforeunload", flush)
      document.removeEventListener?.("visibilitychange", onVisibility)
    }
  }, [activeStorage, state.storageAvailable])

  useEffect(() => {
    if (!activeStorage) return undefined
    const onStorage = (event) => {
      if (event.key !== STORAGE_KEY || event.storageArea !== activeStorage) return
      const loaded = loadState(activeStorage)
      skipPersist.current = true
      dispatch({ type: ACTIONS.HYDRATE, payload: { data: loaded.state } })
    }
    globalThis.addEventListener?.("storage", onStorage)
    return () => globalThis.removeEventListener?.("storage", onStorage)
  }, [activeStorage])

  useEffect(() => {
    const setting = state.data.settings.theme
    const media = globalThis.matchMedia?.("(prefers-color-scheme: dark)")
    const apply = () => {
      const dark = setting === "dark" || (setting === "system" && Boolean(media?.matches))
      document.documentElement.dataset.theme = dark ? "dark" : "light"
    }
    apply()
    if (setting === "system" && media?.addEventListener) {
      media.addEventListener("change", apply)
      return () => media.removeEventListener("change", apply)
    }
    return undefined
  }, [state.data.settings.theme])

  const actions = useMemo(() => buildActions(dispatch), [dispatch])
  const value = useMemo(
    () => ({ state, dispatch, actions, data: state.data }),
    [state, actions]
  )
  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>
}

/**
 * Full store access.
 * @returns {{state: import("./reducer.js").StoreState, data: import("./schema.js").BudgetStateRoot, actions: object, dispatch: Function}}
 */
export function useBudgetStore() {
  const context = useContext(BudgetContext)
  if (!context) throw new Error("useBudgetStore must be used inside BudgetProvider")
  return context
}

/** @returns {import("./schema.js").Transaction[]} */
export function useTransactions() { return useBudgetStore().data.transactions }
/** @returns {import("./schema.js").Category[]} */
export function useCategories() { return useBudgetStore().data.categories }
/** @returns {import("./schema.js").Account[]} */
export function useAccounts() { return useBudgetStore().data.accounts }
/** @returns {import("./schema.js").BudgetStateRoot["budgets"]} */
export function useBudgets() { return useBudgetStore().data.budgets }
/** @returns {import("./schema.js").Goal[]} */
export function useGoals() { return useBudgetStore().data.goals }
/** @returns {import("./schema.js").RecurringRule[]} */
export function useRecurring() { return useBudgetStore().data.recurring }
/** @returns {import("./schema.js").Settings} */
export function useSettings() { return useBudgetStore().data.settings }
/** @returns {{storageError: string|null, storageAvailable: boolean}} */
export function useStorageStatus() {
  const { state } = useBudgetStore()
  return { storageError: state.storageError, storageAvailable: state.storageAvailable }
}

export { ACTIONS }
