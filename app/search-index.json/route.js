// Every passage of every module, for the search box. Read from the database, cached, behind sign-in.
import { getSearchIndex } from '@/lib/content';

export const revalidate = 3600;

export async function GET() {
  return Response.json(await getSearchIndex());
}
