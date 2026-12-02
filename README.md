# Inventory Manager — P05 / V0.3

Inventory management portfolio project: Node.js 22, Express, TypeScript, Prisma ORM and PostgreSQL.

**Status:** F02/F03/F04 source code candidate. No published demo. Five isolated input-validation tests passed; full dependency installation, build, migration and database integration remain pending. See [architecture](docs/architecture-v0.1.md), [REST API](docs/api-v0.1.md) and [roadmap issue](https://github.com/josuegarcia1/developer-portfolio/issues/1).

## Local development (PowerShell)
Requires Node.js 22.12+ within 22.x and Docker Compose.

```powershell
Copy-Item .env.example .env
# Set your local POSTGRES_PASSWORD and matching DATABASE_URL in .env.
docker compose up -d --wait
npm install
npm run db:validate
npm run db:deploy
npm run build
npm run dev
```

After generating and committing package-lock.json, use npm ci instead of npm install. Never commit .env. PostgreSQL is published only on loopback. Stop containers with docker compose down (named volume retained).

## API
Health and readiness, dashboard, categories, products, movement history and transactional stock changes. See API contract for request bodies and errors. Public demo is read-only by default; enable local writes with a random server-side INVENTORY_WRITE_TOKEN >=32 non-whitespace characters and Authorization: Bearer token. Never include it in public frontend code.

## Tests
See [validation evidence](docs/validation-v0.2.md) for the isolated test run.

`npm test` builds and runs input-validation unit tests. For integration tests, create a separate disposable local database named inventory_test, apply the migration to it, then set INVENTORY_TEST_DATABASE_URL to its connection URL and run `npm run test:integration`. Without that variable the integration case is skipped, not passed. Tests create and remove only their generated records. Do not use production credentials.

## Demo interface
Open http://localhost:3000 after starting the server. Four responsive read-only views backed by the real API. See [UI notes](docs/ui-v0.3.md).

To seed a freshly migrated, **empty demo database only** with fictional inventory:

```powershell
$env:INVENTORY_SEED_DEMO = "YES_EMPTY_DEMO_DATABASE"
npm run db:seed
Remove-Item Env:INVENTORY_SEED_DEMO
```

The seed refuses nonempty tables; it never resets or deletes data. Keep the write token unset in the public demo. Run `npm run test:fixture` to check the fixture without Prisma or PostgreSQL. Two isolated fixture tests passed and JavaScript syntax checked. Actual seed, browser behavior and full integration remain unverified; see [F04 validation evidence](docs/validation-v0.3.md). No infrastructure provisioned.

## License
MIT.
