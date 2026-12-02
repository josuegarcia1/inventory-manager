import { Router } from "express";
import * as v from "../http/validation";
import { writeAccess } from "../http/write-access";
import * as inventory from "../services/inventory";

export function inventoryRouter(token = process.env.INVENTORY_WRITE_TOKEN) {
  const router = Router();
  const authorize = writeAccess(token);
  router.get("/dashboard", async (_req, res) => { res.json(await inventory.dashboard()); });

  router.get("/categories", async (req, res) => { res.json(await inventory.listCategories(v.pagination(req.query), v.optionalSearch(req.query.q))); });
  router.get("/categories/:id", async (req, res) => { res.json(await inventory.getCategory(v.uuid(req.params.id))); });
  router.post("/categories", authorize, async (req, res) => {
    const category = await inventory.createCategory(v.categoryInput(req.body));
    res.location("/api/categories/" + category.id).status(201).json(category);
  });
  router.patch("/categories/:id", authorize, async (req, res) => { res.json(await inventory.updateCategory(v.uuid(req.params.id), v.categoryInput(req.body))); });

  router.get("/products", async (req, res) => {
    res.json(await inventory.listProducts(v.pagination(req.query), { q: v.optionalSearch(req.query.q), categoryId: v.optionalUuid(req.query.categoryId, "categoryId"), active: v.activeFilter(req.query.active) }));
  });
  router.get("/products/:id", async (req, res) => { res.json(await inventory.getProduct(v.uuid(req.params.id))); });
  router.post("/products", authorize, async (req, res) => {
    const product = await inventory.createProduct(v.productInput(req.body));
    res.location("/api/products/" + product.id).status(201).json(product);
  });
  router.patch("/products/:id", authorize, async (req, res) => { res.json(await inventory.updateProduct(v.uuid(req.params.id), v.productPatch(req.body))); });

  router.get("/movements", async (req, res) => {
    res.json(await inventory.listMovements(v.pagination(req.query), { productId: v.optionalUuid(req.query.productId, "productId"), type: v.movementType(req.query.type) }));
  });
  router.post("/movements", authorize, async (req, res) => { res.status(201).json(await inventory.registerMovement(v.movementInput(req.body))); });
  return router;
}
