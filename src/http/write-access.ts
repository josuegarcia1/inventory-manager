import { timingSafeEqual, createHash } from "node:crypto";
import type { RequestHandler } from "express";
import { HttpError } from "./errors";

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

// Fail closed: no token means no writes, in any environment.
export function writeAccess(token = process.env.INVENTORY_WRITE_TOKEN): RequestHandler {
  if (!token || /\s/.test(token) || token.length < 32) {
    return (_req, _res, next) => next(new HttpError(403, "READ_ONLY", "Write access is disabled"));
  }
  const expected = digest(token);
  return (req, res, next) => {
    const header = req.get("authorization");
    if (!header || !/^Bearer [^\s]+$/i.test(header) || !timingSafeEqual(digest(header.slice(7)), expected)) {
      res.set("WWW-Authenticate", 'Bearer realm="inventory"');
      next(new HttpError(401, "UNAUTHORIZED", "A valid write token is required"));
      return;
    }
    next();
  };
}
