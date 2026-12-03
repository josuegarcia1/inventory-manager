import path from "node:path";
import express, { type ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "./database/prisma";
import { HttpError } from "./http/errors";
import { inventoryRouter } from "./routes/inventory";

export function createApp(token = process.env.INVENTORY_WRITE_TOKEN) {
  const app = express();
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Referrer-Policy", "no-referrer");
    res.set("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    next();
  });
  app.use(express.json({ limit: "32kb" }));
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "inventory-manager" });
  });
  app.get("/api/ready", async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: "ready", database: "connected" });
    } catch (err: unknown) {
      // Never log exception messages, connection URLs, or credential values.
      const code = err instanceof Prisma.PrismaClientInitializationError
        ? err.errorCode
        : err instanceof Prisma.PrismaClientKnownRequestError ? err.code : undefined;
      let configuration = "missing";
      if (process.env.DATABASE_URL) {
        try {
          const u = new URL(process.env.DATABASE_URL);
          configuration = JSON.stringify({
            postgresProtocol: ["postgres:", "postgresql:"].includes(u.protocol),
            poolerHost: u.hostname.endsWith(".pooler.supabase.com"),
            transactionPort: u.port === "6543",
            expectedReader: u.username.startsWith("inventory_demo_reader."),
            passwordPresent: u.password.length > 0,
            expectedDatabase: u.pathname === "/postgres",
            pgbouncer: u.searchParams.get("pgbouncer") === "true",
            tls: u.searchParams.get("sslmode") === "require"
          });
        } catch { configuration = "invalid_url"; }
      }
      console.error("Inventory readiness diagnostic", code && /^P[0-9]{4}$/.test(code) ? code : "UNKNOWN", configuration);
      res.status(503).json({ status: "unavailable", database: "unavailable" });
    }
  });
  app.use("/api", (_req, res, next) => { res.set("Cache-Control", "no-store"); next(); }, inventoryRouter(token));
  app.use(express.static(path.join(__dirname, "../public"), { dotfiles: "deny", maxAge: 0 }));
  app.use((_req, res) => {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found" } });
  });
  const handleError: ErrorRequestHandler = (err: unknown, _req, res, next) => {
    if (res.headersSent) { next(err); return; }
    let error = new HttpError(500, "INTERNAL_ERROR", "Internal server error");
    if (err instanceof HttpError) error = err;
    else if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2002") error = new HttpError(409, "DUPLICATE", "A unique value already exists");
      else if (err.code === "P2003") error = new HttpError(409, "INVALID_REFERENCE", "Referenced record does not exist or is in use");
      else if (err.code === "P2025") error = new HttpError(404, "NOT_FOUND", "Record not found");
      else if (err.code === "P2004" || err.code === "P2020") error = new HttpError(409, "CONSTRAINT_VIOLATION", "Database constraint violated");
      else if (err.code === "P2034") error = new HttpError(409, "TRANSACTION_CONFLICT", "Retry the transaction");
      else if (err.code === "P2024" || err.code === "P1001") error = new HttpError(503, "UNAVAILABLE", "Database unavailable");
    } else if (err instanceof Prisma.PrismaClientInitializationError) {
      error = new HttpError(503, "UNAVAILABLE", "Database unavailable");
    } else if (typeof err === "object" && err !== null && "status" in err) {
      if (err.status === 400) error = new HttpError(400, "BAD_REQUEST", "Invalid JSON or request");
      else if (err.status === 413) error = new HttpError(413, "PAYLOAD_TOO_LARGE", "Request body too large");
      else if (err.status === 415) error = new HttpError(415, "UNSUPPORTED_MEDIA_TYPE", "Unsupported media type");
    }
    if (error.status >= 500) console.error("Inventory request failed", error.code);
    res.status(error.status).json({ error: { code: error.code, message: error.message } });
  };
  app.use(handleError);
  return app;
}

// Vercel entry point: hosted demo is always read-only.
export default createApp("");
