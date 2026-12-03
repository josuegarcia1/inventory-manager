# Inventory Manager — P05 | D04

Full-stack inventory portfolio project: Node.js 22, Express, TypeScript, Prisma ORM and PostgreSQL 17.

**Public demo:** https://inventory-manager-dusky-ten.vercel.app

Owner-approved D04 warm editorial interface, published on 2026-12-03. The demo contains fictional workshop inventory and is read-only; authenticated write operations are supported by the local API, not by the public demo UI.

## Features
- Dashboard, product catalog, category distribution and movement history.
- Search, filters, pagination, stock alerts and responsive layouts.
- Transactional stock changes with protection against negative stock, duplicate SKUs and concurrent withdrawals.
- PostgreSQL persistence, dedicated read-only role and row-level security on the hosted demo.
- 8/8 backend tests and Chromium checks of four views at desktop, tablet and mobile sizes.

## Local development (PowerShell)
Requires Node.js 22.12+ within 22.x and Docker Compose.

```powershell
Copy-Item .env.example .env
# Set local POSTGRES_PASSWORD and matching DATABASE_URL.
docker compose up -d --wait
npm install
npm run db:validate
npm run db:deploy
npm run build
npm run dev
```

Open http://localhost:3000. Never commit .env. Stop containers with docker compose down (named volume retained).

To populate a freshly migrated **empty demo database**:
```powershell
$env:INVENTORY_SEED_DEMO = "YES_EMPTY_DEMO_DATABASE"
npm run db:seed
Remove-Item Env:INVENTORY_SEED_DEMO
```
Seed refuses nonempty tables.

## API and testing
See [architecture](docs/architecture-v0.1.md), [REST API](docs/api-v0.1.md) and [D04 acceptance evidence](docs/ui-ux-d04-acceptance-v1.0.2.md). For local authenticated writes use a random server-side INVENTORY_WRITE_TOKEN of at least 32 non-whitespace characters and Authorization: Bearer token; never expose it in frontend code. Hosted default app denies writes.

CI [run 47162565364](https://github.com/josuegarcia1/inventory-manager/actions/runs/47162565364) passed migration, compilation, integration and browser tests against disposable PostgreSQL. Production readiness and inventory endpoints verified HTTP 200 after D04 deployment. Use scripts/validate-integration.ps1 for isolated local tests. Mobile tables scroll horizontally.

Maintenance: recovered npm lockfile is not yet committed; hosted Prisma history must be baselined using the official CLI before future migration deployments. Do not rerun initial DDL in production. No automatic migration or seed during hosting builds.

## License
MIT.
