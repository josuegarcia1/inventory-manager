# F05.3 — PostgreSQL connection verified (2026-12-02)

Deployment dpl_AUUHhZNjW6Kxw8w8HZ9fTugtn9QP READY, production, source e0ed0b5d64c48976cbd1a7bfbf3ee897ba3bb867. Build completed 29s, all seven unit tests passed, none skipped or failed.

Owner corrected transaction pooler host and reset dedicated inventory_demo_reader password privately in Supabase and Vercel. Sensitive DATABASE_URL production variable update confirmed without reading the value. Prior sanitized readiness diagnostics and Supavisor logs identified authentication failure. Latest readiness response HTTP 200 {status: ready, database: connected}.

HTTP checks: /api/health, /api/ready, /api/dashboard, /api/products?limit=2, /api/categories?limit=10, /api/movements?limit=2 all 200. Dashboard 12 active products, 202 units, 4 low-stock products; product pagination total 12, category total 4, movement total 24. Data matches seeded PostgreSQL fixture. No credentials inspected or committed. Public demo read-only by code and database role. No additional paid plan purchased.

Pending: write transaction integration tests against isolated test database, browser interaction, lockfile and Prisma migration history baseline. F05.3 connection accepted; F05 overall remains open until outstanding acceptance criteria are addressed. No merge or portfolio publication yet.
