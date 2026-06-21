import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";

const root = process.cwd();
const port = Number(process.env.PORT || 5173);
const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png"
};

createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, `http://${req.headers.host}`).pathname);
  const nestedAsset = pathname.match(/^\/(?:admin|grower)\/assets\/(.+)$/);
  let file = resolve(root, `.${pathname}`);

  if (nestedAsset) file = resolve(root, "assets", nestedAsset[1]);
  if (file === root || pathname.endsWith("/")) file = join(file, "index.html");
  if (!existsSync(file) && /^\/(?:admin|grower)(?:\/|$)/.test(pathname)) file = join(root, "index.html");
  if (file !== root && !file.startsWith(root + sep)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  if (!existsSync(file) || statSync(file).isDirectory()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(port, () => {
  console.log(`Grower Portal V1 demo: http://localhost:${port}`);
});
