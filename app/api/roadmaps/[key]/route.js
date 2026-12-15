// A roadmap on the Resources tab.
//   GET                                   -> the items you've ticked as learned
//   POST { item, done }                   -> tick or untick one concept
//   PATCH { item, kind, url }  (owner)    -> save the real link for one article or video ('' clears it)
import { revalidatePath } from 'next/cache';
import { q, ensureSchema } from '@/lib/server/db';
import { currentUser, sameOrigin, json, fail, isAdmin } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  try {
    const user = await currentUser(req); if (!user) return json({ error: 'Sign in first.' }, 401);
    await ensureSchema();
    const { key } = await params;
    const rows = await q(`select item from roadmap_done where user_id = $1 and roadmap = $2`, [user.id, key]);
    return json({ done: rows.map(r => r.item) });
  } catch (e) { return fail(e); }
}

export async function POST(req, { params }) {
  if (!sameOrigin(req)) return json({ error: 'Cross-site request refused.' }, 403);
  try {
    const user = await currentUser(req); if (!user) return json({ error: 'Sign in first.' }, 401);
    await ensureSchema();
    const { key } = await params, b = await req.json().catch(() => ({})), item = b.item | 0;
    if (!item) return json({ error: 'Which concept?' }, 400);
    if (b.done) await q(`insert into roadmap_done(user_id, roadmap, item) values ($1,$2,$3) on conflict do nothing`, [user.id, key, item]);
    else await q(`delete from roadmap_done where user_id = $1 and roadmap = $2 and item = $3`, [user.id, key, item]);
    return json({ ok: true });
  } catch (e) { return fail(e); }
}

export async function PATCH(req, { params }) {
  if (!sameOrigin(req)) return json({ error: 'Cross-site request refused.' }, 403);
  try {
    const user = await currentUser(req); if (!user) return json({ error: 'Sign in first.' }, 401);
    if (!(await isAdmin(user))) return json({ error: 'Only the owner can change links.' }, 403);
    const { key } = await params, b = await req.json().catch(() => ({}));
    const item = b.item | 0, kind = b.kind === 'video' ? 'video' : 'article', url = String(b.url || '').trim();
    if (url && !/^https?:\/\/[^\s]+$/i.test(url)) return json({ error: 'Paste a full link starting with https://' }, 400);
    const [r] = await q(`select data from roadmaps where key = $1`, [key]); if (!r) return json({ error: 'No such roadmap.' }, 404);
    const it = r.data.items.find(i => i.n === item); if (!it?.[kind]) return json({ error: 'No such resource.' }, 404);
    if (url) it[kind].url = url.slice(0, 600); else delete it[kind].url;
    await q(`update roadmaps set data = $2::jsonb, updated_at = now() where key = $1`, [key, JSON.stringify(r.data)]);
    revalidatePath('/library/resources');
    return json({ ok: true, url: it[kind].url || null });
  } catch (e) { return fail(e); }
}
