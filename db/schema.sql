-- Shelfmark database schema (Postgres). The API creates these tables on first use;
-- this file is here for reference or to run by hand in the Neon SQL editor.

create table if not exists users (
  id bigserial primary key,
  email text not null unique,
  pass text not null,                      -- scrypt hash, never the password
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  token text primary key,                  -- sha-256 of the cookie value
  user_id bigint not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists sessions_user_idx on sessions(user_id);

create table if not exists progress (
  user_id bigint primary key references users(id) on delete cascade,
  data jsonb not null,                     -- { books: { <id>: {read, finished, last, ...} }, skin }
  updated_at timestamptz not null default now()
);

create table if not exists login_failures (
  email text not null,
  at timestamptz not null default now()
);
create index if not exists login_failures_idx on login_failures(email, at);
