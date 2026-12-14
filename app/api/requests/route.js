// Course requests from the library owner.
//   GET  -> every request with its messages and the modules built for it
//   POST { body } -> a new request (status "queued")
import { q, ensureSchema } from '@/lib/server/db';
import { currentUser, isAdmin, sameOrigin, json, fail } from '@/lib/server/auth';
import { listRequests } from '@/lib/server/requests';

export const dynamic = 'force-dynamic';

async function owner(req, write) {
  if (write && !sameOrigin(req)) return [null, json({ error: 'Cross-site request refused.' }, 403)];
  const user = await currentUser(req);
  if (!user) return [null, json({ error: 'Sign in first.' }, 401)];
  if (!(await isAdmin(user))) return [null, json({ error: 'Only the library owner can request courses.' }, 403)];
  await ensureSchema();
  return [user, null];
}

export async function GET(req) {
  try { const [, no] = await owner(req); if (no) return no; return json({ requests: await listRequests() }); }
  catch (e) { return fail(e); }
}

export async function POST(req) {
  try {
    const [user, no] = await owner(req, true); if (no) return no;
    const b = await req.json().catch(() => ({}));
    let body = String(b.body || '').trim().slice(0, 8000);
    if (b.kind === 'video') {
      const [m] = await q(`select id, title from modules where id = $1`, [String(b.module_id || '')]);
      if (!m) return json({ error: 'Pick the module the video is for.' }, 400);
      const chapter = b.chapter ? String(b.chapter).slice(0, 80) : null, length = ['short', 'overview', 'deep'].includes(b.length) ? b.length : 'overview';
      if (!body) body = `Video explainer for ${m.title}${chapter ? ` (${chapter})` : ''}.`;
      const [r] = await q(`insert into requests(user_id, body, kind, module_id, chapter, length) values ($1, $2, 'video', $3, $4, $5) returning id`, [user.id, body, m.id, chapter, length]);
      return json({ id: r.id }, 201);
    }
    if (body.length < 5) return json({ error: 'Describe what you want built.' }, 400);
    const [r] = await q(`insert into requests(user_id, body) values ($1, $2) returning id`, [user.id, body]);
    return json({ id: r.id }, 201);
  } catch (e) { return fail(e); }
}
