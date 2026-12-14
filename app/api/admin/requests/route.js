// The request queue, for the builder (this Claude chat). Authorization: Bearer <ADMIN_TOKEN>.
//   GET  ?status=queued        -> requests (all of them without ?status)
//   POST { id, status?: 'building' | 'ready', message?, modules?: [ids] } -> update one, adding a message from Claude
import { timingSafeEqual } from 'node:crypto';
import { q, ensureSchema } from '@/lib/server/db';
import { json, fail } from '@/lib/server/auth';
import { listRequests } from '@/lib/server/requests';

export const dynamic = 'force-dynamic';
function authorized(req) {
  const want = process.env.ADMIN_TOKEN, got = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!want || want.length < 24 || !got) return false;
  const a = Buffer.from(want), b = Buffer.from(got);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req) {
  if (!authorized(req)) return json({ error: 'Unauthorized.' }, 401);
  try {
    await ensureSchema();
    const status = new URL(req.url).searchParams.get('status');
    const all = await listRequests();
    return json({ requests: status ? all.filter(r => r.status === status) : all });
  } catch (e) { return fail(e); }
}

export async function POST(req) {
  if (!authorized(req)) return json({ error: 'Unauthorized.' }, 401);
  try {
    await ensureSchema();
    const b = await req.json().catch(() => ({}));
    const id = +b.id;
    const status = ['queued', 'building', 'ready', 'published', 'cancelled'].includes(b.status) ? b.status : null;
    const message = String(b.message || '').trim().slice(0, 8000);
    const [r] = await q(`update requests set status = coalesce($2, status),
        messages = case when $3 = '' then messages else messages || jsonb_build_array(jsonb_build_object('who', 'claude', 'text', $3, 'at', now())) end,
        modules = case when $4::jsonb is null then modules else $4::jsonb end, updated_at = now()
      where id = $1 returning id, status`, [id, status, message, Array.isArray(b.modules) ? JSON.stringify(b.modules) : null]);
    return r ? json({ ok: true, request: r }) : json({ error: 'No such request.' }, 404);
  } catch (e) { return fail(e); }
}
