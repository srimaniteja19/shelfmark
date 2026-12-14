// Act on a request: { action: 'publish' | 'sendback' | 'cancel' | 'attach', comment?, youtube?, title? }
//   attach   -> (video requests) your YouTube link goes onto the module page and the request is done
//   publish  -> its draft modules (and any draft course they belong to) go live
//   sendback -> back in the queue with your comment, for another round
import { revalidatePath } from 'next/cache';
import { q } from '@/lib/server/db';
import { currentUser, isAdmin, sameOrigin, json, fail } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';
// youtu.be/ID, youtube.com/watch?v=ID, /shorts/ID, /embed/ID, /live/ID, or the bare 11-character ID
const ytId = s => { s = s.trim(); if (/^[\w-]{11}$/.test(s)) return s;
  try { const u = new URL(s.startsWith('http') ? s : 'https://' + s), h = u.hostname.replace(/^(www|m|music)\./, '');
    const id = h === 'youtu.be' ? u.pathname.slice(1, 12) : /(^|\.)youtube(-nocookie)?\.com$/.test(h) ? (u.searchParams.get('v') || u.pathname.match(/\/(?:shorts|embed|live|video|v)\/([\w-]{11})/)?.[1] || '') : '';
    return /^[\w-]{11}$/.test(id) ? id : null; } catch { return null; } };
const msg = (who, text) => JSON.stringify([{ who, text, at: new Date().toISOString() }]);

export async function POST(req, { params }) {
  if (!sameOrigin(req)) return json({ error: 'Cross-site request refused.' }, 403);
  try {
    const user = await currentUser(req);
    if (!user || !(await isAdmin(user))) return json({ error: 'Only the library owner can do that.' }, 403);
    const id = +(await params).id, b = await req.json().catch(() => ({}));
    const [r] = await q(`select r.id, r.status, r.kind, r.module_id, r.chapter, m.title as module_title from requests r left join modules m on m.id = r.module_id where r.id = $1`, [id]);
    if (!r) return json({ error: 'No such request.' }, 404);
    const comment = String(b.comment || '').trim().slice(0, 4000);

    if (b.action === 'attach') {
      if (r.kind !== 'video' || !r.module_id) return json({ error: 'Only video requests take a YouTube link.' }, 400);
      const yt = ytId(String(b.youtube || ''));
      if (!yt) return json({ error: 'That does not look like a YouTube link. Paste the video\'s share link, like https://youtu.be/abc123XYZ_0' }, 400);
      const title = String(b.title || '').trim().slice(0, 140) || `${r.module_title}${r.chapter ? ` · ${r.chapter}` : ''}`;
      await q(`delete from videos where request_id = $1`, [id]);
      await q(`insert into videos(module_id, request_id, chapter, title, youtube_id, seconds, status) values ($1,$2,$3,$4,$5,$6,'published')`, [r.module_id, id, r.chapter, title, yt, Math.max(0, b.seconds | 0)]);
      await q(`update requests set status = 'published', messages = messages || $2::jsonb, updated_at = now() where id = $1`, [id, msg('you', `Added the video: https://youtu.be/${yt}`)]);
      revalidatePath('/', 'layout');
    } else if (b.action === 'publish') {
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
