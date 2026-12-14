// Every passage of every module, built once at deploy time for the search box.
// Behind sign-in like the rest of the content (see proxy.js).
import { BOOKS } from '@/lib/catalog';
import { searchUnits } from '@/lib/lecture';

export const dynamic = 'force-static';

export function GET() {
  const units = [];
  BOOKS.forEach((b, bi) => { for (const u of searchUnits(b.id)) units.push([bi, ...u]); });
  return Response.json({ books: BOOKS.map(b => b.id), units });
}
