// Tiny endpoint the open site polls to learn whether content changed since the page loaded.
import { getContentVersion } from '@/lib/content';
import { currentUser, json, fail } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    if (!(await currentUser(req))) return json({ error: 'Sign in first.' }, 401);
    return new Response(JSON.stringify({ v: await getContentVersion() }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  } catch (e) { return fail(e); }
}
