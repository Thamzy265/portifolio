// Serves the static export in out/ the way Netlify does (/projects → projects.html).
// Used by the Playwright e2e tests. Usage: node scripts/serve-out.mjs [port]
// SERVE_ROOT=<dir> serves another folder (the unit tests use it).
import { createServer } from 'node:http';
import { readdir, readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.SERVE_ROOT ? resolve(process.env.SERVE_ROOT) + sep : fileURLToPath(new URL('../out/', import.meta.url));
const PORT = Number(process.argv[2] || process.env.PORT || 4321);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.mp4': 'video/mp4',
  '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.txt': 'text/plain', '.xml': 'application/xml', '.ico': 'image/x-icon',
};

// Match file names exactly, as Netlify (Linux) does, even on a case-insensitive filesystem.
async function exactCase(file) {
  let dir = ROOT;
  for (const part of relative(ROOT, file).split(sep)) {
    if (!(await readdir(dir)).includes(part)) return false;
    dir = join(dir, part);
  }
  return true;
}

async function find(path) {
  const clean = normalize(path).replace(/^(\.\.[/\\])+/, '');
  for (const p of [clean, `${clean}.html`, join(clean, 'index.html')]) {
    const file = join(ROOT, p);
    if (!file.startsWith(ROOT)) return null;
    try {
      if ((await stat(file)).isFile() && (await exactCase(file))) return file;
    } catch {}
  }
  return null;
}

/**
 * One byte range from a Range header (RFC 9110 §14.1.2): "a-b", "a-" or the
 * suffix "-n", clamped to the file. null: ignore the header and send it all
 * (multiple ranges, junk). 'unsatisfiable': answer 416.
 */
function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === '' && m[2] === '')) return null;
  let start;
  let end;
  if (m[1] === '') {
    const n = Number(m[2]);
    if (n === 0) return 'unsatisfiable';
    start = Math.max(0, size - n);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start >= size || start > end) return 'unsatisfiable';
  return { start, end };
}

createServer(async (req, res) => {
  try {
    let path;
    try {
      path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    } catch {
      res.writeHead(400, { 'content-type': 'text/plain' }).end('Bad request');
      return;
    }
    const file = await find(path);
    if (!file) {
      // Like Netlify: unknown paths get the site's 404.html with status 404.
      const page = await find('/404.html');
      if (page) res.writeHead(404, { 'content-type': TYPES['.html'] }).end(await readFile(page));
      else res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
      return;
    }
    const body = await readFile(file);
    const type = TYPES[extname(file)] || 'application/octet-stream';
    const range = req.headers.range ? parseRange(req.headers.range, body.length) : null;
    if (range === 'unsatisfiable') {
      res.writeHead(416, { 'content-range': `bytes */${body.length}` }).end();
      return;
    }
    if (range) {
      const { start, end } = range;
      res.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${start}-${end}/${body.length}`, 'content-length': end - start + 1 });
      res.end(body.subarray(start, end + 1));
      return;
    }
    res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': body.length });
    res.end(body);
  } catch {
    // Never let one bad request take the test server down.
    if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/plain' });
    res.end();
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Serving out/ on http://127.0.0.1:${PORT}`));
