// Server-only: reads courses, modules and assets from Postgres.
// Pages that use it are cached (ISR) and refreshed when content changes through the admin API.
import 'server-only';
import { cache } from 'react';
import { q, ensureSchema } from './server/db.js';
import { makeCatalog } from './catalog.js';

// courses plus light module metadata (no lecture text): enough for every listing and the browser
export const getCatalogData = cache(async () => {
  await ensureSchema();
  const courses = await q(`select key, hash, code, name, blurb, credit, parts from courses order by position, name`);
  const books = await q(`select id, course as track, no, ink, title, short, sub, parts, plates, minutes, added, cover_svg as cover, (plates_js is not null) as js from modules order by no`);
  return { courses, books };
});
export const getCatalog = cache(async () => makeCatalog(await getCatalogData()));

export const getModule = cache(async id => {
  const [m] = await q(`select html, cover_art, chapters from modules where id = $1`, [id]);
  return m || null;
});

export async function getSearchIndex() {
  const rows = await q(`select m.id, m.search_units from modules m join courses c on c.key = m.course order by c.position, m.no`);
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
export const getPaths = cache(async () => {
  await ensureSchema();
  return q(`select key, name, goal, blurb, modules from paths order by position, name`);
});
