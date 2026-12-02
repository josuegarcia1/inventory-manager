# F05.5 — Integration execution preparation (2026-12-02)

Existing production read-only deployment remains healthy: /api/ready HTTP 200, database connected. No changes to Supabase or production credentials.

New GitHub Actions workflow .github/workflows/integration.yml uses a standard public repository Ubuntu runner, pinned checkout/setup-node actions, isolated PostgreSQL 17 service, loopback test-only credentials and no production secrets. It validates Prisma schema, applies migrations, compiles and runs seven unit tests plus the existing full integration test. Commit 08adeedee3fc85e221bedd503c12c21fc91bb1de pushed; workflow runs query returned zero results. No CI execution confirmed.

A separate Vercel test preview request was rejected (400: explicit target preview unsupported). No validation deployment created. Did not retry as production or staging to avoid changing aliases/settings.

Fallback scripts/validate-integration.ps1 provides the same isolated checks on Windows using Docker Desktop, an ephemeral PostgreSQL 17 container with random loopback port and disposable password. Run from the repository root with Node.js 22. Existing environment variables restored, only named test container removed. npm install generates the lockfile if absent. Script authored but not executed here (Docker/registry unavailable).

Pending: actual integration test including concurrent writes, runtime write-denial check, browser acceptance, lockfile commit, and Prisma hosted migration baseline. No accepted V1.0 or merge. No new paid infrastructure contracted.
