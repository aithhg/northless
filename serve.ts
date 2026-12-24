// Static dev server for NORTHLESS (Bun). Serves game/ on port 3000.
import { join, normalize } from "node:path";

const root = join(import.meta.dir, "game");
const port = Number(process.env.PORT || 3000);

const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

// @ts-ignore Bun global is provided by the Bun runtime.
Bun.serve({
  port,
  async fetch(req: Request) {
    const url = new URL(req.url);
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
    const filePath = normalize(join(root, path));
    if (!filePath.startsWith(root)) return new Response("forbidden", { status: 403 });
    // @ts-ignore Bun.file is provided by the Bun runtime.
    const file = Bun.file(filePath);
    if (!(await file.exists())) return new Response("not found", { status: 404 });
    const ext = filePath.slice(filePath.lastIndexOf("."));
    return new Response(file, {
      headers: { "content-type": types[ext] || "application/octet-stream" },
    });
  },
});

console.log(`NORTHLESS serving game/ at http://localhost:${port}`);
