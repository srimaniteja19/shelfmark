// Your highlights and margin notes.
//   GET    ?module=<id>   -> highlights in one module (or all of them without ?module)
//   POST   { module, ch, unit, start, end, quote, note?, color? } -> the new highlight
//   PATCH  { id, note?, color? }
//   DELETE ?id=<id>
import { q, ensureSchema } from '@/lib/server/db';
import { currentUser, sameOrigin, json, fail } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';
const COLORS = ['lime', 'pink', 'cyan', 'yellow'];
const COLS = `id, module_id as module, ch, unit, start_at as start, end_at as "end", quote, note, color, created_at, updated_at`;
const ID = /^[\w-]{1,60}$/;

async function who(req, write) {
  if (write && !sameOrigin(req)) return [null, json({ error: 'Cross-site request refused.' }, 403)];
  const user = await currentUser(req);
  if (!user) return [null, json({ error: 'Sign in first.' }, 401)];
  await ensureSchema();
  return [user, null];
}

export async function GET(req) {
  try {
    const [user, no] = await who(req); if (no) return no;
    const mod = new URL(req.url).searchParams.get('module');
    const rows = mod ? await q(`select ${COLS} from highlights where user_id = $1 and module_id = $2 order by ch, unit, start_at`, [user.id, mod])
      : await q(`select ${COLS} from highlights where user_id = $1 order by module_id, created_at`, [user.id]);
    return json({ highlights: rows });
  } catch (e) { return fail(e); }
}

export async function POST(req) {
  try {
    const [user, no] = await who(req, true); if (no) return no;
    const b = await req.json().catch(() => ({}));
    const start = +b.start, end = +b.end, unit = +b.unit;
    if (!ID.test(b.module || '') || !ID.test(b.ch || '') || !Number.isInteger(unit) || unit < 0 || !Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end <= start)
      return json({ error: 'That selection could not be saved.' }, 400);
    const quote = String(b.quote || '').slice(0, 2000), note = String(b.note || '').slice(0, 4000), color = COLORS.includes(b.color) ? b.color : 'lime';
    const [{ n }] = await q(`select count(*)::int as n from highlights where user_id = $1`, [user.id]);
    if (n >= 5000) return json({ error: 'You have reached 5,000 highlights.' }, 400);
    const [row] = await q(`insert into highlights(user_id, module_id, ch, unit, start_at, end_at, quote, note, color) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning ${COLS}`,
      [user.id, b.module, b.ch, unit, start, end, quote, note, color]);
    return json({ highlight: row }, 201);
  } catch (e) { return fail(e); }
}

export async function PATCH(req) {
  try {
    const [user, no] = await who(req, true); if (no) return no;
    const b = await req.json().catch(() => ({}));
    const sets = [], vals = [user.id, +b.id];
    if (typeof b.note === 'string') { vals.push(b.note.slice(0, 4000)); sets.push(`note = $${vals.length}`); }
    if (COLORS.includes(b.color)) { vals.push(b.color); sets.push(`color = $${vals.length}`); }
    if (!sets.length) return json({ error: 'Nothing to change.' }, 400);
    const [row] = await q(`update highlights set ${sets.join(', ')}, updated_at = now() where user_id = $1 and id = $2 returning ${COLS}`, vals);
    return row ? json({ highlight: row }) : json({ error: 'Not found.' }, 404);
  } catch (e) { return fail(e); }
}

export async function DELETE(req) {
  try {
    const [user, no] = await who(req, true); if (no) return no;
    const id = +new URL(req.url).searchParams.get('id');
    await q(`delete from highlights where user_id = $1 and id = $2`, [user.id, id]);
    return json({ ok: true });
  } catch (e) { return fail(e); }
}
