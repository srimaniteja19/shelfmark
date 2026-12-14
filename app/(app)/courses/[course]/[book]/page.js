import { notFound } from 'next/navigation';
import { getCatalog, getModule, getModuleVideos } from '@/lib/content';
import BookView from '@/components/BookView';

export const revalidate = 3600;
export const generateStaticParams = () => [];
export async function generateMetadata({ params }) {
  const { bookById, shelfmark } = await getCatalog();
  const b = bookById((await params).book);
  return b ? { title: `${b.title} (${shelfmark(b)})`, description: b.sub } : {};
}

export default async function Book({ params }) {
  const { course, book } = await params;
  const cat = await getCatalog(), { courseOf, courseByHash, bookById } = cat;
  const b = bookById(book), c = courseByHash(course);
  if (!b || !c || courseOf(b) !== c) notFound();
  const m = await getModule(b.id);
  if (!m) notFound();
  return <BookView b={b} c={c} m={m} cat={cat} videos={await getModuleVideos(b.id)} />;
}
