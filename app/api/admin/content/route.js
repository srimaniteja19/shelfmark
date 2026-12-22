// Content admin API: create or update courses, modules and assets in the database.
// Authorization: Bearer <ADMIN_TOKEN>. Pages refresh straight away after a write.
//
//   GET  /api/admin/content                 -> the catalogue (courses and module metadata)
//   GET  /api/admin/content?module=<id>     -> one module, with its source HTML and plates script
//   POST /api/admin/content  { courses?: [...], modules?: [...], assets?: [...], paths?: [...], videos?: [...], remove?: { modules?: [ids], courses?: [keys], paths?: [keys] } }
//
// course: { key, hash, code, name, blurb, credit?, parts: [{ name, modules: [{ no, title, short, lessons: [] }] }], position, status?: 'draft' | 'published' }
// module: { id, course, no, ink, title, short, sub, plates, minutes, added, cover_svg, source_html, plates_js?, status?: 'draft' | 'published', request_id? }
//         New modules built for a request are sent as drafts with their request_id; the owner publishes them from /requests.
// asset:  { path: 'lectures/<file>', type, body }
// path:   { key, name, goal, blurb, modules: [module ids in order], position }
import { timingSafeEqual } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { q, ensureSchema } from '@/lib/server/db';
import { json, fail } from '@/lib/server/auth';
import { UPSERT, moduleParams, courseParams, pathParams } from '@/lib/schema';
import { processModule } from '@/lib/process';
import { makeCatalog } from '@/lib/catalog';
import { getCatalogData } from '@/lib/content';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function authorized(req) {
  const want = process.env.ADMIN_TOKEN, got = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!want || want.length < 24 || !got) return false;
  const a = Buffer.from(want), b = Buffer.from(got);
  return a.length === b.length && timingSafeEqual(a, b);
}
const ID = /^[a-z0-9][a-z0-9-]{0,59}$/;

export async function GET(req) {
  if (!authorized(req)) return json({ error: 'Unauthorized.' }, 401);
  try {
    await ensureSchema();
    const id = new URL(req.url).searchParams.get('module');
    if (id) {
      const [m] = await q(`select id, course, no, ink, title, short, sub, parts, plates, minutes, added, cover_svg, source_html, plates_js, updated_at from modules where id = $1`, [id]);
      return m ? json(m) : json({ error: 'No such module.' }, 404);
    }
    const { courses, books } = await getCatalogData();
    return json({ courses, modules: books.map(({ cover, ...b }) => b) });
  } catch (e) { return fail(e); }
}

export async function POST(req) {
  if (!authorized(req)) return json({ error: 'Unauthorized.' }, 401);
  try {
    await ensureSchema();
    const body = await req.json().catch(() => null);
    if (!body) return json({ error: 'Send JSON.' }, 400);
    const { courses = [], modules = [], assets = [], paths = [], videos = [], roadmaps = [], remove = {} } = body;

    for (const c of courses) {
      if (!ID.test(c.key || '') || !ID.test(c.hash || '') || !c.name || !c.code) return json({ error: `Course needs key, hash, code and name: ${c.key}` }, 400);
      await q(UPSERT.course, courseParams(c));
    }
    // old '#id' links inside lectures are rewritten against the catalogue including this request
    const data = await getCatalogData(true);
    const cat = makeCatalog({ courses: [...data.courses.filter(c => !courses.some(x => x.key === c.key)), ...courses],
      books: [...data.books.filter(b => !modules.some(m => m.id === b.id)), ...modules.map(m => ({ id: m.id, track: m.course }))] });
    const written = [];
    for (const m of modules) {
      if (!ID.test(m.id || '') || !m.course || !Number.isInteger(m.no) || !m.title || !m.source_html) return json({ error: `Module needs id, course, no, title and source_html: ${m.id}` }, 400);
      const p = processModule(m.source_html, cat.pathForHash);
      if (!p.chapters.length) return json({ error: `Module ${m.id} has no chapters (section[data-ch]).` }, 400);
      await q(UPSERT.module, moduleParams(m, p));
      written.push({ id: m.id, chapters: p.chapters.length, passages: p.searchUnits.length });
    }
    for (const a of assets) {
      if (!/^lectures\/[\w.-]+$/.test(a.path || '') || typeof a.body !== 'string') return json({ error: `Asset needs path lectures/<file> and body: ${a.path}` }, 400);
      await q(UPSERT.asset, [a.path, a.type || 'text/plain; charset=utf-8', a.body]);
    }
    for (const p of paths) {
      if (!ID.test(p.key || '') || !p.name || !Array.isArray(p.modules)) return json({ error: `Path needs key, name and modules: ${p.key}` }, 400);
      await q(UPSERT.path, pathParams(p));
    }
    // videos: { module_id, youtube_id, title, chapter?, seconds?, request_id?, status? }. A request's videos are replaced as a set.
    const vreq = new Set(videos.map(v => v.request_id).filter(Boolean));
    for (const rid of vreq) await q(`delete from videos where request_id = $1`, [rid]);
    for (const v of videos) {
      if (!/^[\w-]{11}$/.test(v.youtube_id || '') || !v.module_id || !v.title) return json({ error: `Video needs module_id, title and an 11-character youtube_id: ${v.title}` }, 400);
      await q(`insert into videos(module_id, request_id, chapter, title, youtube_id, seconds, status) values ($1,$2,$3,$4,$5,$6,$7)`,
        [v.module_id, v.request_id || null, v.chapter || null, v.title, v.youtube_id, v.seconds | 0, v.status === 'published' ? 'published' : 'draft']);
    }
    for (const id of remove.videos || []) await q(`delete from videos where id = $1`, [id]);
    // roadmaps: { key, title, subtitle?, source?, data, position? }. Links you saved on the page are kept unless the upload sets them.
    for (const r of roadmaps) {
      if (!r.key || !r.title || !r.data?.items) return json({ error: 'A roadmap needs key, title and data.items.' }, 400);
      const [old] = await q(`select data from roadmaps where key = $1`, [r.key]);
      const keep = new Map((old?.data?.items || []).map(i => [i.n, i]));
      for (const i of r.data.items) for (const k of ['article', 'video']) { const was = keep.get(i.n)?.[k]?.url; if (was && i[k] && !i[k].url) i[k].url = was; }
      await q(`insert into roadmaps(key, title, subtitle, source, data, position, updated_at) values ($1,$2,$3,$4,$5::jsonb,$6, now())
        on conflict (key) do update set title=excluded.title, subtitle=excluded.subtitle, source=excluded.source, data=excluded.data, position=excluded.position, updated_at=now()`,
        [r.key, r.title, r.subtitle || '', r.source || '', JSON.stringify(r.data), r.position || 0]);
    }
    for (const k of remove.roadmaps || []) await q(`delete from roadmaps where key = $1`, [k]);
    for (const key of remove.paths || []) await q(`delete from paths where key = $1`, [key]);
    for (const id of remove.modules || []) await q(`delete from modules where id = $1`, [id]);
    for (const key of remove.courses || []) await q(`delete from courses where key = $1`, [key]);

    revalidatePath('/', 'layout');
    // plates scripts and lecture assets are route handlers: refresh each one that changed
    for (const m of modules) revalidatePath(`/lectures/${m.id}.js`);
    for (const a of assets) if (String(a.path).startsWith('lectures/')) revalidatePath('/' + a.path);
    return json({ ok: true, courses: courses.map(c => c.key), paths: paths.map(p => p.key), modules: written, videos: videos.length, roadmaps: roadmaps.map(r => r.key), assets: assets.map(a => a.path), removed: remove });
  } catch (e) { return fail(e); }
}
