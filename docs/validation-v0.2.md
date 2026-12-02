# P05 V0.2 — Validation evidence, 2026-12-02

Source candidate: cf9fd0a8549b7190cc38a9fea7085d586b16f26d.

## Executed
Node 22.16.0; global TypeScript 5.8.3. Reconstructed the exact three dependency-free files in an isolated local directory and verified Git blob hashes against the GitHub tree:
- src/http/errors.ts: 32c4cef6ce6869b04661aef4e27d00dca95b4e2f
- src/http/validation.ts: d5ee96d14a355fdced16a2dc495ddf045bc8cbf3
- test/validation.test.cjs: 0651e45bfd6d86c2b514af7f3c15a44250774c57

Commands: tsc --strict --noUncheckedIndexedAccess --target ES2022 --module Node16 --moduleResolution Node16 --rootDir src --outDir dist src/http/validation.ts src/http/errors.ts
Then: node --test test/validation.test.cjs

Result: 5 tests, 5 passed, 0 failed, 0 skipped. Covered SKU normalization, direct stock mutation rejection, invalid movement quantities/types/reasons, UUID/string constraints, pagination and filter validation. This is not a full application build.

## Blockers
npm view express@5.1.0 version --fetch-retries=0 --fetch-timeout=4000 failed with EAI_AGAIN for registry.npmjs.org. No Docker or psql executable in the current runtime. No lockfile, Prisma generation, full TypeScript build, migration execution, actual HTTP requests, authorization, database concurrency or rollback integration tests performed. Integration test source committed, pending execution on a dedicated local inventory_test database. No CI runs initiated or hosting provisioned.
