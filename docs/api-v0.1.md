# Inventory REST API — F03 candidate

Base: /api. JSON requests and responses. The public demo is read-only by default. To enable writes locally, set INVENTORY_WRITE_TOKEN to a random secret of at least 32 non-whitespace characters; send Authorization: Bearer <token>. Never expose this token in the web frontend, URL or repository. Missing/invalid configuration disables all writes (403), missing/incorrect credentials return 401 when configured. Remote public deployment should leave the token unset.

| Method | Path | Parameters / body |
| --- | --- | --- |
| GET | /health | Liveness |
| GET | /ready | Database connectivity |
| GET | /dashboard | activeProducts, totalStock, lowStockProducts, recentMovements |
| GET | /categories | q, page, limit |
| GET | /categories/:id | UUID |
| POST | /categories | name |
| PATCH | /categories/:id | name |
| GET | /products | q, categoryId, active=true/false/all, page, limit |
| GET | /products/:id | UUID |
| POST | /products | sku, name, categoryId, optional minStock |
| PATCH | /products/:id | sku, name, categoryId, minStock, active (at least one) |
| GET | /movements | productId, type=IN/OUT, page, limit |
| POST | /movements | productId, type=IN/OUT, quantity, reason |

List responses: {data: [...], pagination: {page, limit, total, pages}}. Default page 1, limit 20, max limit 100. Create returns 201, reads/updates 200. Product stock starts at zero. Product updates cannot include stock. Deactivation is allowed only at zero stock and reactivation is supported. No hard deletes or mutation of historical movements via the API. Low stock means stock <= minStock (active products). Dashboard includes latest 10 movements.

Example POST /movements body: {"productId":"<UUID>","type":"OUT","quantity":3,"reason":"Workshop use"}.
Successful response: {movement: {...}, product: {...}} with stock after the update.

Errors: {error: {code, message}}. 400 validation, 401 invalid token, 403 read-only, 404 record/route absent, 409 duplicate, reference error, insufficient stock, inactive product, nonzero stock on deactivation, overflow or transaction conflict; 413 payload too large; 503 database unavailable; 500 other errors.

OUT is an atomic conditional decrement (active, sufficient stock). IN is an atomic increment with int32 bound. PostgreSQL serializes updates on the row. The update and ledger insert run in one transaction. No app-level read-then-write race. API clients must not retry an uncertain successful movement automatically; idempotency keys are deferred.
