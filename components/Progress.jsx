'use client';
// Small pieces of the page that show your reading progress. They render "not started"
// on the server and fill in from your saved progress as soon as the page loads.
import Link from 'next/link';
import { BOOKS, COURSES, bookById, bookPath, mini, shelfmark, booksOf } from '@/lib/catalog';
import { useStore, pct, status } from '@/lib/progress';

export function StatusChip({ id, className = '' }) {
  const s = useStore(), [t, c] = status(s, bookById(id));
  return <span className={`chip ${c} ${className}`.trim()}>{t}</span>;
}
export function Meter({ id }) {
  const s = useStore();
  return <span className="meter"><i style={{ width: pct(s, bookById(id)) + '%' }}></i></span>;
}
export function DoneCount({ course }) {
  const s = useStore(), list = course ? booksOf(COURSES.find(c => c.key === course)) : BOOKS;
  return <>{list.filter(b => s.books[b.id]?.finished).length}</>;
}

function latest(s) {
  let best = null, t = -1;
  for (const b of BOOKS) { const r = s.books[b.id]; if (r && !r.finished && (r.seen || 0) > t) { t = r.seen || 0; best = b; } }
  return best || BOOKS.find(b => !s.books[b.id]?.finished) || BOOKS[0];
}
export function Resume() {
  const s = useStore(), b = latest(s), r = s.books[b.id], started = r && (r.last || Object.keys(r.read || {}).length);
  const where = started && r.lastTitle ? `Stopped at ${r.lastTitle}` : `${b.parts} parts · ${b.plates} plates · about ${b.minutes} min`;
  return (
    <Link className="resume" href={bookPath(b) + (started && r.last ? `#ch-${r.last}` : '')} data-track={b.track} data-ink={b.ink}>
      <span dangerouslySetInnerHTML={{ __html: mini(b) }} style={{ display: 'contents' }} />
      <span><small>{started ? 'Continue reading' : 'Start here'} · {shelfmark(b)}</small><b>{b.title}</b><small className="w">{where}</small>
        <div className="meter"><i style={{ width: pct(s, b) + '%' }}></i></div></span>
    </Link>
  );
}

export function CoverActions({ id }) {
  const s = useStore(), r = s.books[id];
  const go = to => { const el = document.getElementById('ch-' + to); el?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); };
  return (
    <span className="acts" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      {r?.last && r.lastTitle
        ? <><button className="btn solid" onClick={() => go(r.last)}>Continue at {r.lastTitle} <svg aria-hidden="true"><use href="#i-arrow" /></svg></button><button className="btn" onClick={() => go('overview')}>Start from the beginning</button></>
        : <button className="btn solid" onClick={() => go('overview')}>Begin reading <svg aria-hidden="true"><use href="#i-arrow" /></svg></button>}
    </span>
  );
}
