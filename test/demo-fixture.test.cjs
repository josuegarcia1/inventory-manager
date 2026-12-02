const {test}=require("node:test");
const assert=require("node:assert/strict");
const {categories}=require("../scripts/demo-fixture.cjs");
test("fixture contains 4 distinct categories and 12 distinct SKUs",()=>{
  assert.equal(categories.length,4);
  assert.equal(new Set(categories.map(c=>c.name)).size,4);
  const items=categories.flatMap(c=>c.items);
  assert.equal(items.length,12);
  assert.equal(new Set(items.map(i=>i[0])).size,12);
});
test("fixture movements reconcile with nonnegative inventory",()=>{
  const items=categories.flatMap(c=>c.items);
  for(const [sku,name,received,issued,min] of items){
    assert.ok(sku&&name);
    assert.ok([received,issued,min].every(Number.isInteger));
    assert.ok(received>0&&issued>0&&received>=issued&&min>=0);
  }
  assert.equal(items.reduce((s,i)=>s+i[2]-i[3],0),202);
  assert.equal(items.filter(i=>i[2]-i[3]<=i[4]).length,4);
});
