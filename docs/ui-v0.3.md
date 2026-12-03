# P05 — F04 UI V0.3

Four read-only views: dashboard, products, movement history and categories. HTML/CSS/native JS, served from public/ by Express. Same-origin /api fetches, no API credentials in browser, no external assets, CSP, safe textContent rendering, AbortController and stale-request protection, loading/error/retry/empty states, pagination and filters. Timestamps shown in UTC. Public UI contains no write forms by design; protected API writes remain available to authorized local clients.

Demo fixture: 4 fictional categories, 12 products, 24 movements. Seed requires explicit opt-in and empty database; inserts everything in one transaction, no delete/reset behavior. Run only against a fresh demo database with writes disabled during seed. On any nonempty database, seed refuses; do not reuse a live operational database.

Validation: two fixture unit tests passed and JavaScript syntax checked. Browser navigation blocked by environment policy; no UI assertions completed. See validation-v0.3.md.

Pending: full dependency install, build, Prisma migration, seed execution, browser integration against real API, production deployment and portfolio integration. No hosting changes.
