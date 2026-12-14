// Serves plates scripts and shared lecture assets from the database (behind sign-in, see proxy.js).
// Cached after the first request and refreshed when content changes through the admin API.
import { getLectureFile } from '@/lib/content';

export const revalidate = 3600;
export const generateStaticParams = () => [];

export async function GET(_req, { params }) {
  const { file } = await params;
  const f = await getLectureFile(file);
  if (!f) return new Response('Not found', { status: 404 });
  return new Response(f.body, { headers: { 'Content-Type': f.type } });
}
