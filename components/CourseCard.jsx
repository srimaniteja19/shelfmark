import Link from 'next/link';
import { ViewTransition } from 'react';
import { DoneCount } from './Progress';

const arrow = <svg aria-hidden="true"><use href="#i-arrow" /></svg>;
const Mini = ({ b, mini, href }) => <ViewTransition name={`book-${b.id}`} share="morph" default="none"><Link href={href} className="cc-mini" aria-label={b.title} dangerouslySetInnerHTML={{ __html: mini(b) }} /></ViewTransition>;

export default function CourseCard({ c, cat }) {
  const { booksOf, modulesOf, bookPath, coursePath, mini, shelfmark } = cat;
  const built = booksOf(c), mods = c.credit ? modulesOf(c) : modulesOf(c).filter(m => built.some(b => b.no === m.no)), lessons = mods.reduce((a, m) => a + m.lessons.length, 0), first = built[0];
  const minutes = built.reduce((a, b) => a + b.minutes, 0);
  return (
    <article className="ccard" data-track={c.key}>
      <Link className="cc-top" href={coursePath(c)}>
        <span className="lbl">{c.code} · {mods.length} {mods.length === 1 ? 'module' : 'modules'}{lessons ? ` · ${lessons} lessons` : ''} · about {Math.round(minutes / 60)} h</span>
        <h3>{c.name}</h3><p>{c.blurb}</p>
      </Link>
      <div className="cc-bot">
        <div className="cc-covers">{built.slice(0, 5).map(b => <Mini key={b.id} b={b} mini={mini} href={bookPath(b)} />)}</div>
        <div className="cc-meta">
          <span className="lbl">{built.length} {built.length === 1 ? 'module' : 'modules'} · <DoneCount course={c.key} /> finished</span>
          <span className="cc-acts"><Link className="btn solid" href={coursePath(c)}>Open the course {arrow}</Link>{first && <Link className="btn" href={bookPath(first)}>Start {shelfmark(first)}</Link>}</span>
        </div>
      </div>
    </article>
  );
}

