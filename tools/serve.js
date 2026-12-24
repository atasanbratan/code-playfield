import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, relative, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const port = Number(process.env.PORT || 8080);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".bin": "application/octet-stream",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, "http://localhost");
    const decoded = decodeURIComponent(url.pathname);
    let filePath = resolve(root, "." + decoded);
    const relativePath = relative(root, filePath);
    // Serve only project files; never expose other folders or hidden Git data.
    if (relativePath === ".." || relativePath.startsWith(".." + sep)
      || relativePath.split(sep).some((part) => part.startsWith("."))) {
      response.writeHead(403).end("Forbidden");
      return;
    }

    if ((await stat(filePath)).isDirectory()) filePath = resolve(filePath, "index.html");
    const contentType = types[extname(filePath)];
    if (!contentType) {
      response.writeHead(404).end("Not found");
      return;
    }

    const content = await readFile(filePath);
    response.writeHead(200, { "Content-Type": contentType, "Cache-Control": "no-store" });
    response.end(content);
  } catch {
    response.writeHead(404).end("Not found");
  }
});

// Local development only. Production is served by GitHub Pages.
server.listen(port, "127.0.0.1", () => {
  console.log("Play at http://127.0.0.1:" + port + "/");
});
