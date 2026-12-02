# P05 — D04 approved visual direction / implementation plan V1.0
Status: owner approved D04 (warm editorial) on 2026-12-02. Current production remains unchanged. Visual acceptance required before portfolio publication.

## Design contract
- Desktop: dark charcoal sidebar (~224 px), ivory workspace, terracotta active navigation, editorial serif titles and sans-serif body, subtle borders and shadows; reference image supplied by owner.
- Dashboard: four metrics, 5-row paginated product table with name/SKU, category, stock, status; stock distribution by category and stock alerts. Retain airy layout and hierarchy. No fabricated month-over-month percentages, avatar, account management, notifications, reports, export or create buttons in public read-only demo.
- Products: search by SKU/name, category, stock status, active state, stock/minimum columns, pagination, empty/loading/error states. Use actual API response fields and safe DOM rendering; no production writes.
- Categories: four category cards showing units, product count, proportion and low-stock count, navigation to prefiltered catalog.
- Movements: date, product/SKU, movement type, signed units, reason; IN/OUT filters and pagination. Date label UTC. No fake historical growth.
- Visual tokens: ivory #F4EEE6, card #FCF9F3, charcoal #28251F, terracotta #A95134, ink #25221D, muted #746D63, border #E8DED1, green #44663A, amber #82530E. Georgia fallback for editorial serif. Responsive cards 4/2 columns; mobile compact horizontal navigation, one-column content, scrollable accessible tables or equivalent cards. No external assets or dependencies required for prototype; original local category illustrations are placeholders for product thumbnails.
- Reference data: 12 active products, 4 categories, 24 movements, 202 units, 4 low-stock items. Category totals: Microcontroladores 74, Sensores 53, Herramientas 20, Componentes 55. Low status defined stock <= minStock, no invented critical threshold.
- Prototype delivered separately as standalone local HTML, using exact seed data, not the live API; four views, filters/pagination, chart/alerts. JS syntax checked; browser navigation blocked by environment, visual and interaction acceptance not yet confirmed.

## Phases
1. D04 selected — done.
2. Screen specification and local interactive prototype — done, owner visual review pending.
3. Implement approved UX in public/index.html, public/styles.css, public/app.js; preserve API, backend, RLS, deployment and source history. Reuse existing abort/stale guards, accessible status, error/retry and real API queries. Aggregate categories using complete paginated active product list, not current page.
4. Verify desktop/tablet/mobile rendering and all four views with actual production read-only data. Test error/loading/empty states and no false affordances.
5. Build and deploy reviewed candidate without replacing production prematurely; compare screenshots against approved reference and obtain final acceptance.
6. F06 — portfolio entry only after technical and visual acceptance. Existing F05.5 integration, concurrency, lockfile and Prisma migration baseline remain open. No paid resource authorized.

No changes to the deployed demo or database in this planning step.
