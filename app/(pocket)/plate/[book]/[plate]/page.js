import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCatalog, getModule } from '@/lib/content';
import { platesOf } from '@/lib/pocket';
import PocketPlate from '@/components/PocketPlate';
import Skins from '@/components/Skins';

export const revalidate = 3600;
export const generateStaticParams = () => [];

async function load(params) {
  const { book, plate } = await params;
  const cat = await getCatalog(), b = cat.bookById(book);
  if (!b) return null;
  const m = await getModule(b.id); if (!m) return null;
  const all = platesOf(m.html), i = all.findIndex(p => p.name === plate);
  if (i < 0) return null;
  return { cat, b, c: cat.courseOf(b), all, i, p: all[i] };
}
export async function generateMetadata({ params }) {
  const d = await load(params);
  return d ? { title: `${d.p.title} (${d.cat.shelfmark(d.b)})` } : {};
}

export default async function Pocket({ params }) {
  const d = await load(params); if (!d) notFound();
  const { cat, b, c, all, i, p } = d, prev = all[i - 1], next = all[i + 1];
  const href = q => `/plate/${b.id}/${q.name}`;
  return (
    <div className="view pocket-page" data-track={b.track} data-ink={b.ink} data-book={b.id}>
      <header className="pk-head">
        <Link className="pk-back" href={`${cat.bookPath(b)}#ch-${p.ch}`}><svg aria-hidden="true"><use href="#i-back" /></svg><span><small>{cat.shelfmark(b)} · {p.part}</small><b>{b.title}</b></span></Link>
        <span className="pk-count lbl">{i + 1} of {all.length}</span>
        <Skins />
      </header>
      <div className="pk-stage"><PocketPlate html={p.html} js={b.js ? `/lectures/${b.id}.js` : null} kit={!!c.credit} /></div>
      <nav className="pk-nav" aria-label="Other things to try in this module">
        {prev ? <Link className="btn" href={href(prev)}><svg aria-hidden="true"><use href="#i-back" /></svg> {prev.title}</Link> : <span />}
        {next ? <Link className="btn solid" href={href(next)}>{next.title} <svg aria-hidden="true"><use href="#i-arrow" /></svg></Link> : <Link className="btn" href={cat.bookPath(b)}>Back to the module</Link>}
      </nav>
      <section className="pk-all"><span className="lbl">Everything to try in {cat.shelfmark(b)}</span>
        <ol>{all.map((q, k) => <li key={q.name}><Link href={href(q)} aria-current={k === i ? 'page' : undefined}><span className="lbl">{String(k + 1).padStart(2, '0')}</span>{q.title}<small>{q.part}</small></Link></li>)}</ol>
      </section>
    </div>
  );
}
