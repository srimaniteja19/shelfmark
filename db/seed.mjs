// Runs before `next build`. If db/seed.json exists and the database has not loaded this version
// of it yet, it writes every course, module and asset into Postgres. Once the content is in the
// database the seed file can be deleted; this step then does nothing.
import { existsSync, readFileSync } from 'node:fs';
import { SCHEMA, SCHEMA_CHECK, UPSERT, moduleParams, courseParams, pathParams } from '../lib/schema.js';
import { processModule } from '../lib/process.js';
import { makeCatalog } from '../lib/catalog.js';

const FILE = new URL('./seed.json', import.meta.url);
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;

async function db() {
  if (process.env.LOCAL_PG) { const { default: pg } = await import('pg'); const pool = new pg.Pool({ connectionString: url }); return { q: (t, p) => pool.query(t, p).then(r => r.rows), end: () => pool.end() }; }
  const { neon } = await import('@neondatabase/serverless'); const sql = neon(url); return { q: (t, p) => sql.query(t, p), end: () => {} };
}

if (!existsSync(FILE)) { console.log('[seed] no db/seed.json, nothing to load'); process.exit(0); }
if (!url) { console.log('[seed] DATABASE_URL is not set, skipping'); process.exit(0); }

const seed = JSON.parse(readFileSync(FILE, 'utf8'));
const { q, end } = await db();
try {
  const [{ t }] = await q(SCHEMA_CHECK);
  if (!t) for (const s of SCHEMA) await q(s);
  const [done] = await q(`select value from meta where key = 'seed_version'`);
  if (done?.value === seed.version) { console.log(`[seed] version ${seed.version} already loaded`); }
  else {
    const cat = makeCatalog({ courses: seed.courses, books: seed.modules.map(m => ({ ...m, track: m.course })) });
    for (const c of seed.courses) await q(UPSERT.course, courseParams(c));
    for (const m of seed.modules) await q(UPSERT.module, moduleParams(m, processModule(m.source_html, cat.pathForHash)));
    for (const a of seed.assets) await q(UPSERT.asset, [a.path, a.type, a.body]);
    for (const p of seed.paths || []) await q(UPSERT.path, pathParams(p));
    await q(`insert into meta(key, value) values ('seed_version', $1) on conflict (key) do update set value = excluded.value`, [seed.version]);
    console.log(`[seed] loaded ${seed.courses.length} courses, ${seed.modules.length} modules, ${seed.assets.length} assets, ${(seed.paths || []).length} paths (version ${seed.version})`);
  }
} catch (e) {
  console.error('[seed] failed:', e.message); process.exitCode = 1;
} finally { await end(); }
