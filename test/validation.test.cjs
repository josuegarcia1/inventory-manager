const test = require("node:test");
const assert = require("node:assert/strict");
const v = require("../dist/http/validation");
const id = "8b17fbe2-a363-4e3f-9a28-b864ae209574";
const product = { sku: " esp-32 ", name: " ESP32 ", categoryId: id };
const movement = { productId: id, type: "OUT", quantity: 3, reason: " Workshop " };
const invalid = (fn) => assert.throws(fn, { status: 400, code: "BAD_REQUEST" });

test("normalizes SKU and defaults minimum stock", () => {
  assert.deepEqual(v.productInput(product), { sku: "ESP-32", name: "ESP32", categoryId: id, minStock: 0 });
});
test("rejects direct stock writes and invalid product patches", () => {
  invalid(() => v.productInput({ ...product, stock: 5 }));
  invalid(() => v.productPatch({ stock: 0 }));
  invalid(() => v.productPatch({ active: "false" }));
  invalid(() => v.productPatch({}));
});
test("rejects invalid movement quantities, types and blank reasons", () => {
  for (const quantity of [0, -1, 0.5, "3", v.MAX_STOCK + 1, NaN]) invalid(() => v.movementInput({ ...movement, quantity }));
  invalid(() => v.movementInput({ ...movement, type: "DELETE" }));
  invalid(() => v.movementInput({ ...movement, reason: " " }));
  assert.equal(v.movementInput(movement).reason, "Workshop");
});
test("validates UUIDs and string fields", () => {
  assert.equal(v.uuid(id.toUpperCase()), id);
  invalid(() => v.uuid("not-a-uuid"));
  invalid(() => v.categoryInput({ name: "" }));
  invalid(() => v.categoryInput({ name: "x".repeat(101) }));
});
test("bounds pagination and rejects array filters", () => {
  assert.deepEqual(v.pagination({ page: "2", limit: "10" }), { page: 2, limit: 10, skip: 10 });
  for (const limit of ["0", "101", "1e1", ["10"], "1.5"]) invalid(() => v.pagination({ limit }));
  invalid(() => v.optionalSearch(["a", "b"]));
  assert.equal(v.activeFilter("all"), undefined);
  invalid(() => v.activeFilter("yes"));
});
