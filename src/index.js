/**
 * Entry point for GeckoPulse Studio HTTP server.
 */

import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createStudioServer } from "./server/app.js";

function loadEnv(envPath) {
  if (!existsSync(envPath)) return;
  for (const raw of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const idx = line.indexOf("=");
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (!(key in process.env)) process.env[key] = val;
  }
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv(path.resolve(__dirname, "..", ".env"));

const port = Number(process.env.PORT || 3080);
const host = process.env.HOST || "127.0.0.1";

const server = createStudioServer();
server.listen(port, host, () => {
  console.log(`GeckoPulse Studio listening at http://${host}:${port}`);
});
