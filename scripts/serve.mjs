import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const PORT = Number(process.env.PORT || 4173);
const MIME = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".webm": "video/webm", ".mp4": "video/mp4", ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json", ".ico": "image/x-icon"
};
const apiCache = new Map();

async function findFile(pathname) {
  const candidates = [];
  if (pathname === "/" || pathname === "") candidates.push("index.html");
  else {
    const clean = pathname.replace(/^\/+/, "").replace(/\/+$/, "");
    candidates.push(clean + ".html", clean, clean + "/index.html");
  }
  for (const c of candidates) {
    const f = join(ROOT, normalize(c));
    try {
      const info = await stat(f);
      if (info.isFile()) return f;
    } catch {}
  }
  return null;
}

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = decodeURIComponent(url.pathname);
  if (pathname.startsWith("/api/")) {
    const name = pathname.slice(5).replace(/\.js$/, "").split("/")[0];
    if (!/^[a-z-]+$/.test(name)) { res.writeHead(404); res.end("not found"); return; }
    try {
      let handler = apiCache.get(name);
      if (!handler) {
        const mod = await import(`../api/${name}.js`);
        handler = mod.default || mod;
        apiCache.set(name, handler);
      }
      await handler(req, res);
    } catch (e) {
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: String(e.message || e) }));
    }
    return;
  }
  let file = await findFile(pathname);
  if (!file && pathname.startsWith("/article/")) file = join(ROOT, "article", "_view.html");
  if (!file && pathname.startsWith("/video/")) file = join(ROOT, "video", "_watch.html");
  if (!file) {
    res.writeHead(404, { "Content-Type": MIME[".html"] });
    res.end(await readFile(join(ROOT, "404.html"), "utf8").catch(() => "404"));
    return;
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": MIME[extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(body);
  } catch {
    res.writeHead(500); res.end("error");
  }
}).listen(PORT, () => {
  console.log(`华股网本地预览：http://127.0.0.1:${PORT}  （管理后台 /admin，本地默认口令见 lib/auth.js）`);
});