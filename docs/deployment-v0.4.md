# F05 — Deployment candidate V0.4

Build validation and DB readiness are separate. Preview only until verified.

- Vercel Express default export in src/app.ts; separate local listener.
- Hosted app forced read-only, no client credentials. public/ served by CDN with explicit security headers.
- Build: Prisma generate, tsc, five validation tests and two fixture tests, JS syntax. No GitHub Actions.
- Database: dedicated empty PostgreSQL demo only; do not reuse other applications' projects. Use a managed PostgreSQL free tier if available, confirm plan and organization with owner before provisioning. Configure DATABASE_URL via provider integration or secret environment variable. Do not commit credentials. Use pooled URL for runtime, direct/session URL for migrations as applicable.
- Run prisma migrate deploy and seed explicitly in a trusted environment (not during deploy). Verify counts 4 categories, 12 products, 24 movements, 202 units, 4 low-stock products. Run transaction tests against a separate disposable inventory_test database.
- Preview acceptance: HTTP 200 for /, /app.js, /styles.css, /api/health, /api/ready, /api/dashboard, /api/products, /api/categories, /api/movements; validate response bodies and unauthenticated POST returns 403.
- No production promotion or portfolio entry until database-backed checks succeed. Browser testing remains separately recorded.

## Actual outcome
Vercel assigned the first deployment to production even though the intended stage was preview. Build successful; readiness/dashboard 503 without database. Do not advertise as a functional release. See validation-v0.4.md. No portfolio entry.
