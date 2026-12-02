# P05 — Architecture V0.1

Status: F02 scaffold, pending runtime validation. Scope: [portfolio issue #1](https://github.com/josuegarcia1/developer-portfolio/issues/1).

## Model
Category 1:N Product 1:N StockMovement. UUID keys; unique SKU and category name. Soft deactivate products; restrict deletion of referenced records. Database CHECK constraints enforce nonnegative stock/minimum and positive movement quantity. They do not alone enforce ledger consistency.

## F03 transaction design
Create products at stock zero. Every stock adjustment must use a movement transaction. For OUT use conditional atomic updateMany where id, active=true and stock >= quantity, decrement stock; reject when no row updated. For IN use atomic increment with active=true. Insert the movement in the same Prisma transaction; any failure rolls back both operations. Normalize SKU, validate quantity and cap to int32, map constraint errors to HTTP responses. Never expose direct stock edits or movement updates/deletes through the API. Test concurrent withdrawals, rollback, and inactive products.

## Deployment
Public read-only demo by default. No anonymous writes, credentials in environment variables, no paid service provisioned. Local PostgreSQL 16 in Docker Compose. Database migrations must use a development/test database before production. /api/health checks HTTP liveness, /api/ready checks connectivity only, not migration state.

## Pending
Install dependencies and generate package-lock.json, prisma validate/generate, tsc build, apply migration to disposable database, check health/readiness. No GitHub Actions configured. F03 business endpoints and F04 interface not implemented.
