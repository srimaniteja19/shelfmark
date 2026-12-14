// Local dev server: serves the static site and runs the /api functions the way Vercel does.
// Usage: DATABASE_URL=postgres://... npm run dev   (any Postgres, e.g. a local one or Neon)
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = +process.env.PORT || 3000;
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
globalThis.__smQuery = (text, params) => pool.query(text, params).then(r => r.rows);

const routes = { '/api/progress': ['api/progress.js', {}] };
for (const a of ['signup', 'login', 'logout', 'me']) routes['/api/auth/' + a] = ['api/auth/[action].js', { action: a }];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const route = routes[url.pathname];
  if (route) {
    const chunks = []; for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks).toString();
    req.body = /json/.test(req.headers['content-type'] || '') && raw ? JSON.parse(raw) : raw;
    req.query = { ...Object.fromEntries(url.searchParams), ...route[1] };
    const mod = await import(join(root, route[0]));
    return mod.default(req, res);
  }
  let p = normalize(join(root, decodeURIComponent(url.pathname)));
  if (!p.startsWith(root)) { res.statusCode = 403; return res.end(); }
  try { if ((await stat(p)).isDirectory()) p = join(p, 'index.html'); res.setHeader('Content-Type', types[extname(p)] || 'application/octet-stream'); res.end(await readFile(p)); }
  catch { res.statusCode = 404; res.end('Not found'); }
}).listen(port, () => console.log(`Shelfmark on http://localhost:${port}`));
