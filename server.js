const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const DIR = path.join(__dirname, "public");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

http
  .createServer((req, res) => {
    let file = req.url === "/" ? "/index.html" : req.url;
    file = path.join(DIR, path.normalize(file));

    // stay inside public/
    if (!file.startsWith(DIR)) {
      res.writeHead(403);
      return res.end();
    }

    fs.readFile(file, (err, data) => {
      if (err) {
        // SPA fallback — serve index.html for any missing route
        fs.readFile(path.join(DIR, "index.html"), (e2, html) => {
          if (e2) { res.writeHead(500); return res.end(); }
          res.writeHead(200, {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-cache",
          });
          res.end(html);
        });
        return;
      }
      const ext = path.extname(file);
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=31536000",
      });
      res.end(data);
    });
  })
  .listen(PORT, () => console.log(`Listening on :${PORT}`));
