// Cleaning and merging synced progress (see app/api/progress/route.js).
// Keep only the fields the site uses, with sane types.
export function clean(d) {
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
