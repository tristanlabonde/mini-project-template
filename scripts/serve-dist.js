#!/usr/bin/env node
// ============================================================
// Serveur statique minimal pour dist/ avec fallback SPA.
// Utilisé pour les screenshots headless (vite preview bloque
// firefox --headless dans ce sandbox).
//
// Usage : node scripts/serve-dist.js [port=4180]
//   puis : node scripts/devlog.js shot <nom> http://localhost:4180/stats
//   (devlog réécrit localhost en IP du conteneur automatiquement)
// ============================================================
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = join(ROOT, 'dist');
const PORT = parseInt(process.argv[2] || '4180', 10);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

createServer((req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/') p = '/index.html';
    let file = normalize(join(DIST, p));
    // fallback SPA : route sans extension -> index.html
    if (!existsSync(file) || statSync(file).isDirectory()) {
      if (!extname(p)) file = join(DIST, 'index.html');
      else {
        res.writeHead(404).end('not found');
        return;
      }
    }
    const body = readFileSync(file);
    res.writeHead(200, {
      'Content-Type': MIME[extname(file)] || 'application/octet-stream',
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
    });
    res.end(body);
  } catch (err) {
    res.writeHead(500).end(String(err));
  }
}).listen(PORT, '0.0.0.0', () => {
  console.log(`📦 dist/ servi sur http://0.0.0.0:${PORT} (fallback SPA)`);
});
