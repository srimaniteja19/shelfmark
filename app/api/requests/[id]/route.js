// Act on a request: { action: 'publish' | 'sendback' | 'cancel', comment? }
//   publish  -> its draft modules (and any draft course they belong to) go live
//   sendback -> back in the queue with your comment, for another round
import { revalidatePath } from 'next/cache';
import { q } from '@/lib/server/db';
import { currentUser, isAdmin, sameOrigin, json, fail } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';
const msg = (who, text) => JSON.stringify([{ who, text, at: new Date().toISOString() }]);

export async function POST(req, { params }) {
  if (!sameOrigin(req)) return json({ error: 'Cross-site request refused.' }, 403);
  try {
    const user = await currentUser(req);
    if (!user || !(await isAdmin(user))) return json({ error: 'Only the library owner can do that.' }, 403);
    const id = +(await params).id, b = await req.json().catch(() => ({}));
    const [r] = await q(`select id, status from requests where id = $1`, [id]);
    if (!r) return json({ error: 'No such request.' }, 404);
    const comment = String(b.comment || '').trim().slice(0, 4000);

    if (b.action === 'publish') {
      await q(`update modules set status = 'published', updated_at = now() where request_id = $1`, [id]);
      await q(`update videos set status = 'published', updated_at = now() where request_id = $1`, [id]);
      await q(`update courses set status = 'published', updated_at = now() where status = 'draft' and key in (select course from modules where request_id = $1)`, [id]);
      await q(`update requests set status = 'published', messages = messages || $2::jsonb, updated_at = now() where id = $1`, [id, msg('you', comment || 'Published.')]);
      revalidatePath('/', 'layout');
    } else if (b.action === 'sendback') {
      if (!comment) return json({ error: 'Say what to change.' }, 400);
      await q(`update requests set status = 'queued', messages = messages || $2::jsonb, updated_at = now() where id = $1`, [id, msg('you', comment)]);
    } else if (b.action === 'cancel') {
      await q(`update requests set status = 'cancelled', messages = messages || $2::jsonb, updated_at = now() where id = $1`, [id, msg('you', comment || 'Cancelled.')]);
    } else return json({ error: 'Unknown action.' }, 400);
    return json({ ok: true });
  } catch (e) { return fail(e); }
}
