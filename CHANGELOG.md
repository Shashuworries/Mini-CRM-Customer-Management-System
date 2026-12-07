# Changelog
All notable changes to this project. Format follows [Keep a Changelog](https://keepachangelog.com).

## [1.2.1] - 2026-12-07
### Added
- `/login` and `/signup` shortcut addresses, and a visible "Log in" link plus demo credentials on the landing page.
### Fixed
- The "Log in" button was hidden on phones.

## [1.2.0] - 2026-12-07
### Added
- Landing page at `/` with an animated pipeline preview, features, FAQ and a one-click demo link. The app moved to `/app.html`.
- Odoo-style leads control panel: search, kanban/list switch, ₹ totals per column (shown as L / Cr).
- Priority stars (0-3) on lead cards, clickable without opening the lead.
- Follow-up dates with Today / Overdue chips, and a "Follow-ups due" card on the dashboard.
- Automatic database upgrade for installs created before this version.
- 3 new tests (22 in total).
### Changed
- New warm theme: off-white background, light sidebar, serif headings.
### Fixed
- Creating a lead without a priority failed with a database error (caught by the new tests).
- README banner now ships as a PNG as well as an SVG.

## [1.1.0] - 2026-12-07
### Added
- Dashboard charts: smooth 6-month lead activity line chart, stage-mix donut chart and lead-source bars (pure SVG, no chart library).
- `GET /api/dashboard` now returns `trend` (per-month leads and wins) and `bySource`.
- Automated API test suite (19 tests) covering success paths and failure paths. Run with `npm test`.
- GitHub Actions workflow that runs the tests on Node 20 and 22 for every push and pull request.
- Real screenshots, architecture diagrams and this changelog.
### Changed
- Demo data now spans several months so the charts have something to show.
- `server.js` exports the Express app so tests can start it on a random port.
- `DB_PATH` environment variable lets tests (or you) use a different database file.
### Fixed
- Dashboard legend picked up a grey board-column background.
- Chart y-axis ticks were unevenly spaced; they now step in even intervals.
- "Add a lead" button showed a link underline.

## [1.0.0] - 2026-12-07
### Added
- User registration and login with bcrypt hashing and JWT sessions.
- Customer management: create, read, update, delete, search, CSV export.
- Lead management with a six-stage drag-and-drop board.
- Dashboard with totals, win rate and stage breakdown.
- Responsive interface, toasts, modals, animated counters.
- SQLite schema with constraints, indexes and demo data.
