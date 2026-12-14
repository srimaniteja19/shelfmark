// Database access for any Postgres behind DATABASE_URL.
// On Vercel: the Neon serverless driver over HTTP (quick cold starts).
// Locally, LOCAL_PG=1 switches to node-postgres so a plain local Postgres works too.
import 'server-only';
import { neon } from '@neondatabase/serverless';

let sql, pool;
export async function q(text, params = []) {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw Object.assign(new Error('DATABASE_URL is not set'), { code: 'NO_DB' });
  if (process.env.LOCAL_PG) {
    if (!pool) { const { default: pg } = await import('pg'); pool = new pg.Pool({ connectionString: url }); }
    return (await pool.query(text, params)).rows;
  }
  sql ||= neon(url);
  return sql.query(text, params);
}

import { SCHEMA, SCHEMA_CHECK } from '../schema.js';

let ready;
export function ensureSchema() {
  ready ||= (async () => {
    const [{ t }] = await q(SCHEMA_CHECK);
    if (!t) for (const s of SCHEMA) await q(s);
  })().catch(e => { ready = null; throw e; });
  return ready;
}
