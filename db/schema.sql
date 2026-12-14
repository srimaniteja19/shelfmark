-- Shelfmark database (Postgres): accounts, progress and all content.
-- The app and db/seed.mjs create these on first use; this file is for reference or to run by hand.

create table if not exists users (id bigserial primary key, email text not null unique, pass text not null, created_at timestamptz not null default now());

create table if not exists sessions (token text primary key, user_id bigint not null references users(id) on delete cascade, expires_at timestamptz not null, created_at timestamptz not null default now());

create index if not exists sessions_user_idx on sessions(user_id);

create table if not exists progress (user_id bigint primary key references users(id) on delete cascade, data jsonb not null, updated_at timestamptz not null default now());

create table if not exists login_failures (email text not null, at timestamptz not null default now());

create index if not exists login_failures_idx on login_failures(email, at);

create table if not exists courses (key text primary key, hash text not null unique, code text not null, name text not null, blurb text not null default '', credit jsonb, parts jsonb not null default '[]', position int not null default 0, updated_at timestamptz not null default now());

create table if not exists modules (id text primary key, course text not null references courses(key) on update cascade on delete cascade, no int not null, ink text not null default 'lime', title text not null, short text not null default '', sub text not null default '', parts int not null default 0, plates int not null default 0, minutes int not null default 0, added text not null default '', cover_svg text not null default '', source_html text not null, html text not null, cover_art text not null default '', chapters jsonb not null default '[]', search_units jsonb not null default '[]', plates_js text, updated_at timestamptz not null default now(), unique (course, no));

create table if not exists assets (path text primary key, type text not null, body text not null, updated_at timestamptz not null default now());

create table if not exists meta (key text primary key, value text not null);
