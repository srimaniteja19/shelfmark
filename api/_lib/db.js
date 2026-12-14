// Database access. Works with any Postgres reachable through DATABASE_URL.
// On Vercel this is the Neon serverless driver over HTTP (fast on cold starts).
// The local dev server (dev/server.mjs) swaps in node-postgres via globalThis.__smQuery.
import { neon } from '@neondatabase/serverless';

let sql;
export function q(text, params = []) {
  if (globalThis.__smQuery) return globalThis.__smQuery(text, params);
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw Object.assign(new Error('DATABASE_URL is not set'), { code: 'NO_DB' });
  sql ||= neon(url);
  return sql.query(text, params);
}

// Tables are created on first use, so a fresh database needs no manual setup.
// The same SQL lives in db/schema.sql for reference.
const SCHEMA = [
  `create table if not exists users (
     id bigserial primary key,
     email text not null unique,
     pass text not null,
     created_at timestamptz not null default now())`,
  `create table if not exists sessions (
     token text primary key,
     user_id bigint not null references users(id) on delete cascade,
     expires_at timestamptz not null,
     created_at timestamptz not null default now())`,
  `create index if not exists sessions_user_idx on sessions(user_id)`,
  `create table if not exists progress (
     user_id bigint primary key references users(id) on delete cascade,
     data jsonb not null,
     updated_at timestamptz not null default now())`,
  `create table if not exists login_failures (
     email text not null,
     at timestamptz not null default now())`,
  `create index if not exists login_failures_idx on login_failures(email, at)`
];

let ready;
export function ensureSchema() {
  ready ||= (async () => {
    const [{ t }] = await q(`select to_regclass('public.login_failures') is not null as t`);
    if (!t) for (const s of SCHEMA) await q(s);
  })().catch(e => { ready = null; throw e; });
  return ready;
}
