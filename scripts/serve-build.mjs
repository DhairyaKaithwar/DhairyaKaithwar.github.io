// Dev-only static server for frontend/build with SPA fallback (no dependencies). Usage: node scripts/serve-build.mjs [port]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "frontend", "build");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ico": "image/x-icon" };
createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = join(root, path);
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  try { const data = await readFile(file); res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" }).end(data); }
  catch { const data = await readFile(join(root, "index.html")); res.writeHead(200, { "content-type": "text/html" }).end(data); }
}).listen(Number(process.argv[2]) || 5055, () => console.log("serving build"));
