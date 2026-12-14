// /api/progress
//   GET -> the signed-in reader's saved progress
//   PUT -> merge this browser's progress into the saved copy and return the result
// Merging (not overwriting) means two devices never undo each other's reading.
import { q, ensureSchema } from './_lib/db.js';
import { send, body, sameOrigin, currentUser, fail } from './_lib/http.js';

const MAX_BYTES = 256 * 1024;

export default async function handler(req, res) {
  try {
    const user = await currentUser(req);
    if (!user) return send(res, 401, { error: 'Sign in to sync your progress.' });
    await ensureSchema();

    if (req.method === 'GET') {
      const [row] = await q(`select data, updated_at from progress where user_id = $1`, [user.id]);
      return send(res, 200, { data: row?.data || { books: {} }, updated_at: row?.updated_at || null });
    }

    if (req.method === 'PUT') {
      if (!sameOrigin(req)) return send(res, 403, { error: 'Cross-site request refused.' });
      const incoming = clean(body(req).data);
      if (JSON.stringify(incoming).length > MAX_BYTES) return send(res, 413, { error: 'Progress data is too large.' });
      const [row] = await q(`select data from progress where user_id = $1`, [user.id]);
      const merged = merge(row?.data || { books: {} }, incoming);
      const [out] = await q(
        `insert into progress(user_id, data, updated_at) values ($1, $2::jsonb, now())
         on conflict (user_id) do update set data = excluded.data, updated_at = now()
         returning updated_at`, [user.id, JSON.stringify(merged)]);
      return send(res, 200, { data: merged, updated_at: out.updated_at });
    }

    return send(res, 405, { error: 'Use GET or PUT.' });
  } catch (e) { return fail(res, e); }
}

// Keep only the fields the site uses, with sane types.
function clean(d) {
  const out = { books: {} };
  if (!d || typeof d !== 'object') return out;
  if (typeof d.skin === 'string' && d.skin.length < 40) { out.skin = d.skin; out.skinAt = +d.skinAt || 0; }
  for (const [id, r] of Object.entries(d.books || {}).slice(0, 500)) {
    if (!/^[\w-]{1,60}$/.test(id) || !r || typeof r !== 'object') continue;
    const read = {};
    for (const [k, v] of Object.entries(r.read || {}).slice(0, 200)) if (v && /^[\w-]{1,60}$/.test(k)) read[k] = true;
    out.books[id] = {
      read, finished: !!r.finished, fat: +r.fat || 0,
      last: typeof r.last === 'string' ? r.last.slice(0, 60) : null,
      lastTitle: typeof r.lastTitle === 'string' ? r.lastTitle.slice(0, 120) : undefined,
      lat: +r.lat || 0, seen: +r.seen || 0, total: Math.min(Math.max(+r.total || 0, 0), 200)
    };
  }
  return out;
}

// Parts read: union of both. Finished: whichever side toggled it most recently (fat).
// Place in the book: whichever side moved most recently (lat). Seen: latest.
export function merge(a, b) {
  const out = { books: {} };
  const sa = a.skinAt || 0, sb = b.skinAt || 0;
  if (a.skin || b.skin) { const w = sb >= sa && b.skin ? b : a; out.skin = w.skin; out.skinAt = w.skinAt || 0; }
  for (const id of new Set([...Object.keys(a.books || {}), ...Object.keys(b.books || {})])) {
    const x = a.books?.[id], y = b.books?.[id];
    if (!x || !y) { out.books[id] = x || y; continue; }
    const f = (y.fat || 0) >= (x.fat || 0) ? y : x, l = (y.lat || 0) >= (x.lat || 0) ? y : x;
    out.books[id] = {
      read: { ...x.read, ...y.read }, finished: !!f.finished, fat: f.fat || 0,
      last: l.last ?? null, lastTitle: l.lastTitle, lat: l.lat || 0,
      seen: Math.max(x.seen || 0, y.seen || 0), total: Math.max(x.total || 0, y.total || 0) || 12
    };
  }
  return out;
}
