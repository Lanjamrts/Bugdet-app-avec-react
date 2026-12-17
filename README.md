# Marge — personal budget tracker

Marge is a calm, private, offline-first personal finance app built with React and Vite.
All data stays in the browser: there is no account, no server and no telemetry.

![Marge overview (light)](docs/screenshots/overview-light.png)
![Marge reports (dark)](docs/screenshots/reports-dark.png)

> Captured at 1360×900 in the production build: overview in light mode and reports in dark mode.

## Features

- **Onboarding**: choice of language (FR/EN) and ISO currency, optional demo data anchored on the current month.
- **Themes & language**: explicit Light / Dark / System theme radiogroups (default light, persisted, no flash) and a keyboard-accessible FR/EN control in the header.
- **Period navigation**: month switcher, « Today », accessible month-picker dialog, last 3 months, this year and custom ranges — persisted in the URL.
- **Transactions**: add, edit, duplicate, delete with undo toast, bulk select/delete/reassign, search, type/category/account/amount/date filters, sorting, pagination, transfers between accounts, recurring toggle.
- **Categories**: separate income and expense categories, create, rename, recolor, re-icon, reorder with keyboard controls, archive and reassign before deletion.
- **Budgets**: per-category and total monthly limits (inline editor with clear states), defaults carried forward, copy from last month, projected month-end spend, explicit under / warning / over states with colour + icon + text.
- **Accounts & net worth**: cash, bank, mobile money, savings and card accounts with opening balances; transfers never count as income or expense.
- **Savings goals**: contribution/withdrawal history, progress ring, estimated completion date, completion badge.
- **Recurring rules**: weekly/monthly/yearly idempotent generation on launch, upcoming 30-day list.
- **Reports**: 12-month income/expense history, net savings line, category breakdown with previous-period delta, monthly spend calendar heatmap with tooltips and a table alternative, top expenses, average daily spend, biggest category change, chart/table toggles, accessible donut labels and gaps.
- **Data portability**: CSV export/import with column mapping and duplicate detection (RFC 4180, BOM, injection protection), full JSON backup with merge/replace and preview.
- **Settings**: language, searchable currency list, first day of week, CSV separator, system/light/dark theme, storage usage, demo data, reset.
- **PWA**: installable, offline-capable service worker, update prompt only when a waiting worker is ready, offline-ready toast.
- **Accessibility & keyboard**: skip link, focus-visible styles, focus-trapped dialogs, live regions, labels and described errors, reduced motion support; shortcuts `N`, `/`, `←`, `→`, `G` then `R/T/B/S/O/G/A/C`, `?`.

## Tech stack

React 19 · Vite 8 · Recharts 3 · Lucide icons · Fontsource (Fraunces + Hanken Grotesk) · vite-plugin-pwa · Vitest + Testing Library · Playwright · ESLint 10 + jsx-a11y · Prettier.

No TypeScript: the code is plain JavaScript with JSDoc typedefs for the main data shapes.

## Getting started

```bash
npm ci               # reproducible install; .npmrc enables legacy peer resolution
npm run dev          # local development server
npm run lint         # ESLint (react-hooks + jsx-a11y)
npm test             # Vitest unit and component tests
npm run test:coverage # Vitest with coverage thresholds
npm run test:e2e     # Playwright smoke tests (system Chrome, or `npx playwright install chromium`)
npm run build        # production build in dist/
npm run preview      # serve the production build
npm run format       # Prettier
```

## Quality

- **Unit & component tests**: 231 Vitest tests across 22 files. Coverage thresholds are 95% statements/lines/functions and 85% branches for `src/lib/**` and the reducer; current coverage is ~98% statements/lines, ~97% functions and ~86% branches.
- **End-to-end**: 5 Playwright flows cover onboarding, transaction CRUD, period controls, theme persistence, export, total-budget editing, goal contributions, English month picker and mobile More-sheet navigation.
- **Lighthouse mobile** (production build, fresh onboarding load, simulated mobile): Performance **95**, Accessibility **100**, Best Practices **100**, SEO **100**.
- **Bundle**: initial JS ~105 kB gzip; Reports/Recharts and the donut chart load lazily on demand.

## Project structure

