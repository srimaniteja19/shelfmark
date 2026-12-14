import Link from 'next/link';
import { getCatalog, getPaths } from '@/lib/content';
import { PathCardActions } from '@/components/Paths';

export const metadata = { title: 'Learning paths' };
export const revalidate = 3600;

export default async function PathsPage() {
  const cat = await getCatalog(), paths = await getPaths();
  return (
    <div className="view course-page paths-page" data-track="courses">
      <section className="ch-head"><div>
        <p className="lbl"><Link href="/library">Library</Link> · {paths.length} paths</p>
        <h1>Learning paths</h1>
        <p className="dek">Pick a goal and a weekly pace. You get an ordered plan across courses, week by week, that tracks your progress.</p>
      </div></section>
      <div className="pgrid stagger">{paths.map((p, i) => {
        const books = p.modules.map(cat.bookById).filter(Boolean), hours = Math.round(books.reduce((a, b) => a + b.minutes, 0) / 60);
        const courses = [...new Set(books.map(b => cat.courseOf(b).name))];
        return (
          <article className="pcard" key={p.key} data-ink={['lime', 'pink', 'cyan', 'violet'][i % 4]}>
            <span className="lbl">{books.length} modules · about {hours} h · {courses.join(', ')}</span>
            <h2><Link href={`/paths/${p.key}`}>{p.name}</Link></h2>
            <p className="goal">{p.goal}</p><p>{p.blurb}</p>
            <div className="pc-covers">{books.map(b => <span key={b.id} dangerouslySetInnerHTML={{ __html: cat.mini(b) }} style={{ display: 'contents' }} />)}</div>
            <PathCardActions path={p} />
          </article>);
      })}</div>
    </div>
  );
}
