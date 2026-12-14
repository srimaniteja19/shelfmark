// Reading activity per day, for the streak and the year heatmap.
//   GET  -> { days: [{ day: 'YYYY-MM-DD', parts, opens }] } for the last 400 days
//   POST { day: 'YYYY-MM-DD' (your local date), parts?: n, opens?: n }
import { q, ensureSchema } from '@/lib/server/db';
import { currentUser, sameOrigin, json, fail } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const user = await currentUser(req);
    if (!user) return json({ error: 'Sign in first.' }, 401);
    const rows = await q(`select to_char(day, 'YYYY-MM-DD') as day, parts, opens from activity where user_id = $1 and day > current_date - 400 order by day`, [user.id]);
    return json({ days: rows });
  } catch (e) { return fail(e); }
}

export async function POST(req) {
  if (!sameOrigin(req)) return json({ error: 'Cross-site request refused.' }, 403);
  try {
    const user = await currentUser(req);
    if (!user) return json({ error: 'Sign in first.' }, 401);
    await ensureSchema();
    const b = await req.json().catch(() => ({}));
    const day = String(b.day || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Math.abs(Date.parse(day + 'T12:00:00Z') - Date.now()) > 2.5 * 86400e3) return json({ error: 'Bad day.' }, 400);
    const parts = Math.max(0, Math.min(50, b.parts | 0)), opens = Math.max(0, Math.min(50, b.opens | 0));
    await q(`insert into activity(user_id, day, parts, opens) values ($1, $2::date, $3, $4)
      on conflict (user_id, day) do update set parts = activity.parts + excluded.parts, opens = activity.opens + excluded.opens`, [user.id, day, parts, opens]);
    return json({ ok: true });
  } catch (e) { return fail(e); }
}
