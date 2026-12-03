# P05 — Architecture V0.1

Status: F02, F03 and F04 code candidates, pending runtime validation. Scope: [portfolio issue #1](https://github.com/josuegarcia1/developer-portfolio/issues/1).

## Model
Category 1:N Product 1:N StockMovement. UUID keys; unique SKU and category name. Soft deactivate products only at zero stock; restrict deletion of referenced records. Database CHECK constraints enforce nonnegative stock/minimum and positive movement quantity. They do not alone enforce ledger consistency.

## F03 transaction implementation
Create products at stock zero. Each stock adjustment uses a movement transaction. OUT uses conditional atomic updateMany where id, active=true and stock >= quantity; IN uses atomic increment with active=true and sufficient int32 headroom. The movement is inserted in the same transaction; any failure rolls back both operations. SKU normalization, bounded integer validation and explicit error mapping. Direct stock edits and historical movement updates/deletes are not exposed. Product deactivation is guarded by stock=0. Writes explicitly use ReadCommitted for PostgreSQL conditional row updates. List and dashboard reads use repeatable-read snapshots. Concurrent withdrawals and rollback have integration tests prepared, not executed.

## Deployment
Public read-only demo by default. All write routes are gated behind an optional server-side bearer token (minimum 32 characters). No token means 403; never ship the token to a public frontend. Local PostgreSQL 16 in Docker Compose. Database migrations must use a development/test database before production. /api/health checks HTTP liveness, /api/ready checks connectivity only, not migration state.

## Pending
Install dependencies and generate package-lock.json, prisma validate/generate, tsc build, apply migration to disposable database, run the full build and integration tests (five isolated validation tests passed; see validation-v0.2.md), check health/readiness. No GitHub Actions configured. F04 frontend and seed code implemented; validation pending. See ui-v0.3.md. No deployment or paid services provisioned.
