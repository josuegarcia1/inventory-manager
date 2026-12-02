import { Prisma } from "@prisma/client";
import { prisma } from "../database/prisma";
import { conflict, notFound } from "../http/errors";
import { MAX_STOCK, type MovementInput, type ProductInput, type ProductPatch } from "../http/validation";

type Page = { page: number; limit: number; skip: number };
const snapshot = { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead } as const;
const categoryInclude = { category: true } as const;
const movementInclude = { product: { select: { id: true, sku: true, name: true } } } as const;
function result<T>(items: T[], total: number, page: Page) {
  return { data: items, pagination: { page: page.page, limit: page.limit, total, pages: Math.ceil(total / page.limit) } };
}

export async function listCategories(page: Page, q?: string) {
  const where: Prisma.CategoryWhereInput = q ? { name: { contains: q, mode: "insensitive" } } : {};
  const [items, total] = await prisma.$transaction([
    prisma.category.findMany({ where, skip: page.skip, take: page.limit, orderBy: [{ name: "asc" }, { id: "asc" }] }),
    prisma.category.count({ where })
  ], snapshot);
  return result(items, total, page);
}

export async function getCategory(id: string) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw notFound("Category not found");
  return category;
}
export function createCategory(input: { name: string }) { return prisma.category.create({ data: input }); }
export function updateCategory(id: string, input: { name: string }) { return prisma.category.update({ where: { id }, data: input }); }

export async function listProducts(page: Page, filters: { q?: string; categoryId?: string; active?: boolean }) {
  const where: Prisma.ProductWhereInput = {};
  if (filters.active !== undefined) where.active = filters.active;
  if (filters.categoryId) where.categoryId = filters.categoryId;
  if (filters.q) where.OR = [
    { sku: { contains: filters.q, mode: "insensitive" } },
    { name: { contains: filters.q, mode: "insensitive" } }
  ];
  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({ where, include: categoryInclude, skip: page.skip, take: page.limit, orderBy: [{ name: "asc" }, { id: "asc" }] }),
    prisma.product.count({ where })
  ], snapshot);
  return result(items, total, page);
}

export async function getProduct(id: string) {
  const product = await prisma.product.findUnique({ where: { id }, include: categoryInclude });
  if (!product) throw notFound("Product not found");
  return product;
}

export async function createProduct(input: ProductInput) {
  return prisma.product.create({ data: { ...input, stock: 0 }, include: categoryInclude });
}

export async function updateProduct(id: string, input: ProductPatch) {
  return prisma.$transaction(async (tx) => {
    // Deactivation and withdrawals serialize on the product row.
    const changed = await tx.product.updateMany({ where: { id, ...(input.active === false ? { stock: 0 } : {}) }, data: input });
    if (changed.count !== 1) {
      const product = await tx.product.findUnique({ where: { id } });
      if (!product) throw notFound("Product not found");
      throw conflict("PRODUCT_HAS_STOCK", "Withdraw remaining stock before deactivation");
    }
    return tx.product.findUniqueOrThrow({ where: { id }, include: categoryInclude });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });
}

export async function listMovements(page: Page, filters: { productId?: string; type?: "IN" | "OUT" }) {
  const where: Prisma.StockMovementWhereInput = {};
  if (filters.productId) where.productId = filters.productId;
  if (filters.type) where.type = filters.type;
  const [items, total] = await prisma.$transaction([
    prisma.stockMovement.findMany({ where, include: movementInclude, skip: page.skip, take: page.limit, orderBy: [{ createdAt: "desc" }, { id: "desc" }] }),
    prisma.stockMovement.count({ where })
  ], snapshot);
  return result(items, total, page);
}

export async function registerMovement(input: MovementInput) {
  return prisma.$transaction(async (tx) => {
    const { productId, quantity, type } = input;
    const stock = type === "OUT" ? { gte: quantity } : { lte: MAX_STOCK - quantity };
    const changed = await tx.product.updateMany({
      where: { id: productId, active: true, stock },
      data: { stock: type === "OUT" ? { decrement: quantity } : { increment: quantity } }
    });
    if (changed.count !== 1) {
      const product = await tx.product.findUnique({ where: { id: productId } });
      if (!product) throw notFound("Product not found");
      if (!product.active) throw conflict("PRODUCT_INACTIVE", "Product is inactive");
      if (type === "OUT") throw conflict("INSUFFICIENT_STOCK", "Not enough stock for this withdrawal");
      throw conflict("STOCK_LIMIT", "Stock exceeds the supported limit");
    }
    // Failure inserting the ledger record rolls back the stock update.
    const movement = await tx.stockMovement.create({ data: input, include: movementInclude });
    const product = await tx.product.findUniqueOrThrow({ where: { id: productId }, include: categoryInclude });
    return { movement, product };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });
}

export async function dashboard() {
  const [activeProducts, stock, lowStockProducts, recentMovements] = await prisma.$transaction([
    prisma.product.count({ where: { active: true } }),
    prisma.product.aggregate({ where: { active: true }, _sum: { stock: true } }),
    prisma.product.count({ where: { active: true, stock: { lte: prisma.product.fields.minStock } } }),
    prisma.stockMovement.findMany({ take: 10, include: movementInclude, orderBy: [{ createdAt: "desc" }, { id: "desc" }] })
  ], snapshot);
  return { activeProducts, totalStock: stock._sum.stock ?? 0, lowStockProducts, recentMovements };
}
