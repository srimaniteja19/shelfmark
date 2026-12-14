// Small helpers shared by the API functions: JSON replies, cookies,
// same-origin checks, password hashing and sessions.
import { randomBytes, scrypt as _scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { q, ensureSchema } from './db.js';

const scrypt = promisify(_scrypt);
export const COOKIE = 'sm_session';
export const SESSION_DAYS = 60;

export function send(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
}

export function body(req) {
  const b = req.body;
  if (b && typeof b === 'object') return b;
  if (typeof b === 'string' && b) { try { return JSON.parse(b); } catch { return {}; } }
  return {};
}

export function cookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('='); if (i < 0) continue;
    out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

const isLocal = req => /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '');
export function sessionCookie(req, token, maxAge) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${isLocal(req) ? '' : '; Secure'}`;
}

// Writes must come from this site (the cookie is SameSite=Lax as well).
export function sameOrigin(req) {
  const o = req.headers.origin;
  if (!o) return true;
  try { return new URL(o).host === req.headers.host; } catch { return false; }
}

export async function hashPassword(pw) {
  const salt = randomBytes(16);
  const key = await scrypt(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString('base64')}$${key.toString('base64')}`;
}
export async function checkPassword(pw, stored) {
  const [alg, N, r, p, salt, hash] = String(stored).split('$');
  if (alg !== 'scrypt') return false;
  const want = Buffer.from(hash, 'base64');
  const got = await scrypt(pw, Buffer.from(salt, 'base64'), want.length, { N: +N, r: +r, p: +p });
  return timingSafeEqual(want, got);
}

const sha = t => createHash('sha256').update(t).digest('base64url');

export async function newSession(userId) {
  const token = randomBytes(32).toString('base64url');
  await q(`insert into sessions(token, user_id, expires_at) values ($1, $2, now() + ($3 || ' days')::interval)`, [sha(token), userId, String(SESSION_DAYS)]);
  return token;
}

export async function currentUser(req) {
  const t = cookies(req)[COOKIE];
  if (!t) return null;
  await ensureSchema();
  const rows = await q(`select u.id, u.email from sessions s join users u on u.id = s.user_id where s.token = $1 and s.expires_at > now()`, [sha(t)]);
  return rows[0] || null;
}

export async function endSession(req) {
  const t = cookies(req)[COOKIE];
  if (t) await q(`delete from sessions where token = $1`, [sha(t)]);
}

export function fail(res, e) {
  if (e?.code === 'NO_DB') return send(res, 503, { error: 'The database is not connected yet. Add DATABASE_URL in Vercel.' });
  console.error(e);
  return send(res, 500, { error: 'Something went wrong on the server.' });
}
