# Inventory Manager — P05 / V0.1

Inventory management portfolio project: Node.js 22, Express, TypeScript, Prisma ORM and PostgreSQL.

**Status:** F02 foundation under development; no published demo yet. Dependencies, build and migration have not been validated. See [architecture](docs/architecture-v0.1.md) and [roadmap issue](https://github.com/josuegarcia1/developer-portfolio/issues/1).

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

After generating and committing package-lock.json, use npm ci instead of npm install. Use disposable local data for migration testing. Never commit .env. Docker publishes PostgreSQL only on loopback. Stop containers with docker compose down (data remains in the named volume).

## Implemented routes
- GET /api/health — HTTP liveness.
- GET /api/ready — database connection check (503 if unavailable).

Products, categories, movements, dashboard, seed data and UI are planned, not yet implemented. Production will default to read-only access.

## License
MIT.
