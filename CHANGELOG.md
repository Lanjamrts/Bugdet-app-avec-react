# Changelog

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
