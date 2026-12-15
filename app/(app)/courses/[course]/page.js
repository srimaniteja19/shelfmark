import Link from 'next/link';
import { ViewTransition } from 'react';
import { notFound } from 'next/navigation';
import { getCatalog } from '@/lib/content';
import { StatusChip, Meter, DoneCount } from '@/components/Progress';
import Crumbs from '@/components/Crumbs';

export const revalidate = 3600;
export const generateStaticParams = () => [];
export async function generateMetadata({ params }) {
  const c = (await getCatalog()).courseByHash((await params).course);
  return c ? { title: c.name, description: c.blurb } : {};
}

export default async function Course({ params }) {
  const { COURSES, courseByHash, modulesOf, booksOf, bookFor, bookPath, coursePath, mini } = await getCatalog();
  const c = courseByHash((await params).course);
  if (!c) notFound();
  const built = booksOf(c), mods = c.credit ? modulesOf(c) : modulesOf(c).filter(m => bookFor(c, m.no)), lessons = mods.reduce((a, m) => a + m.lessons.length, 0);
  const minutes = built.reduce((a, b) => a + b.minutes, 0), plates = built.reduce((a, b) => a + b.plates, 0);
  return (
    <div className="view course-page" data-track={c.key}>
      <Crumbs items={[['Library', '/library'], [c.name]]} />
      <section className="ch-head">
        <div>
          <p className="lbl"><Link href="/library">Library</Link> · <Link href={`/notes?course=${c.hash}`}>My notes</Link> · {mods.length} {mods.length === 1 ? 'module' : 'modules'}{lessons ? ` · ${lessons} lessons` : ''} · {plates} interactive plates</p>
          <h1>{c.name}</h1><p className="dek">{c.blurb}</p>
        </div>
        <div className="ch-side">
          <div className="ch-prog"><b><DoneCount course={c.key} /><small>/{built.length}</small></b><span className="lbl">modules finished · about {Math.round(minutes / 60)} h</span></div>
          {c.credit
            ? <p className="credit">Syllabus follows <a href={c.credit.url} target="_blank" rel="noopener">{c.credit.title}</a> by {c.credit.name}{(c.credit.also || []).map(x => <span key={x.url}>; module {x.module} is based on <a href={x.url} target="_blank" rel="noopener">{x.title}</a> by {x.name}</span>)}. The text, examples and plates here are written fresh; each module links to its original sources for further reading.</p>
            : <p className="credit">An original Shelfmark course: long-form lectures with interactive plates, exercises and further reading.</p>}
        </div>
      </section>
      <div className="ch-body stagger">{c.parts.map(p => ({ ...p, modules: c.credit ? p.modules : p.modules.filter(m => bookFor(c, m.no)) })).filter(p => p.modules.length).map((p, pi) => (
        <section className="cpart" key={pi}><h2><span className="lbl">Part {pi + 1}</span>{p.name}</h2>
          {p.modules.map(m => {
            const b = bookFor(c, m.no);
            return (
              <article className={'mod' + (b ? ' ready' : '')} data-ink={b?.ink} key={m.no}>
                <span className="mno">{c.code} {String(m.no).padStart(2, '0')}</span>
                {b ? <ViewTransition name={`book-${b.id}`} share="morph" default="none"><Link href={bookPath(b)} className="mcov" aria-label={`Open ${m.title}`} dangerouslySetInnerHTML={{ __html: mini(b) }} /></ViewTransition> : <span className="mcov"><span className="ghost"></span></span>}
                <div className="mtxt"><h3>{b ? <Link href={bookPath(b)}>{m.title}</Link> : m.title}</h3><p>{m.short}</p>
                  {m.lessons.length > 0 && <details><summary>{m.source ? <>Based on {m.source.author}’s essay</> : <>{m.lessons.length} lessons in the original series</>}</summary><ol>{m.lessons.map(([n, t, slug, src]) => {
                    // a lesson links to the course's original series, or to its own source when it has one
                    const href = src?.url || `${c.credit.base}${slug}.htm`, site = src?.site || 'kirupa.com';
                    return <li key={n}><span className="lbl">{n}</span><span>{t}</span><a href={href} target="_blank" rel="noopener" aria-label={`Read ${t} on ${site}`}>{site} ↗</a></li>; })}</ol></details>}
                </div>
                <div className="mside">{b ? <><StatusChip id={b.id} /><Meter id={b.id} /><span className="lbl">{b.parts} parts · {b.plates} plates · {b.minutes} min</span></> : <span className="chip todo">Not yet written</span>}</div>
              </article>
            );
          })}
        </section>))}
      </div>
      <nav className="other-courses" aria-label="Other courses">
        <span className="lbl">Other courses</span>
        <div>{COURSES.filter(x => x.key !== c.key).map(x => (
          <Link key={x.key} href={coursePath(x)} data-track={x.key}><i></i><span><b>{x.name}</b><small>{booksOf(x).length} modules</small></span><svg aria-hidden="true"><use href="#i-arrow" /></svg></Link>))}
          <Link href="/library" data-track="courses"><i></i><span><b>Library</b><small>All courses</small></span><svg aria-hidden="true"><use href="#i-arrow" /></svg></Link>
        </div>
      </nav>
    </div>
  );
}
