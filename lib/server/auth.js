// Accounts: password hashing, sessions and the signed-in user.
import 'server-only';
import { randomBytes, scrypt as _scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { NextResponse } from 'next/server';
import { q, ensureSchema } from './db.js';
import { COOKIE, SESSION_DAYS, makeCookieValue, readCookieValue, hashToken, cookieOptions } from './session.js';

const scrypt = promisify(_scrypt);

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

export async function startSession(res, userId) {
  const { token, value } = makeCookieValue();
  await q(`insert into sessions(token, user_id, expires_at) values ($1, $2, now() + ($3 || ' days')::interval)`, [hashToken(token), userId, String(SESSION_DAYS)]);
  res.cookies.set(COOKIE, value, cookieOptions(SESSION_DAYS * 86400));
  return res;
}

export async function currentUser(req) {
  const token = readCookieValue(req.cookies.get(COOKIE)?.value);
  if (!token) return null;
  await ensureSchema();
  const rows = await q(`select u.id, u.email from sessions s join users u on u.id = s.user_id where s.token = $1 and s.expires_at > now()`, [hashToken(token)]);
  return rows[0] || null;
}

export async function endSession(req, res) {
  const token = readCookieValue(req.cookies.get(COOKIE)?.value);
  if (token) await q(`delete from sessions where token = $1`, [hashToken(token)]);
  res.cookies.set(COOKIE, '', cookieOptions(0));
  return res;
}

// writes must come from this site (the cookie is SameSite=Lax as well)
export function sameOrigin(req) {
  const o = req.headers.get('origin');
  if (!o) return true;
  try { return new URL(o).host === req.headers.get('host'); } catch { return false; }
}

export const json = (body, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export function fail(e) {
  if (e?.code === 'NO_DB') return json({ error: 'The database is not connected yet. Add DATABASE_URL in Vercel.' }, 503);
  console.error(e);
  return json({ error: 'Something went wrong on the server.' }, 500);
}

export function signupMode() {
  if (String(process.env.SIGNUP || '').toLowerCase() === 'closed') return 'closed';
  return process.env.SIGNUP_CODE ? 'code' : 'open';
}

// The library owner: anyone listed in ADMIN_EMAILS, or (if it is not set) the first account created.
export async function isAdmin(user) {
  if (!user) return false;
  const list = String(process.env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  if (list.length) return list.includes(user.email.toLowerCase());
  const [first] = await q(`select min(id) as id from users`);
  return String(first?.id) === String(user.id);
}

// the signed-in user in a server component (pages read cookies, not a Request)
export async function userFromCookies() {
  const { cookies } = await import('next/headers');
  const jar = await cookies();
  return currentUser({ cookies: { get: n => jar.get(n) } });
}
