// Server-only: reads courses, modules and assets from Postgres.
// Pages that use it are cached (ISR) and refreshed when content changes through the admin API.
import 'server-only';
import { cache } from 'react';
import { q, ensureSchema } from './server/db.js';
import { makeCatalog } from './catalog.js';

// courses plus light module metadata (no lecture text): enough for every listing and the browser
// drafts (modules built for a request and not yet published) only appear in previews
export const getCatalogData = cache(async (drafts = false) => {
  await ensureSchema();
  const w = drafts ? '' : `where status = 'published'`;
  const courses = await q(`select key, hash, code, name, blurb, credit, parts, status from courses ${w} order by position, name`);
  const books = await q(`select id, course as track, no, ink, title, short, sub, parts, plates, minutes, added, cover_svg as cover, (plates_js is not null) as js, floor(extract(epoch from updated_at))::bigint as v, status, exists(select 1 from videos v where v.module_id = modules.id and v.status = 'published') as video from modules ${w} order by no`);
  return { courses, books };
});
export const getCatalog = cache(async (drafts = false) => makeCatalog(await getCatalogData(drafts)));

export const getModule = cache(async id => {
  const [m] = await q(`select html, cover_art, chapters from modules where id = $1`, [id]);
  return m || null;
});

// the videos on a module page (drafts too, for the owner's preview)
export const getModuleVideos = cache(async (id, drafts = false) =>
  q(`select id, chapter, title, youtube_id, seconds, status from videos where module_id = $1 ${drafts ? '' : `and status = 'published'`} order by (chapter is not null), chapter, id`, [id]).catch(() => []));

export async function getSearchIndex() {
  const rows = await q(`select m.id, m.search_units from modules m join courses c on c.key = m.course where m.status = 'published' and c.status = 'published' order by c.position, m.no`);
  const units = [];
  rows.forEach((r, bi) => { for (const u of r.search_units) units.push([bi, ...u]); });
  return { books: rows.map(r => r.id), units };
}

// /lectures/<file>: shared assets (kit.js, search-vectors.json) or a module's plates script (<id>.js)
export async function getLectureFile(file) {
  const [a] = await q(`select type, body, updated_at from assets where path = $1`, ['lectures/' + file]);
  if (a) return a;
  const m = /^([\w-]+)\.js$/.exec(file);
  if (!m) return null;
  const [p] = await q(`select plates_js as body, updated_at from modules where id = $1 and plates_js is not null`, [m[1]]);
  return p ? { type: 'text/javascript; charset=utf-8', ...p } : null;
}

// learning paths: an ordered list of modules across courses
// A fingerprint of everything readers can see. It changes whenever a course, module, video, path or roadmap
// is added, edited, published or removed, so open pages can notice new content and refresh themselves.
export async function getContentVersion() {
  await ensureSchema();
  const [r] = await q(`select concat_ws('.',
      (select count(*) || '-' || coalesce(extract(epoch from max(updated_at))::bigint, 0) from courses),
      (select count(*) || '-' || coalesce(extract(epoch from max(updated_at))::bigint, 0) from modules),
      (select count(*) || '-' || coalesce(extract(epoch from max(updated_at))::bigint, 0) from videos),
      (select count(*) || '-' || coalesce(extract(epoch from max(updated_at))::bigint, 0) from paths),
      (select count(*) || '-' || coalesce(extract(epoch from max(updated_at))::bigint, 0) from roadmaps)) as v`);
  return r?.v || '0';
}

// saved roadmaps of outside resources (the Resources tab)
export const getRoadmap = cache(async key => {
  await ensureSchema();
  const [r] = await q(`select key, title, subtitle, source, data, updated_at from roadmaps where key = $1`, [key]);
  return r || null;
});
export const getRoadmaps = cache(async () => { await ensureSchema(); return q(`select key, title, subtitle from roadmaps order by position, title`); });

export const getPaths = cache(async () => {
  await ensureSchema();
  return q(`select key, name, goal, blurb, modules from paths order by position, name`);
});
