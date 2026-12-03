# F05 — V0.4 deployment evidence (2026-12-02)

Source commit a09f98a815a5193f5c7d08d169b9da0d80160b55. Vercel project prj_YeSCqEVES84mQAybvT0Qbi6ru6vW (telefonia2). Deployment dpl_8oBs1aiFTYNEBo799WahUsRdwS3v READY, target production automatically assigned by Vercel to initial deployment, intended as build-only candidate. Alias https://inventory-manager-dusky-ten.vercel.app. Not accepted for portfolio publication.

Git linking rejected by Vercel (400, GitHub login connection missing); direct upload of 19 source/build/test files from exact source commit succeeded. No CI workflow. Node 22.x, npm install added 121 packages in 22 seconds, generated Prisma Client 6.19.3; TypeScript 5.8.3 compile and frontend JS syntax passed; all seven tests passed, zero failed/skipped. Build completed in 29 seconds; buildingAt to ready ~36 seconds. Lockfile generated remotely by npm install not retrieved or committed.

HTTP checks through authenticated Vercel URL fetch:
- /, /app.js, /styles.css: 200
- /api/health: 200, {"status":"ok","service":"inventory-manager"}
- /api/ready: 503, {"status":"unavailable","database":"unavailable"}
- /api/dashboard: 503, {"error":{"code":"UNAVAILABLE","message":"Database unavailable"}}
- No interactive browser acceptance or authenticated-write integration checks performed. No database configured, no migration or seed executed.

Existing Supabase projects inactive and unrelated, not modified. No paid plan purchased. A dedicated free database is required; confirm provider/account and cost before provisioning. Configure server-side connection via provider or Vercel secret environment variable. Do not expose credentials or reuse another project. Next: migration, seed, API response checks, separate disposable DB integration tests, lockfile, release acceptance, then portfolio entry. F05 open, F06 not started.
