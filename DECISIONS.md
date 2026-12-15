# Decisions

This file records every judgment call made while building the app. Entries are
added as work progresses so the reasoning stays close to the code.

## Phase 1 — foundations and data layer

- **Brand / identity.** The product is called **Marge** (a French word for
  "margin"), rendered as a serif wordmark with a small custom geometric glyph.
  Chosen to feel like a small design-studio product rather than a generic
  dashboard.
- **Accent colour.** A single restrained forest green (`#2F5D4E`) is the only
  accent. Warm off-white paper (`#F6F4EF`) in light mode, warm charcoal in dark
  mode. Income/expense use muted semantic colours and are never colour-only.
- **Money.** *All* amounts are integer minor units. Decimal places come from
  `Intl.NumberFormat(...).resolvedOptions().maximumFractionDigits`, with an
  explicit fallback set that treats MGA and JPY as 0-decimal. User input accepts
  both `,` and `.` as decimal mark, spaces/nbsp/apostrophes as thousands
  separators, and is rounded with string arithmetic (so `1.005` → `101`, not
  `100`).
- **Transfers.** Modelled as two linked entries with `type: "transfer"` and a
  `transferDirection` of `in`/`out` sharing a `transferId`. They are excluded
  from income/expense statistics by default but included in per-account
  balances. This extends the three-type transaction model in the spec and is
  the cleanest way to keep a double-entry transfer without inflating totals.
- **Dates.** Stored as `YYYY-MM-DD` strings and always parsed into **local**
  time by reading components manually. Month arithmetic clamps the day to the
  target month (31 Jan + 1 month = 28/29 Feb), so no UTC/DST boundary bugs.
- **Storage.** One versioned key `budget-state-v1`, written in a single
  debounced (250 ms) `try/catch` effect. Cross-tab sync uses the `storage`
  event. Legacy keys (`budget-transactions`, `budget-limits`, `budget-theme`)
  are **never deleted**; they are copied verbatim to `budget-legacy-backup`
  before migration. Migration converts floats to minor units, maps legacy
  category ids to the new set, and infers income categories from the note
  (`Salaire` → salary, `Freelance` → freelance).
- **Validation.** Every value read from storage passes through `validateState`.
  Malformed transactions are dropped; broken category/account references and
  invalid settings are repaired to safe defaults. The app never crashes on bad
  storage.
- **State architecture.** `useReducer` + Context. The reducer is pure; all ids
  and timestamps are created by action creators. Focused selector hooks keep
  components from subscribing to more state than they need.
- **Onboarding.** First launch chooses language and currency from a small
  curated set (EUR, USD, GBP, CHF, MGA) and offers demo data. Changing currency
  never converts existing amounts. Demo data is generated relative to the
  **current** local month, never hard-coded to a date.
- **i18n.** A lightweight in-house dictionary (no `react-i18next`) with FR/EN
  objects, `Intl.PluralRules` for plurals and `Intl` for dates/numbers.
  `document.documentElement.lang` is updated on locale change. Default names
  for built-in categories/accounts are stored with both `name` and `nameKey`.
- **Testing.** Vitest + jsdom. Coverage thresholds are 85% for lines,
  statements, functions **and** branches on `src/lib/**` and the reducer;
  achieved coverage is ~98% lines and ~85% branches. ESLint's `react-refresh`
  rule was removed because the store and hooks intentionally share a module
  with the provider (it is a dev-only Fast Refresh rule, not a correctness
  rule). `eslint-plugin-jsx-a11y` could not be added yet: its 6.x line peers
  ESLint ≤ 9, while this project uses ESLint 10; it is deferred to Phase 4 with
  a compatible version or an equivalent rule set.
- **Dependencies added in Phase 1:** Vitest, Testing Library (React,
  jest-dom, user-event), jsdom and `@vitest/coverage-v8` for the test layer;
  Prettier for formatting; `lucide-react` as the single stroke-1.5 icon set.
  `@types/react` / `@types/react-dom` were removed (unused in a JS project).
