import { badRequest } from "./errors";

export const MAX_STOCK = 2147483647;
export type MovementInput = { productId: string; type: "IN" | "OUT"; quantity: number; reason: string };
export type ProductInput = { sku: string; name: string; categoryId: string; minStock: number };
export type ProductPatch = Partial<ProductInput> & { active?: boolean };

function object(value: unknown, allowed: string[]): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw badRequest("Expected a JSON object");
  const record = value as Record<string, unknown>;
  for (const key of Object.keys(record)) if (!allowed.includes(key)) throw badRequest("Unexpected field: " + key);
  return record;
}

export function text(value: unknown, field: string, max: number): string {
  if (typeof value !== "string") throw badRequest(field + " must be a string");
  const normalized = value.trim();
  if (normalized.length === 0 || normalized.length > max || normalized.includes("\0")) throw badRequest(field + " has an invalid length or character");
  return normalized;
}

export function uuid(value: unknown, field = "id"): string {
  if (typeof value !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) throw badRequest(field + " must be a UUID");
  return value.toLowerCase();
}

function integer(value: unknown, field: string, min = 0, max = MAX_STOCK): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < min || value > max) throw badRequest(field + " must be an integer between " + min + " and " + max);
  return value;
}

function sku(value: unknown): string {
  const normalized = text(value, "sku", 64).toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9._-]{0,63}$/.test(normalized)) throw badRequest("Invalid SKU");
  return normalized;
}

export function categoryInput(value: unknown): { name: string } {
  const body = object(value, ["name"]);
  return { name: text(body.name, "name", 100) };
}

export function productInput(value: unknown): ProductInput {
  const body = object(value, ["sku", "name", "categoryId", "minStock"]);
  return { sku: sku(body.sku), name: text(body.name, "name", 160), categoryId: uuid(body.categoryId, "categoryId"), minStock: body.minStock === undefined ? 0 : integer(body.minStock, "minStock") };
}

export function productPatch(value: unknown): ProductPatch {
  const body = object(value, ["sku", "name", "categoryId", "minStock", "active"]);
  const patch: ProductPatch = {};
  if ("sku" in body) patch.sku = sku(body.sku);
  if ("name" in body) patch.name = text(body.name, "name", 160);
  if ("categoryId" in body) patch.categoryId = uuid(body.categoryId, "categoryId");
  if ("minStock" in body) patch.minStock = integer(body.minStock, "minStock");
  if ("active" in body) {
    if (typeof body.active !== "boolean") throw badRequest("active must be a boolean");
    patch.active = body.active;
  }
  if (Object.keys(patch).length === 0) throw badRequest("At least one field is required");
  return patch;
}

export function movementInput(value: unknown): MovementInput {
  const body = object(value, ["productId", "type", "quantity", "reason"]);
  if (body.type !== "IN" && body.type !== "OUT") throw badRequest("type must be IN or OUT");
  return { productId: uuid(body.productId, "productId"), type: body.type, quantity: integer(body.quantity, "quantity", 1), reason: text(body.reason, "reason", 250) };
}

function queryInteger(value: unknown, field: string, fallback: number, max: number): number {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^[1-9][0-9]*$/.test(value)) throw badRequest(field + " must be a positive integer");
  return integer(Number(value), field, 1, max);
}

export function pagination(query: Record<string, unknown>) {
  const page = queryInteger(query.page, "page", 1, 100000);
  const limit = queryInteger(query.limit, "limit", 20, 100);
  return { page, limit, skip: (page - 1) * limit };
}

export function optionalSearch(value: unknown): string | undefined {
  return value === undefined ? undefined : text(value, "q", 100);
}

export function optionalUuid(value: unknown, field: string): string | undefined {
  return value === undefined ? undefined : uuid(value, field);
}

export function activeFilter(value: unknown): boolean | undefined {
  if (value === undefined || value === "true") return true;
  if (value === "false") return false;
  if (value === "all") return undefined;
  throw badRequest("active must be true, false or all");
}

export function movementType(value: unknown): "IN" | "OUT" | undefined {
  if (value === undefined || value === "IN" || value === "OUT") return value;
  throw badRequest("type must be IN or OUT");
}