```
src/
  lib/        pure, tested modules: money, dates, csv, portability, stats, schema, goals, recurring, i18n, theme
  store/      reducer, BudgetProvider, period and navigation stores, i18n context
  components/ summaries, charts, forms, period switcher, theme/language controls, PWA prompt
  pages/      Overview, Transactions, Budgets, Goals, Accounts, Categories, Recurring, Reports, Settings
  ui/         internal UI kit (Button, Input, MoneyInput, Select, Modal, Toast, …)
  styles/     tokens.css, base.css, layout.css, components.css, pages.css
  data/       current-month demo data generator
  tests/      Vitest unit and component tests
e2e/          Playwright end-to-end flows
docs/         screenshot assets used by this README
public/       manifest icons, favicon, robots.txt
```

## Data model

- **Transaction** `{ id, type: "income"|"expense"|"transfer", amount (integer minor units), categoryId, note, date (YYYY-MM-DD, local), accountId, createdAt, updatedAt, recurringId?, transferId?, transferDirection? }`
- **Category** `{ id, name, nameKey?, icon, color, type, archived, order }`
- **Budget** `{ defaults, byMonth, total }` — limits are minor units, `0`/`null` mean no limit
- **Account** `{ id, name, nameKey?, type, openingBalance, currency?, archived }`
- **Goal** `{ id, name, target, saved, deadline?, color, contributions[] }`
- **RecurringRule** `{ id, type, amount, categoryId, accountId, note, frequency, startDate, endDate?, lastGeneratedDate? }`
- **Settings** `{ locale, currency, firstDayOfWeek, csvSeparator, theme, onboardingDone }`

All amounts are integer minor units and all dates are local `YYYY-MM-DD` strings, avoiding floating-point and UTC month-boundary bugs.

## Privacy

Marge runs entirely in your browser. Data is stored in `localStorage` under `budget-state-v1`. Legacy keys (`budget-transactions`, `budget-limits`, `budget-theme`) are migrated and backed up under `budget-legacy-backup` before anything is replaced. Nothing is sent to a server.

## Backup and restore

- **Backup**: Settings → « Full JSON backup » downloads the complete state.
- **Restore**: Settings → import a JSON backup, review the summary, then choose **Merge** or **Replace**.
- **CSV**: Settings → export CSV (current data) or import CSV with column mapping, preview and duplicate detection.
- **Clear all data**: Settings → « Clear all data » (confirmation required); onboarding restarts.

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| `N` | New transaction |
| `/` | Focus transaction search |
| `←` / `→` | Previous / next month |
| `G` then `R`, `T`, `B`, `S`, `O`, `G`, `A`, `C` | Go to Reports, Transactions, Budgets, Settings, Overview, Goals, Accounts, Categories |
| `?` | Shortcut cheat sheet |

Shortcuts are disabled while typing in an input.

## Français

**Marge** est un suivi de budget personnel, sobre et privé, construit avec React et Vite. Toutes vos données restent dans votre navigateur : aucun compte, aucun serveur, aucune télémétrie.

Fonctionnalités principales : onboarding (langue, devise, démo optionnelle), navigation par mois / 3 derniers mois / année / période personnalisée avec sélecteur de mois accessible, transactions complètes (ajout, édition, duplication, suppression avec annulation, recherche, filtres, sélection groupée, virements), catégories de revenus et dépenses, budgets mensuels par catégorie et budget total avec projection, comptes et patrimoine net, objectifs d'épargne, transactions récurrentes, rapports sur 12 mois avec calendrier mensuel des dépenses et équivalents tabulaires accessibles, export/import CSV et JSON, réglages, thème système/clair/sombre (clair par défaut), contrôle de langue dans l'en-tête, PWA hors ligne et invite de mise à jour conditionnelle.

**Confidentialité** : les données sont stockées uniquement dans `localStorage`. Vous pouvez sauvegarder l'état complet en JSON et le restaurer à tout moment depuis les Réglages.

**Scripts** : `npm run dev`, `npm run lint`, `npm test`, `npm run test:coverage`, `npm run test:e2e`, `npm run build`.

## Contributing

Pull requests are welcome. Keep changes small and focused, keep user-facing strings in both `fr` and `en` dictionaries, run `npm run lint`, `npm test` and `npm run build` before opening a PR, and add tests for pure logic in `src/lib/` and critical UI flows. Do not commit secrets or data backups.

## License

MIT — see [LICENSE](LICENSE).
