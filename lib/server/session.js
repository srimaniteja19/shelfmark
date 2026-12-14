// Session cookies: `<token>.<expiry>.<signature>`.
// The signature (HMAC-SHA256) lets proxy.js check sign-in without a database call;
// the API also checks the token against the sessions table, so sign-out really ends it.
import { createHmac, createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export const COOKIE = 'sm_session';
export const SESSION_DAYS = 60;

function secret() {
  const s = process.env.AUTH_SECRET || (process.env.DATABASE_URL || process.env.POSTGRES_URL ? 'shelfmark:' + (process.env.DATABASE_URL || process.env.POSTGRES_URL) : '');
  if (!s) throw Object.assign(new Error('AUTH_SECRET or DATABASE_URL must be set'), { code: 'NO_DB' });
  return createHash('sha256').update(s).digest();
}
const sign = v => createHmac('sha256', secret()).update(v).digest('base64url');

export function makeCookieValue() {
  const token = randomBytes(32).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  return { token, value: `${token}.${exp}.${sign(token + '.' + exp)}` };
}

// returns the token if the cookie is genuine and unexpired, else null
export function readCookieValue(v) {
  if (!v) return null;
  const [token, exp, sig] = v.split('.');
  if (!token || !exp || !sig || +exp * 1000 < Date.now()) return null;
  let want; try { want = Buffer.from(sign(token + '.' + exp)); } catch { return null; }
  const got = Buffer.from(sig);
  return want.length === got.length && timingSafeEqual(want, got) ? token : null;
}

export const hashToken = t => createHash('sha256').update(t).digest('base64url');

export function cookieOptions(maxAge) {
  return { httpOnly: true, sameSite: 'lax', path: '/', maxAge, secure: process.env.NODE_ENV === 'production' };
}
