// Your learning path.
//   GET    -> { mine: { path, hours, started_on } | null }
//   POST   { path, hours } -> start (or switch to) a path at this weekly pace; keeps the start date when only the pace changes
//   DELETE -> leave the path
import { q, ensureSchema } from '@/lib/server/db';
import { currentUser, sameOrigin, json, fail } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

async function mine(uid) {
  const [r] = await q(`select path_key as path, hours, to_char(started_on, 'YYYY-MM-DD') as started_on from user_paths where user_id = $1`, [uid]);
  return r || null;
}

export async function GET(req) {
  try {
    const user = await currentUser(req);
    if (!user) return json({ error: 'Sign in first.' }, 401);
    await ensureSchema();
    return json({ mine: await mine(user.id) });
  } catch (e) { return fail(e); }
}

export async function POST(req) {
  if (!sameOrigin(req)) return json({ error: 'Cross-site request refused.' }, 403);
  try {
    const user = await currentUser(req);
    if (!user) return json({ error: 'Sign in first.' }, 401);
    await ensureSchema();
    const b = await req.json().catch(() => ({}));
    const hours = Math.max(1, Math.min(20, b.hours | 0 || 4));
    const [p] = await q(`select key from paths where key = $1`, [String(b.path || '')]);
    if (!p) return json({ error: 'No such path.' }, 404);
    const day = /^\d{4}-\d{2}-\d{2}$/.test(b.today || '') ? b.today : null;
    await q(`insert into user_paths(user_id, path_key, hours, started_on) values ($1, $2, $3, coalesce($4::date, current_date))
      on conflict (user_id) do update set hours = excluded.hours, updated_at = now(),
        started_on = case when user_paths.path_key = excluded.path_key then user_paths.started_on else excluded.started_on end,
        path_key = excluded.path_key`, [user.id, p.key, hours, day]);
    return json({ mine: await mine(user.id) });
  } catch (e) { return fail(e); }
}

export async function DELETE(req) {
  if (!sameOrigin(req)) return json({ error: 'Cross-site request refused.' }, 403);
  try {
    const user = await currentUser(req);
    if (!user) return json({ error: 'Sign in first.' }, 401);
    await q(`delete from user_paths where user_id = $1`, [user.id]);
    return json({ mine: null });
  } catch (e) { return fail(e); }
}
