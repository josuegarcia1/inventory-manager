require("dotenv/config");
const { PrismaClient } = require("@prisma/client");
const { categories } = require("./demo-fixture.cjs");
async function main() {
  if (process.env.INVENTORY_SEED_DEMO !== "YES_EMPTY_DEMO_DATABASE") {
    throw new Error("Explicit opt-in required: INVENTORY_SEED_DEMO=YES_EMPTY_DEMO_DATABASE. Use an empty demo database only.");
  }
  const prisma = new PrismaClient();
  try {
    await prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT 1::int AS locked FROM pg_advisory_xact_lock(5012026)`;
      const [c,p,m] = await Promise.all([tx.category.count(),tx.product.count(),tx.stockMovement.count()]);
      if (c || p || m) throw new Error("Database is not empty; seed refused without modifying existing data.");
      let index = 0;
      for (const group of categories) {
        const category = await tx.category.create({data:{name:group.name}});
        for (const [sku,name,received,issued,minStock] of group.items) {
          const product = await tx.product.create({data:{sku,name,categoryId:category.id,minStock,stock:received-issued}});
          const base = Date.UTC(2026,10,20 + Math.floor(index / 3),9 + index % 3);
          await tx.stockMovement.createMany({data:[
            {productId:product.id,type:"IN",quantity:received,reason:"Recepción inicial ficticia",createdAt:new Date(base)},
            {productId:product.id,type:"OUT",quantity:issued,reason:"Consumo de taller ficticio",createdAt:new Date(base+86400000)}
          ]});
          index++;
        }
      }
    }, { isolationLevel:"Serializable", timeout:30000 });
    console.log("Demo seeded: 4 categories, 12 products, 24 stock movements.");
  } finally { await prisma.$disconnect(); }
}
main().catch(() => { console.error("Demo seed failed; verify opt-in, empty migrated database and connectivity."); process.exitCode = 1; });
