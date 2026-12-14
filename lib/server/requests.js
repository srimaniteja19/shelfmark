import 'server-only';
import { q } from './db.js';

// every request, newest first, with the modules built for it
export async function listRequests() {
  const rows = await q(`select r.id, r.body, r.status, r.messages, r.modules, r.kind, r.module_id, r.chapter, r.length, r.created_at, r.updated_at, u.email, m.title as module_title, m.course as module_course from requests r join users u on u.id = r.user_id left join modules m on m.id = r.module_id order by r.created_at desc`);
  const vids = await q(`select id, request_id, module_id, chapter, title, youtube_id, seconds, status from videos where request_id is not null`);
  const mods = await q(`select id, course, no, title, status, request_id from modules where request_id is not null`);
  return rows.map(r => ({ ...r, built: mods.filter(m => String(m.request_id) === String(r.id)), videos: vids.filter(v => String(v.request_id) === String(r.id)) }));
}

