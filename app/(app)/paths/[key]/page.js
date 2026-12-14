import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCatalog, getPaths } from '@/lib/content';
import { PathPlan } from '@/components/Paths';
import Crumbs from '@/components/Crumbs';

export const revalidate = 3600;
export const generateStaticParams = () => [];
const find = async params => { const { key } = await params; return (await getPaths()).find(p => p.key === key); };
export async function generateMetadata({ params }) { const p = await find(params); return p ? { title: p.name, description: p.goal } : {}; }

export default async function PathPage({ params }) {
  const p = await find(params); if (!p) notFound();
  const cat = await getCatalog(), books = p.modules.map(cat.bookById).filter(Boolean);
  return (
    <div className="view course-page path-page" data-track="courses">
      <Crumbs items={[['Library', '/library'], ['Learning paths', '/paths'], [p.name]]} />
      <section className="ch-head"><div>
        <p className="lbl"><Link href="/paths">Learning paths</Link> · {books.length} modules · about {Math.round(books.reduce((a, b) => a + b.minutes, 0) / 60)} h</p>
        <h1>{p.name}</h1><p className="dek"><b>{p.goal}.</b> {p.blurb}</p>
      </div></section>
      <PathPlan path={p} />
    </div>
  );
}
