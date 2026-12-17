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

## Phase 2 — features

- **Period state.** Selected view/month/range lives in the query string (`?view=&month=&from=&to=`) and the active section in the hash (`#/transactions`). No router dependency was added; `history.replaceState` keeps refreshes and shared URLs deterministic.
- **Transfers.** Stored as two linked `transfer` entries with a shared `transferId`; they are excluded from income/expense summaries and included in account balances.
- **Recurring generation.** Occurrences are generated from rules up to today on launch and whenever the month changes. Rules store `lastGeneratedDate`, and generated transactions carry `recurringId`; the generator is idempotent. Creating a recurring transaction from the form links the transaction to the new rule immediately to avoid a duplicate on the next launch. Demo rules set `lastGeneratedDate` to today so the demo never duplicates its own sample entries.
- **Undo.** Single deletes use a 6-second undo toast; blocking confirmation is reserved for bulk delete, goal/category deletion and destructive settings actions.
- **Import.** CSV import parses with header auto-detection, shows a mapping selector per column, a preview, error count and duplicate split before applying. JSON imports are validated, summarised and applied in merge or replace mode.
- **Persistence flush.** In addition to the 250 ms debounce, state is flushed on `pagehide`, `beforeunload` and when the tab becomes hidden so recent changes (including onboarding completion) survive an immediate reload.
- **Charts.** Recharts is only loaded behind lazy routes/components (`Reports` route and `Chart` in Overview) to keep the initial bundle small. Every chart has a table alternative or text summary.
- **Reports route.** Reports is a lazy-loaded section rather than a second app; route-level code splitting keeps the initial bundle lean.

## Phase 3 — design system

- **Palette and tokens.** All colours, spacing, radii, motion and typography are CSS custom properties in `src/styles/tokens.css`. Light background `#F6F4EF`, ink `#1B1A17`, single accent forest green `#2F5D4E`; dark mode is warm charcoal (`#16150F` / `#1E1D18`) with a lighter accessible accent (`#79A892`). Category colours are the 12 low-saturation tones in `schema.js`.
- **Typography.** Fraunces (display serif) and Hanken Grotesk (UI sans) are self-hosted through `@fontsource` latin subsets; money uses tabular numerals and de-emphasised decimals in the hero figure.
- **Layout.** Desktop: 216 px left rail, main column, quiet right context column on Overview. Mobile (≤980 px): sticky top bar, full-width icon+label bottom tabs (horizontally scrollable to reach every section), floating add button and bottom-sheet modals.
- **Styling structure.** `index.css` was removed in favour of `tokens.css`, `base.css`, `layout.css`, `components.css` and `pages.css`. Components use the same global token-based classes; no dead rules from the old blue theme remain.
- **Iconography.** One Lucide icon set with `strokeWidth={1.5}`; no emoji in the UI. Brand mark is a custom SVG glyph and serif wordmark, with matching favicon/PWA icons.
- **Micro-interactions.** Motion is limited to 150–320 ms ease-out transitions, respects `prefers-reduced-motion`, and avoids hover-lift cards.

## Phase 4 — quality and tooling

- **Dependencies added after Phase 1:** `eslint-plugin-jsx-a11y` (installed with `--legacy-peer-deps` because its peer range predates ESLint 10; it works correctly with the flat config), `@playwright/test` for two end-to-end smoke tests (configured to use the system Chrome when available), `@testing-library/dom` (peer required by Testing Library React), and `react-is` (required by Recharts in Vite 8). All are justified by linting/testing requirements; no runtime UI library was added.
- **Test configuration.** Vitest uses its own `vitest.config.js` with automatic JSX runtime and a stub for `virtual:pwa-register/react`; Vite's build config keeps only the app/PWA plugins, avoiding a Vite 8 esbuild/oxc warning.
- **Bundle split.** Lazy `Reports` and lazy `Chart` leave the initial JS around 100 kB gzipped while Recharts and the pie chart load on demand.
- **CI/CD.** GitHub Actions runs install, lint, test and build on pushes/PRs; a second workflow publishes `dist/` to GitHub Pages (relative `base: "./"` makes it work under a project subpath).

