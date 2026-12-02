# F05.2 — Supabase database validation (2026-12-02)

Owner authorized creation only at USD 0. Supabase quoted USD 0/month, dedicated inventory-manager project created in us-east-1, ACTIVE_HEALTHY, PostgreSQL 17.12.0.002. Other projects untouched.

Initial Prisma migration SQL executed via Supabase migration service with added RLS and revoked anon/authenticated/public table grants. Supabase migration records 20261202151839 inventory_initial_prisma_schema_and_rls and 20261202151853 inventory_demo_readonly_role. This is not a Prisma CLI migrate deploy execution: _prisma_migrations baselining is required before future use of Prisma migrate on this hosted database. Do not rerun initial DDL.

Seed SQL derived from the committed fixture; one transaction, checks all tables empty, no deletion. Counts verified with real SQL: 4 categories, 12 products, 24 movements, 202 total units, 4 low-stock products, 0 mismatches between stock and movement ledger. Supabase security advisor returned no lints. All three tables have RLS enabled, dedicated role has SELECT and no INSERT/UPDATE/DELETE, anon and authenticated have no such table grants. Role is NOLOGIN and NOBYPASSRLS.

Connection blocker: automatic generation and transfer of the role credential into Vercel was blocked by security controls. Subsequent read-only verification confirmed role still NOLOGIN and Vercel DATABASE_URL absent. No secret stored or committed. Owner must set a strong role password privately in Supabase, enable LOGIN, copy the project's actual transaction pooler host from Connect, use username inventory_demo_reader.<project-ref>, port 6543, TLS, pgbouncer=true and connection_limit=1; configure DATABASE_URL as sensitive Vercel variable (production/preview), without sharing it in chat. Redeploy and verify /api/ready and data endpoints. Do not use postgres admin credentials.

F05 remains open. Hosted PostgreSQL schema and seed validated, but Prisma connection, HTTP data endpoints, transaction integration and browser acceptance remain pending. No paid plan purchased. No portfolio update.
