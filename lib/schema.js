// The whole database: accounts, reading progress and every piece of content.
// Created on first use by the app and by the seed step (db/seed.mjs). Same SQL as db/schema.sql.
export const SCHEMA = [
  `create table if not exists users (id bigserial primary key, email text not null unique, pass text not null, created_at timestamptz not null default now())`,
  `create table if not exists sessions (token text primary key, user_id bigint not null references users(id) on delete cascade, expires_at timestamptz not null, created_at timestamptz not null default now())`,
  `create index if not exists sessions_user_idx on sessions(user_id)`,
  `create table if not exists progress (user_id bigint primary key references users(id) on delete cascade, data jsonb not null, updated_at timestamptz not null default now())`,
  `create table if not exists login_failures (email text not null, at timestamptz not null default now())`,
  `create index if not exists login_failures_idx on login_failures(email, at)`,
  `create table if not exists courses (key text primary key, hash text not null unique, code text not null, name text not null, blurb text not null default '', credit jsonb, parts jsonb not null default '[]', position int not null default 0, updated_at timestamptz not null default now())`,
  `create table if not exists modules (id text primary key, course text not null references courses(key) on update cascade on delete cascade, no int not null, ink text not null default 'lime', title text not null, short text not null default '', sub text not null default '', parts int not null default 0, plates int not null default 0, minutes int not null default 0, added text not null default '', cover_svg text not null default '', source_html text not null, html text not null, cover_art text not null default '', chapters jsonb not null default '[]', search_units jsonb not null default '[]', plates_js text, updated_at timestamptz not null default now(), unique (course, no))`,
  `create table if not exists assets (path text primary key, type text not null, body text not null, updated_at timestamptz not null default now())`,
  `create table if not exists meta (key text primary key, value text not null)`
];
export const SCHEMA_CHECK = `select to_regclass('public.meta') is not null as t`;

export const UPSERT = {
  course: `insert into courses(key, hash, code, name, blurb, credit, parts, position, updated_at) values ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8, now())
    on conflict (key) do update set hash=excluded.hash, code=excluded.code, name=excluded.name, blurb=excluded.blurb, credit=excluded.credit, parts=excluded.parts, position=excluded.position, updated_at=now()`,
  module: `insert into modules(id, course, no, ink, title, short, sub, parts, plates, minutes, added, cover_svg, source_html, html, cover_art, chapters, search_units, plates_js, updated_at)
    values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::jsonb,$17::jsonb,$18, now())
    on conflict (id) do update set course=excluded.course, no=excluded.no, ink=excluded.ink, title=excluded.title, short=excluded.short, sub=excluded.sub, parts=excluded.parts, plates=excluded.plates, minutes=excluded.minutes, added=excluded.added, cover_svg=excluded.cover_svg, source_html=excluded.source_html, html=excluded.html, cover_art=excluded.cover_art, chapters=excluded.chapters, search_units=excluded.search_units, plates_js=excluded.plates_js, updated_at=now()`,
  asset: `insert into assets(path, type, body, updated_at) values ($1,$2,$3, now()) on conflict (path) do update set type=excluded.type, body=excluded.body, updated_at=now()`
};

// parameters for UPSERT.module, processing the HTML on the way in
export function moduleParams(m, processed) {
  return [m.id, m.course, m.no, m.ink || 'lime', m.title, m.short || '', m.sub || '', m.parts || processed.chapters.filter(c => /^\d+$/.test(c.num)).length, m.plates || 0, m.minutes || 0, m.added || '',
    m.cover_svg || '', m.source_html, processed.html, processed.coverArt, JSON.stringify(processed.chapters), JSON.stringify(processed.searchUnits), m.plates_js || null];
}
export const courseParams = c => [c.key, c.hash, c.code, c.name, c.blurb || '', c.credit ? JSON.stringify(c.credit) : null, JSON.stringify(c.parts || []), c.position || 0];
