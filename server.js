const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const npiFn = require("./netlify/functions/npi.js");

const PORT = parseInt(process.env.PORT || "8080", 10);
const HOST = "0.0.0.0";
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json; charset=utf-8"
};

const ALLOWED_ROOT_FILES = new Set([
  "/index.html",
  "/sw.js",
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-touch-icon.png",
  "/bench-wordmark.png"
]);

const SECURITY_HEADERS = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = typeof payload === "string" ? payload : JSON.stringify(payload);
  res.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = decodeURIComponent(url.pathname);

  if (pathname === "/healthz") {
    return sendJson(res, 200, { ok: true, service: "bench-ny-rx" }, { "Cache-Control": "no-store" });
  }

  if (pathname === "/api/npi") {
    if (req.method !== "GET" && req.method !== "HEAD") {
      return sendJson(res, 405, { error: "Method not allowed" });
    }
    const queryStringParameters = Object.fromEntries(url.searchParams.entries());
    const result = await npiFn.handler({ queryStringParameters });
    return sendJson(res, result.statusCode || 200, result.body || "{}", result.headers || {});
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Method Not Allowed");
  }

  const targetPath = pathname === "/" ? "/index.html" : pathname;
  const isAllowedData = targetPath.startsWith("/data/") && targetPath.endsWith(".json") && !targetPath.includes("..");
  if (!ALLOWED_ROOT_FILES.has(targetPath) && !isAllowedData) {
    res.writeHead(404, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Not Found");
  }

  const resolved = path.resolve(ROOT_DIR, "." + targetPath);
  if (!resolved.startsWith(ROOT_DIR + path.sep)) {
    res.writeHead(403, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Forbidden");
  }

  fs.readFile(resolved, (err, data) => {
    if (err) {
      res.writeHead(404, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not Found");
    }
    const ext = path.extname(resolved).toLowerCase();
    const cacheControl = (targetPath === "/sw.js" || targetPath === "/index.html")
      ? "no-cache"
      : "public, max-age=86400";
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": cacheControl
    });
    if (req.method === "HEAD") return res.end();
    res.end(data);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Bench Clinical Rx server listening on http://${HOST}:${PORT}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
