# F05.4 — Acceptance checks (2026-12-02)

Production dpl_AUUHhZNjW6Kxw8w8HZ9fTugtn9QP, source e0ed0b5d64c48976cbd1a7bfbf3ee897ba3bb867. Prior seven unit tests and six endpoint checks passed (validation-v0.6.md).

## Additional HTTP checks on production alias
10 checks: root HTML 200; readiness 200; product page 2/2 returns 2 of 12; ESP32 search returns 1; nonexistent search returns 0; inactive products returns 0; IN and OUT movement filters each total 12; limit=101 returns 400 BAD_REQUEST; nonexistent UUID returns 404 NOT_FOUND. All matched expected results. No browser rendering or HTTP POST performed.

## PostgreSQL isolated SQL checks
Executed a DO block with three temporary tables derived from the exact initial migration DDL (public enum reused; no production table changes). Six groups passed: initial stock and unique SKU; receipt and ledger insertion; conditional withdrawal 7 from 10, second withdrawal rejected at stock 3 (sequential, not concurrent); subtransaction rollback on blank ledger reason preserving stock 3 and two entries; CHECK constraints reject negative stock and zero quantity; deactivation blocked with stock, allowed at zero, subsequent inactive receipt rejected. Temporary tables dropped within test. This validates SQL invariants only, not actual Express/Prisma write services or concurrent request behavior.

Post-test production verification: 4 categories, 12 products, 24 movements, 202 units, 0 ledger discrepancies. RLS true on all three production tables; reader SELECT true and INSERT/UPDATE/DELETE/TRUNCATE false. Public writes remain disabled in source. No paid resource created.

## Outstanding
No local PostgreSQL executable/Docker or npm cache in current environment. Full integration test requires localhost inventory_test and dependencies; remains unexecuted. Need verify actual concurrent withdrawals, authenticated CRUD, public POST 403, browser acceptance, package-lock and baseline of hosted Prisma migration history. No production changes except reads; F05 open, F06 not started.
