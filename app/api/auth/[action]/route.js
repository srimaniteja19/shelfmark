// /api/auth/me (GET), /api/auth/signup, /api/auth/login, /api/auth/logout (POST)
import { q, ensureSchema } from '@/lib/server/db';
import { hashPassword, checkPassword, startSession, currentUser, endSession, sameOrigin, json, fail, signupMode, isAdmin } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const MAX_FAILS = 10, FAIL_WINDOW_MIN = 15;

export async function GET(req, { params }) {
  const { action } = await params;
  if (action !== 'me') return json({ error: 'Use POST.' }, 405);
  try {
    const user = await currentUser(req);
    return json({ user: user ? { email: user.email, admin: await isAdmin(user) } : null, signup: signupMode() });
  } catch (e) { return fail(e); }
}

export async function POST(req, { params }) {
  const { action } = await params;
  if (!sameOrigin(req)) return json({ error: 'Cross-site request refused.' }, 403);
  try {
    await ensureSchema();
    if (action === 'logout') return endSession(req, json({ ok: true }));

    const b = await req.json().catch(() => ({}));
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    if (!EMAIL.test(email)) return json({ error: 'Enter a valid email address.' }, 400);
    if (password.length < 8 || password.length > 200) return json({ error: 'Use a password of at least 8 characters.' }, 400);

    if (action === 'signup') {
      const mode = signupMode();
      if (mode === 'closed') return json({ error: 'Sign-ups are closed on this library.' }, 403);
      if (mode === 'code' && String(b.code || '').trim() !== process.env.SIGNUP_CODE) return json({ error: 'That invite code is not right.' }, 403);
      const taken = await q(`select 1 from users where email = $1`, [email]);
      if (taken.length) return json({ error: 'An account with this email already exists. Sign in instead.' }, 409);
      const [u] = await q(`insert into users(email, pass) values ($1, $2) returning id`, [email, await hashPassword(password)]);
      return startSession(json({ user: { email } }, 201), u.id);
    }

    if (action === 'login') {
      const [{ n }] = await q(`select count(*)::int as n from login_failures where email = $1 and at > now() - ($2 || ' minutes')::interval`, [email, String(FAIL_WINDOW_MIN)]);
      if (n >= MAX_FAILS) return json({ error: `Too many attempts. Try again in ${FAIL_WINDOW_MIN} minutes.` }, 429);
      const [u] = await q(`select id, pass from users where email = $1`, [email]);
      if (!u || !(await checkPassword(password, u.pass))) {
        await q(`insert into login_failures(email) values ($1)`, [email]);
        return json({ error: 'Email or password is wrong.' }, 401);
      }
      await q(`delete from login_failures where email = $1`, [email]);
      await q(`delete from sessions where expires_at < now()`);
      return startSession(json({ user: { email } }), u.id);
    }

    return json({ error: 'Unknown action.' }, 404);
  } catch (e) { return fail(e); }
}
