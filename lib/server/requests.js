import 'server-only';
import { q } from './db.js';

// every request, newest first, with the modules built for it
export async function listRequests() {
  const rows = await q(`select r.id, r.body, r.status, r.messages, r.modules, r.created_at, r.updated_at, u.email from requests r join users u on u.id = r.user_id order by r.created_at desc`);
  const mods = await q(`select id, course, no, title, status, request_id from modules where request_id is not null`);
  return rows.map(r => ({ ...r, built: mods.filter(m => String(m.request_id) === String(r.id)) }));
}

