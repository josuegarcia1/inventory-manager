# P05 V0.3 — F04 validation evidence, 2026-12-02

Source candidate: fc8d219ab674c9917faef5754622eed98379c7bd.

## Executed
Node 22.16.0. Reconstructed exact source files locally; Git blob hashes verified against GitHub:
- scripts/demo-fixture.cjs: faeff7f8e71107871330c3db028272d7881c654d
- test/demo-fixture.test.cjs: 25b3bf3c9d1d39a5c3c0d3cd66ca7d51f2273788
- public/index.html: 3fe7ae040faea96a408a86e43e3581d4c1f8cd60
- public/styles.css: 815ec917e74294403140ba098fe1c8990bc85e66
- public/app.js: 6b2694d2475b33c5f6033c1dcfb8ea2d1a5a65da

Commands: node --test test/demo-fixture.test.cjs (2 passed, 0 failed, 0 skipped); node --check public/app.js (exit 0). Fixture contains 4 distinct categories, 12 unique SKUs, 24 intended movements, 202 remaining units and 4 items at/below minimum. No seed was applied to a database.

## Blockers and scope
npm registry DNS EAI_AGAIN; raw.githubusercontent.com also could not resolve; no docker or psql executables. Chromium and Playwright are installed, but browser navigation to the local fixture server and the fully intercepted mock origin both failed with ERR_BLOCKED_BY_ADMINISTRATOR before UI assertions. Therefore zero browser checks completed; no verified screenshot or visual acceptance. Full dependency installation, Prisma generation, build, migration, seed execution, backend integration and browser validation are pending. No production deployment or hosting provisioned. Five earlier isolated validation tests are documented separately in validation-v0.2.md; not rerun here.
