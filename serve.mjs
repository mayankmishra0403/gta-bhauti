/*
 * serve.mjs — zero-dependency static server for the GTA BHAUTI site.
 *
 *   node serve.mjs            →  http://localhost:4173
 *   node serve.mjs 8080       →  http://localhost:8080
 */
import { createServer } from "http";
import { readFile } from "fs/promises";
import { extname, join, normalize } from "path";
import { fileURLToPath } from "url";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css":  "text/css; charset=utf-8",
  ".js":   "text/javascript; charset=utf-8",
  ".mjs":  "text/javascript; charset=utf-8",
  ".svg":  "image/svg+xml",
  ".png":  "image/png",
  ".jpg":  "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4":  "video/mp4",
  ".apk":  "application/vnd.android.package-archive",
  ".json": "application/json",
  ".txt":  "text/plain; charset=utf-8",
  ".xml":  "application/xml; charset=utf-8",
  ".woff2":"font/woff2",
  ".ico":  "image/x-icon",
};

const requested = Number(process.argv[2]) || 4173;

function start(port, triesLeft = 10) {
  const srv = createServer(async (req, res) => {
    try {
      let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      // Match vercel.json redirects
      if (path === "/privacy-policy" || path === "/privacy-policy.html") {
        res.writeHead(308, { Location: "/privacy" });
        res.end();
        return;
      }
      if (path.endsWith("/")) path += "index.html";
      let file = normalize(join(ROOT, path));
      if (!file.startsWith(normalize(ROOT))) throw new Error("traversal");
      // Clean URLs support: try exact file, then <path>.html (like Vercel cleanUrls)
      try {
        await readFile(file);
      } catch {
        file = normalize(join(ROOT, path + ".html"));
      }
      if (!file.startsWith(normalize(ROOT))) throw new Error("traversal");
      try {
        const data = await readFile(file);
        res.writeHead(200, {
          "Content-Type": MIME[extname(file).toLowerCase()] || "application/octet-stream",
          "Cache-Control": "no-cache",
        });
        res.end(data);
      } catch {
        throw new Error("notfound");
      }
    } catch {
      try {
        const page404 = await readFile(join(ROOT, "404.html"));
        res.writeHead(404, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" });
        res.end(page404);
      } catch {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("404 — even the ERP couldn't find this one.");
      }
    }
  });

  srv.on("error", err => {
    if (err.code === "EADDRINUSE" && triesLeft > 0) {
      console.log(`port ${port} busy → trying ${port + 1}`);
      start(port + 1, triesLeft - 1);
    } else { console.error(err.message); process.exit(1); }
  });

  srv.listen(port, () => {
    console.log("");
    console.log("  ██▄ ▄▄▄ █ ▄▄▀ █▄▄ ▄▄▀ ▄▄ ▄▄▄ ▄▄█");
    console.log("  █▄█ ▀▄▄ █ ▀▄▄ █▄▄ ▀▄▄ ▀▄█ █▄█ ▄▄█   // serving…");
    console.log("");
    console.log(`  ➜  GTA BHAUTI is live at  http://localhost:${port}`);
    console.log("  ➜  Ctrl+C to stop");
    console.log("");
  });
}

start(requested);