## Phase 5 — documentation

- README rewritten with an English main section, a French section, screenshots placeholders, feature list, data model, privacy, backup/restore and shortcuts. `CHANGELOG.md` and this file record the work and judgment calls.

## Post-release verification

- **Reports and period scope.** Reports derives the category breakdown and top expenses from the active period and compares against the equivalent previous period (previous month, previous 3 months, previous year, or prior range of equal length). The heat strip stays anchored to the selected month because it is defined as a monthly calendar view. The 12-month history chart always ends at the selected month.
- **Budgets and wider periods.** Budget limits are monthly by definition, so budget progress always uses the selected anchor month's transactions and limits, even when the header shows last 3 months, a year or a custom range.
- **Named savings-goal pace.** Contributions with unparseable dates are excluded from both the total and the date span, so corrupt entries cannot distort the estimate.
- **Test stability.** `maxWorkers` is capped at 4 and the per-test timeout raised to 30 s; component tests spin up several jsdom environments and were occasionally starved on busy machines.
- **Known limitations.** Lighthouse scores were not measured in this environment; the build was verified with zero lint errors, 179 passing tests, ~98% line / 85% branch coverage on the data layer and reducer, a ~101 kB gzipped initial JS bundle, and the two Playwright smoke tests passing. Demo data uses a small fixed set of recurring templates relative to the current month. CSV import exposes mapping and duplicates but not per-field transformations.

## Phase 6 — refinement pass

### Task 1 — explicit theme experience

- **Default theme.** New profiles and legacy migrations without a saved theme default to `light` (`schema.js`, `index.html`, `theme.js`). Existing saved `light`/`dark`/`system` values are preserved by `validateSettings` and the pre-paint script.
- **Theme pipeline.** `src/lib/theme.js` owns resolution and document application (`data-theme`, inline `color-scheme`, single `meta[name="theme-color"]`). `useAppliedTheme` attaches a `matchMedia("(prefers-color-scheme: dark)")` listener only while the preference is `system` and removes it when an explicit theme is chosen. The inline script in `index.html` performs the same resolution before first paint and updates the meta tag to avoid a flash.
- **Control.** `ThemeControl` is a real `radiogroup` (Light / Dark / System) with roving tabindex and arrow/Home/End navigation. It is used in the header (compact, icons + desktop labels, mobile tooltips) and full-width with labels in Settings and onboarding. The header shortcut help button now uses a keyboard icon instead of an empty-looking circle.
- **Light theme contrast.** The light muted token was darkened to `#665f52`, warning to `#7d5818` and control borders (`--border-strong`) to `#8a8476`; dark muted and control borders were lifted to `#9a9487` / `#757062`. Dedicated toast tokens (`--toast-bg`, `--toast-text`, `--toast-action`) replace the low-contrast accent-on-ink combination. Decorative `--border` hairlines remain intentionally subtle and are kept at a visible non-WCAG threshold; interactive outlines and focus rings use `--border-strong`/`--accent` and meet 3:1. Disabled controls no longer use `opacity: 0.5`; they use the contrast-checked muted token on `--surface-2`. A token-driven WCAG contrast test enforces these pairs for both themes.
- **Icon safety net.** `Icon` exports the full `ICONS` map and accepts kebab-case aliases (`circle-plus`). A test scans source files for referenced icon names and fails if any is missing, and renders every icon to confirm an SVG is produced.

### Task 2 — bug fixes and visual refinement

