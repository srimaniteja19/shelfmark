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
  `create table if not exists meta (key text primary key, value text not null)`,
  `create table if not exists highlights (id bigserial primary key, user_id bigint not null references users(id) on delete cascade, module_id text not null, ch text not null, unit int not null, start_at int not null, end_at int not null, quote text not null, note text not null default '', color text not null default 'lime', created_at timestamptz not null default now(), updated_at timestamptz not null default now())`,
  `create index if not exists highlights_user_idx on highlights(user_id, module_id)`,
  `create table if not exists activity (user_id bigint not null references users(id) on delete cascade, day date not null, parts int not null default 0, opens int not null default 0, primary key (user_id, day))`,
  `create table if not exists paths (key text primary key, name text not null, goal text not null default '', blurb text not null default '', modules jsonb not null default '[]', position int not null default 0, updated_at timestamptz not null default now())`,
  `create table if not exists user_paths (user_id bigint primary key references users(id) on delete cascade, path_key text not null references paths(key) on delete cascade, hours int not null default 4, started_on date not null default current_date, updated_at timestamptz not null default now())`,
  `alter table courses add column if not exists status text not null default 'published'`,
  `alter table modules add column if not exists status text not null default 'published'`,
  `alter table modules add column if not exists request_id bigint`,
  `alter table requests add column if not exists kind text not null default 'course'`,
  `alter table requests add column if not exists module_id text`,
  `alter table requests add column if not exists chapter text`,
  `alter table requests add column if not exists length text`,
  `create table if not exists videos (id bigserial primary key, module_id text not null references modules(id) on update cascade on delete cascade, request_id bigint, chapter text, title text not null, youtube_id text not null, seconds int not null default 0, status text not null default 'draft', created_at timestamptz not null default now(), updated_at timestamptz not null default now())`,
  `create index if not exists videos_module_idx on videos(module_id, status)`,
  `create table if not exists roadmaps (key text primary key, title text not null, subtitle text not null default '', source text not null default '', data jsonb not null, position int not null default 0, updated_at timestamptz not null default now())`,
  `create table if not exists roadmap_done (user_id bigint not null references users(id) on delete cascade, roadmap text not null references roadmaps(key) on delete cascade, item int not null, done_at timestamptz not null default now(), primary key (user_id, roadmap, item))`,
  `create table if not exists requests (id bigserial primary key, user_id bigint not null references users(id) on delete cascade, body text not null, status text not null default 'queued', messages jsonb not null default '[]', modules jsonb not null default '[]', created_at timestamptz not null default now(), updated_at timestamptz not null default now())`
];
// checks for the newest table, so databases made by an older version get the new tables and columns too
export const SCHEMA_CHECK = `select to_regclass('public.roadmap_done') is not null as t`;

export const UPSERT = {
  course: `insert into courses(key, hash, code, name, blurb, credit, parts, position, status, updated_at) values ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8,$9, now())
    on conflict (key) do update set hash=excluded.hash, code=excluded.code, name=excluded.name, blurb=excluded.blurb, credit=excluded.credit, parts=excluded.parts, position=excluded.position, status=excluded.status, updated_at=now()`,
  module: `insert into modules(id, course, no, ink, title, short, sub, parts, plates, minutes, added, cover_svg, source_html, html, cover_art, chapters, search_units, plates_js, status, request_id, updated_at)
    values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::jsonb,$17::jsonb,$18,$19,$20, now())
    on conflict (id) do update set status=excluded.status, request_id=coalesce(excluded.request_id, modules.request_id), course=excluded.course, no=excluded.no, ink=excluded.ink, title=excluded.title, short=excluded.short, sub=excluded.sub, parts=excluded.parts, plates=excluded.plates, minutes=excluded.minutes, added=excluded.added, cover_svg=excluded.cover_svg, source_html=excluded.source_html, html=excluded.html, cover_art=excluded.cover_art, chapters=excluded.chapters, search_units=excluded.search_units, plates_js=excluded.plates_js, updated_at=now()`,
  path: `insert into paths(key, name, goal, blurb, modules, position, updated_at) values ($1,$2,$3,$4,$5::jsonb,$6, now())
    on conflict (key) do update set name=excluded.name, goal=excluded.goal, blurb=excluded.blurb, modules=excluded.modules, position=excluded.position, updated_at=now()`,
  asset: `insert into assets(path, type, body, updated_at) values ($1,$2,$3, now()) on conflict (path) do update set type=excluded.type, body=excluded.body, updated_at=now()`
};

// parameters for UPSERT.module, processing the HTML on the way in
export function moduleParams(m, processed) {
  return [m.id, m.course, m.no, m.ink || 'lime', m.title, m.short || '', m.sub || '', m.parts || processed.chapters.filter(c => /^\d+$/.test(c.num)).length, m.plates || 0, m.minutes || 0, m.added || '',
    m.cover_svg || '', m.source_html, processed.html, processed.coverArt, JSON.stringify(processed.chapters), JSON.stringify(processed.searchUnits), m.plates_js || null,
    m.status === 'draft' ? 'draft' : 'published', m.request_id ? +m.request_id : null];
}
export const courseParams = c => [c.key, c.hash, c.code, c.name, c.blurb || '', c.credit ? JSON.stringify(c.credit) : null, JSON.stringify(c.parts || []), c.position || 0, c.status === 'draft' ? 'draft' : 'published'];
export const pathParams = p => [p.key, p.name, p.goal || '', p.blurb || '', JSON.stringify(p.modules || []), p.position || 0];
