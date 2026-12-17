# Changelog

## [1.0.2] - 2026-12-17

### Added
- Explicit Light / Dark / System theme control with light as the fresh-profile default, pre-paint resolution, live OS following in System mode, keyboard roving-tabindex radiogroups, and contrast-tested theme tokens.
- Keyboard-accessible FR/EN language control in the header with arrow-key selection, persisted locale and localized `<html lang>`.
- Accessible month-picker dialog with year stepping, keyboard navigation, Escape/outside-click handling, focus restoration and URL-persisted selection.
- Budget total editor with clear under / warning / over states, and a mobile five-tab primary navigation with a More sheet for secondary sections.
- Reports monthly spend calendar heatmap with intensity levels, tooltips and a table alternative; accessible donut percentage labels and gap handling.
- Five Playwright end-to-end flows covering transaction CRUD, period controls, theme persistence, export, total-budget editing, goal contributions, English month picker and mobile More-sheet navigation.
- `.npmrc` for reproducible `npm ci`, CI coverage/build/Playwright Chromium steps, `robots.txt`, real README screenshots and recorded Lighthouse results.

### Changed
- End-to-end configuration now uses five primary mobile tabs instead of a horizontally scrolling tab strip; Reports uses the selected period consistently for category breakdown and top expenses.
- Category and chart colours use a warm 12-tone palette with text/icon alternatives so meaning is never colour-only.
- Coverage thresholds raised to 95% statements/lines/functions and 85% branches for `src/lib/**` and the reducer; `npm ci` no longer needs a CLI flag.

### Fixed
- Update prompt no longer appears on fresh installs and only surfaces when a waiting service worker requests a refresh.
- Budget empty states and total-limit actions show the correct copy and controls in every month.
- Monthly spend calendar, month picker, header language control, period switcher and mobile More sheet handle keyboard, localized labels and responsive states correctly.
- Reports numeric cells no longer wrap or overflow; mobile transaction rows hide redundant dates, keep search full-width and use compact period labels; desktop default-budget names truncate cleanly inside the wider grid.

## [1.0.1] - 2026-12-17

### Fixed
- Reports category breakdown and top expenses now follow the selected period (month, last 3 months, year, custom range) and compare against the equivalent previous period.
- Budgets always measure spending against the selected month's limits, even when a wider period is active.
- Savings-goal pace ignores contributions with invalid dates.
- Vitest timeout and worker count tuned so component tests stay stable on slower CI machines.

### Added
- Unit tests for savings-goal pace and completion projection (`goals.js`).

## [1.0.0] - 2026-12-15

### Added
- Phase 1: pure data layer (`money`, `dates`, `csv`, `stats`, `schema`, `goals`, `recurring`, `portability`, `i18n`), reducer + Context store with debounced persistence, cross-tab sync, legacy migration with backup and full validation, Vitest suite.
- Phase 2: period navigation persisted in the URL, full transaction management with undo, bulk actions, filters, transfers, recurring rules, category management, budgets with projection, accounts and net worth, goals, reports with table alternatives, CSV/JSON portability with mapping and duplicate detection, settings, PWA offline support, error boundary, lazy-loaded reports and charts, keyboard shortcuts.
- Phase 3: « Marge » visual identity, warm neutral/forest palette with light and dark themes, Fraunces + Hanken Grotesk self-hosted fonts, desktop rail + quiet context column + mobile bottom tabs, internal UI kit, custom brand mark, favicon set, inline no-flash theme script, organised stylesheet layers.
- Phase 4: jsx-a11y lint rules, accessible dialogs/fields/progressbars, Prettier, component and Playwright smoke tests, CI and GitHub Pages workflows.
- Phase 5: English/French README, DECISIONS.md, CHANGELOG.md, MIT license, JSDoc on exported data-layer functions.

### Fixed
- Removed hard-coded sample data and May 2026 dates; first launch starts with onboarding and optional current-month demo data.
- Local-time date parsing and sorting; integer minor-unit money; per-currency formatting including 0-decimal currencies; RFC 4180 CSV; single shared formatter; proper income categories; no-flash theme with system preference; validated storage; full keyboard/label accessibility.