- **Update prompt.** `UpdatePrompt` distinguishes the offline-ready notification from a waiting service worker. Fresh profiles only show the offline-ready toast; the refresh action appears only when `needRefresh` is true, and dismissal/reload behavior is covered by component tests.
- **Budgets.** The total-budget row gains an inline editor plus explicit under / warning / reached-over states and a clear set-total action when no limit exists. Empty-state copy distinguishes no transactions from no spending in the chart, and category/default-budget layouts handle long names and narrow grids without overflow.
- **Reports.** Category breakdown and top expenses use the selected period, with direct slice labels and gap handling on the donut chart (text and legend/table alternatives remain). The monthly spend view is an interactive calendar heatmap with four intensity levels, today outline, focusable tooltips and an accessible table fallback.
- **Navigation.** Mobile uses five primary tabs (Overview, Transactions, Budgets, Reports, More); accounts, categories, goals, recurring rules and settings live in an accessible More sheet. The desktop header keeps the brand in the rail, period controls between rail and actions, and a dedicated language control whose radiogroup supports arrow keys and persists FR/EN.
- **Month selection.** `MonthPicker` is a focus-trapped dialog with localised month names, year stepping, keyboard navigation, Escape/outside-click close and focus restoration; selection stays URL-persisted. Mobile period fallback options use compact labels so the select does not overflow.
- **Palette and charts.** Category colours use a warm 12-tone palette validated for separation and contrast, with semantic tests ensuring income/expense meaning never relies on colour alone. Donut percentage labels avoid overlaps and close gaps.
- **Visual QA.** Pages were checked at 1360×900 and 390×844 in both themes. Defects fixed from those passes: default-budget grid widened and long names ellipsised; mobile transaction date column hidden; mobile search made full-width; Reports numeric cells kept on one line; compact mobile period labels.
- **Regression coverage.** Added tests for the palette, month picker, spend calendar, donut labels, update prompt, header language control and period fallback; Task 2 passed lint, 231 Vitest tests, build and the two original e2e smoke tests before commit `e69cfe9`.

### Task 3 — install, CI and end-to-end hardening

- **Install.** Added `.npmrc` with `legacy-peer-deps=true` so a plain `npm ci` resolves the jsx-a11y/ESLint 10 peer range without flags. Verified from a clean install; production dependency audit reports zero vulnerabilities (full dev-toolchain audit still reports inherited advisories).
- **CI.** CI and Pages deploy workflows now call plain `npm ci`; CI runs lint, coverage, build, `npx playwright install --with-deps chromium` and the Playwright suite.
- **Coverage thresholds.** Raised to 95% statements/lines/functions and 85% branches for the configured include (`src/lib/**` and `src/store/reducer.js`), matching achieved 98.08% statements/lines, 97.39% functions and 85.57% branches. Scope stays on the pure data layer and reducer; expanding to every context/provider module would need dedicated hook tests (all-store exploration measured ~93.89% statements).
- **E2E expansion.** Added flows for total-budget editing, goal creation/contribution, English locale plus month-picker year selection and URL persistence, and mobile five-tab/More-sheet navigation. Five Playwright tests pass with system Chrome under `npm run test:e2e`.
- Committed at `e5762e2`; lint, coverage, build and all five e2e tests passed before commit.

### Task 4 — final polish and documentation

- **Lighthouse.** Ran Lighthouse 12 (mobile emulation) against the production preview on a fresh onboarding load. Initial run scored Performance 95, Accessibility 100, Best Practices 100, SEO 91 because `robots.txt` was missing. Added `public/robots.txt`, rebuilt and re-ran: final category scores are Performance 95, Accessibility 100, Best Practices 100, SEO 100. Across the two runs LCP stayed at 2.1–2.2 s, TBT 110–160 ms, CLS 0.002 and Speed Index 2.0–2.2 s.
- **Screenshots and docs.** Replaced README placeholders with real 1360×900 captures (`docs/screenshots/overview-light.png`, `reports-dark.png`), documented features, QA scope, test counts, bundle size and Lighthouse scores, and updated `CHANGELOG.md` for 1.0.2.
- **Bundle.** Initial JS is ~104.84 kB gzip; Reports and the Recharts/donut chunk (~89.67 kB gzip) remain lazy-loaded, keeping first load under the ~150 kB budget. `src/index.css` and old blue theme rules remain removed; no comments/console logs added.
- **Known reporting limits.** Lighthouse measures the fresh-profile onboarding screen rather than a seeded dashboard, and does not include a PWA/installability audit category. Screenshot and keyboard QA are manual/component-test enforced rather than pixel-diff snapshots; CSV import still exposes mapping and duplicate detection without per-field transforms.

