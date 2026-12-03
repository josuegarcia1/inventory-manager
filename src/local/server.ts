import { config } from "../config/env";
import { createApp } from "../app";
import { prisma } from "../database/prisma";

const server = createApp().listen(config.port, () => {
  console.log(`Inventory Manager listening on port ${config.port}`);
});
let stopping = false;
function shutdown() {
  if (stopping) return;
  stopping = true;
  server.close(async () => {
    try { await prisma.$disconnect(); }
    catch { process.exitCode = 1; }
  });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
