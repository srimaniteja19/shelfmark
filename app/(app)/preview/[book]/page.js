// A draft module, before it is published. Only the library owner can open it.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCatalog, getModule, getModuleVideos } from '@/lib/content';
import { userFromCookies, isAdmin } from '@/lib/server/auth';
import BookView from '@/components/BookView';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Draft preview', robots: { index: false } };

export default async function Preview({ params }) {
  const user = await userFromCookies();
  if (!(await isAdmin(user))) notFound();
  const cat = await getCatalog(true), b = cat.bookById((await params).book);
  if (!b) notFound();
  const m = await getModule(b.id); if (!m) notFound();
  const banner = (
    <div className="draft-banner" role="note">
      <b>{b.status === 'draft' ? 'Draft preview' : 'Published module'}</b>
      <span>{b.status === 'draft' ? 'Only you can see this. Publish it or send it back from your requests.' : 'This module is already live.'}</span>
      <Link className="btn" href="/library/requests">Back to requests</Link>
    </div>
  );
  return <BookView b={b} c={cat.courseOf(b)} m={m} cat={cat} preview={banner} videos={await getModuleVideos(b.id, true)} />;
}
