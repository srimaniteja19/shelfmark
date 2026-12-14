// /api/auth/signup, /api/auth/login, /api/auth/logout, /api/auth/me
import { q, ensureSchema } from '../_lib/db.js';
import { send, body, sameOrigin, hashPassword, checkPassword, newSession, currentUser, endSession, sessionCookie, fail, SESSION_DAYS } from '../_lib/http.js';

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const MAX_FAILS = 10, FAIL_WINDOW_MIN = 15;

export default async function handler(req, res) {
  const action = String(req.query?.action || '');
  try {
    if (action === 'me') {
      if (req.method !== 'GET') return send(res, 405, { error: 'Use GET.' });
      const user = await currentUser(req);
      return send(res, 200, { user: user ? { email: user.email } : null, signup: signupMode() });
    }

    if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
    if (!sameOrigin(req)) return send(res, 403, { error: 'Cross-site request refused.' });
    await ensureSchema();

    if (action === 'logout') {
      await endSession(req);
      return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) });
    }

    const b = body(req);
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    if (!EMAIL.test(email)) return send(res, 400, { error: 'Enter a valid email address.' });
    if (password.length < 8 || password.length > 200) return send(res, 400, { error: 'Use a password of at least 8 characters.' });

    if (action === 'signup') {
      const mode = signupMode();
      if (mode === 'closed') return send(res, 403, { error: 'Sign-ups are closed on this library.' });
      if (mode === 'code' && String(b.code || '').trim() !== process.env.SIGNUP_CODE) return send(res, 403, { error: 'That invite code is not right.' });
      const taken = await q(`select 1 from users where email = $1`, [email]);
      if (taken.length) return send(res, 409, { error: 'An account with this email already exists. Sign in instead.' });
      const [u] = await q(`insert into users(email, pass) values ($1, $2) returning id`, [email, await hashPassword(password)]);
      const token = await newSession(u.id);
      return send(res, 201, { user: { email } }, { 'Set-Cookie': sessionCookie(req, token, SESSION_DAYS * 86400) });
    }

    if (action === 'login') {
      const [{ n }] = await q(`select count(*)::int as n from login_failures where email = $1 and at > now() - ($2 || ' minutes')::interval`, [email, String(FAIL_WINDOW_MIN)]);
      if (n >= MAX_FAILS) return send(res, 429, { error: `Too many attempts. Try again in ${FAIL_WINDOW_MIN} minutes.` });
      const [u] = await q(`select id, pass from users where email = $1`, [email]);
      if (!u || !(await checkPassword(password, u.pass))) {
        await q(`insert into login_failures(email) values ($1)`, [email]);
        return send(res, 401, { error: 'Email or password is wrong.' });
      }
      await q(`delete from login_failures where email = $1`, [email]);
      await q(`delete from sessions where expires_at < now()`);
      const token = await newSession(u.id);
      return send(res, 200, { user: { email } }, { 'Set-Cookie': sessionCookie(req, token, SESSION_DAYS * 86400) });
    }

    return send(res, 404, { error: 'Unknown action.' });
  } catch (e) { return fail(res, e); }
}

// SIGNUP=closed turns sign-ups off; SIGNUP_CODE makes them invite-only.
function signupMode() {
  if (String(process.env.SIGNUP || '').toLowerCase() === 'closed') return 'closed';
  return process.env.SIGNUP_CODE ? 'code' : 'open';
}
