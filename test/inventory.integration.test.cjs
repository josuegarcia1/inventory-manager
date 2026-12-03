const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");

// Explicit opt-in and separate URL; never run destructive cleanup on production.
const url = process.env.INVENTORY_TEST_DATABASE_URL;
test("API and transactional stock invariants (disposable migrated PostgreSQL)", { skip: !url }, async (t) => {
  const parsed = new URL(url);
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname), "Integration DB must be local");
  assert.equal(parsed.pathname, "/inventory_test", "Use a dedicated inventory_test database");
  process.env.DATABASE_URL = url;
  const { prisma } = require("../dist/database/prisma");
  const { createApp } = require("../dist/app");
  const { registerMovement } = require("../dist/services/inventory");
  const token = randomUUID() + randomUUID();
  const categoryIds = [];
  const productIds = [];
  const servers = [];
  async function start(writeToken) {
    const server = createApp(writeToken).listen(0, "127.0.0.1");
    servers.push(server);
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
    return "http://127.0.0.1:" + server.address().port + "/api";
  }
  async function request(base, method, path, body, auth = token) {
    const headers = { "Content-Type": "application/json" };
    if (auth) headers.Authorization = "Bearer " + auth;
    const response = await fetch(base + path, { method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    return { status: response.status, body: await response.json() };
  }
  try {
    const api = await start(token);
    const readOnly = await start("");
    assert.equal((await request(api, "GET", "/health")).status, 200);
    assert.equal((await request(api, "GET", "/ready")).status, 200);
    assert.equal((await request(readOnly, "POST", "/categories", { name: "blocked" })).status, 403);
    assert.equal((await request(api, "POST", "/categories", { name: "blocked" }, "")).status, 401);
    assert.equal((await request(api, "POST", "/categories", { name: "blocked" }, "invalid")).status, 401);

    const suffix = randomUUID();
    const cat = await request(api, "POST", "/categories", { name: "Test " + suffix });
    assert.equal(cat.status, 201);
    categoryIds.push(cat.body.id);
    assert.equal((await request(api, "GET", "/categories/" + cat.body.id)).status, 200);
    const item = { sku: "T-" + suffix, name: "Test product", categoryId: cat.body.id, minStock: 3 };
    const created = await request(api, "POST", "/products", item);
    assert.equal(created.status, 201);
    const id = created.body.id;
    productIds.push(id);
    assert.equal(created.body.stock, 0);
    assert.equal((await request(api, "POST", "/products", item)).status, 409);
    assert.equal((await request(api, "PATCH", "/products/" + id, { stock: 10 })).status, 400);
    const move = (type, quantity) => request(api, "POST", "/movements", { productId: id, type, quantity, reason: "Integration test" });
    assert.equal((await move("IN", 10)).status, 201);
    assert.equal((await request(api, "PATCH", "/products/" + id, { active: false })).status, 409);

    // Both requests compete for the same stock; precisely one may succeed.
    const results = await Promise.all([move("OUT", 7), move("OUT", 7)]);
    assert.deepEqual(results.map(x => x.status).sort(), [201, 409]);
    assert.equal(results.find(x => x.status === 409).body.error.code, "INSUFFICIENT_STOCK");
    assert.equal((await request(api, "GET", "/products/" + id)).body.stock, 3);
    const ledger = await request(api, "GET", "/movements?productId=" + id);
    assert.equal(ledger.body.pagination.total, 2);

    // Bypass HTTP validation to force a SQL CHECK failure during ledger insert.
    await assert.rejects(registerMovement({ productId: id, type: "IN", quantity: 1, reason: "" }));
    assert.equal((await request(api, "GET", "/products/" + id)).body.stock, 3);
    assert.equal((await request(api, "GET", "/movements?productId=" + id)).body.pagination.total, 2);

    assert.equal((await move("OUT", 3)).status, 201);
    assert.equal((await request(api, "PATCH", "/products/" + id, { active: false })).status, 200);
    assert.equal((await move("IN", 1)).body.error.code, "PRODUCT_INACTIVE");
    assert.equal((await request(readOnly, "GET", "/dashboard")).status, 200);
    const listed = await request(api, "GET", "/products?active=all&q=" + encodeURIComponent(item.sku));
    assert.equal(listed.body.pagination.total, 1);
    assert.equal(listed.body.data[0].stock, 0);
  } finally {
    try {
      await prisma.stockMovement.deleteMany({ where: { productId: { in: productIds } } });
      await prisma.product.deleteMany({ where: { id: { in: productIds } } });
      await prisma.category.deleteMany({ where: { id: { in: categoryIds } } });
    } finally {
      await Promise.all(servers.map(server => new Promise(resolve => server.close(resolve))));
      await prisma.$disconnect();
    }
  }
});
