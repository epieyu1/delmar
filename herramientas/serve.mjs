import { createServer } from "node:http";
import fs from "node:fs";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
const root = resolve("dist");
const types = {
  ".svg": "image/svg+xml",
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".txt": "text/plain",
  ".xml": "application/xml",
};
export function serve(port = 0) {
  const server = createServer((req, res) => {
    try {
      const u = new URL(req.url, "http://localhost");
      let path = resolve(root, "." + decodeURIComponent(u.pathname));
      if (path !== root && !path.startsWith(root + sep)) throw Error();
      if (fs.statSync(path, { throwIfNoEntry: false })?.isDirectory()) {
        if (!u.pathname.endsWith("/")) {
          res.writeHead(301, { Location: u.pathname + "/".concat(u.search) });
          return res.end();
        }
        path += "/index.html";
      }
      if (!fs.existsSync(path)) {
        path = root + "/404.html";
        res.statusCode = 404;
      }
      const type = types[extname(path)] || "application/octet-stream";
      res.setHeader("Content-Type", type);
      res.setHeader("X-Content-Type-Options", "nosniff");
      if (type.startsWith("image") || type.startsWith("font") || type.startsWith("video"))
        res.setHeader("Cache-Control", "public, max-age=86400");
      let body = fs.readFileSync(path);
      if (type.startsWith("video/")) {
        res.setHeader("Accept-Ranges", "bytes");
        const total = body.length;
        if (req.headers.range) {
          const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
          const start = match?.[1] ? Number(match[1]) : Math.max(0, total - Number(match?.[2]));
          const end = match?.[1] && match[2] ? Math.min(total - 1, Number(match[2])) : total - 1;
          if (!match || (!match[1] && !match[2]) || start >= total || end < start) {
            res.writeHead(416, { "Content-Range": `bytes */${total}` });
            return res.end();
          }
          res.writeHead(206, {
            "Content-Range": `bytes ${start}-${end}/${total}`,
            "Content-Length": end - start + 1,
          });
          return res.end(body.subarray(start, end + 1));
        }
        res.setHeader("Content-Length", total);
      }
      if (
        /text|xml/.test(type) &&
        req.headers["accept-encoding"]?.includes("gzip")
      ) {
        res.setHeader("Content-Encoding", "gzip");
        body = gzipSync(body);
      }
      res.end(body);
    } catch {
      res.writeHead(400);
      res.end();
    }
  });
  return new Promise((ok, reject) =>
    server
      .on("error", reject)
      .listen(port, "127.0.0.1", () =>
        ok({ server, url: "http://127.0.0.1:" + server.address().port }),
      ),
  );
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  console.log((await serve(Number(process.env.PORT) || 4173)).url);
