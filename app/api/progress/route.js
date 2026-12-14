// GET: the signed-in reader's saved progress.
// PUT: merge this browser's progress into the saved copy and return the result.
// Merging (not overwriting) means two devices never undo each other's reading.
import { q, ensureSchema } from '@/lib/server/db';
import { currentUser, sameOrigin, json, fail } from '@/lib/server/auth';
import { clean, merge } from '@/lib/server/merge';

export const dynamic = 'force-dynamic';
const MAX_BYTES = 256 * 1024;

export async function GET(req) {
  try {
    const user = await currentUser(req);
    if (!user) return json({ error: 'Sign in to sync your progress.' }, 401);
    const [row] = await q(`select data, updated_at from progress where user_id = $1`, [user.id]);
    return json({ data: row?.data || { books: {} }, updated_at: row?.updated_at || null });
  } catch (e) { return fail(e); }
}

export async function PUT(req) {
  if (!sameOrigin(req)) return json({ error: 'Cross-site request refused.' }, 403);
  try {
    const user = await currentUser(req);
    if (!user) return json({ error: 'Sign in to sync your progress.' }, 401);
    await ensureSchema();
    const incoming = clean((await req.json().catch(() => ({}))).data);
    if (JSON.stringify(incoming).length > MAX_BYTES) return json({ error: 'Progress data is too large.' }, 413);
    const [row] = await q(`select data from progress where user_id = $1`, [user.id]);
    const merged = merge(row?.data || { books: {} }, incoming);
    const [out] = await q(
      `insert into progress(user_id, data, updated_at) values ($1, $2::jsonb, now())
       on conflict (user_id) do update set data = excluded.data, updated_at = now()
       returning updated_at`, [user.id, JSON.stringify(merged)]);
    return json({ data: merged, updated_at: out.updated_at });
  } catch (e) { return fail(e); }
}
