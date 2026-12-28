'use client';
// Small pieces of the page that show your reading progress. They render "not started"
// on the server and fill in from your saved progress as soon as the page loads.
import Link from 'next/link';
import { continueAt, landOn } from '@/lib/nav';
import { useCatalog } from './Catalog';
import { useStore, pct, status } from '@/lib/progress';

export function StatusChip({ id, className = '' }) {
  const s = useStore(), { bookById } = useCatalog(), [t, c] = status(s, bookById(id) || { id });
  return <span className={`chip ${c} ${className}`.trim()}>{t}</span>;
}
export function Meter({ id }) {
  const s = useStore(), { bookById } = useCatalog();
  return <span className="meter"><i style={{ width: pct(s, bookById(id) || { id }) + '%' }}></i></span>;
}
export function DoneCount({ course }) {
  const s = useStore(), { BOOKS } = useCatalog(), list = course ? BOOKS.filter(b => b.track === course) : BOOKS;
  return <>{list.filter(b => s.books[b.id]?.finished).length}</>;
}

function latest(s, BOOKS) {
  let best = null, t = -1;
  for (const b of BOOKS) { const r = s.books[b.id]; if (r && !r.finished && (r.seen || 0) > t) { t = r.seen || 0; best = b; } }
  return best || BOOKS.find(b => !s.books[b.id]?.finished) || BOOKS[0];
}
export function Resume() {
  const s = useStore(), { BOOKS, bookPath, mini, shelfmark } = useCatalog(), b = latest(s, BOOKS);
  if (!b) return null;
  const r = s.books[b.id], started = r && (r.last || Object.keys(r.read || {}).length);
  const where = started && r.lastTitle ? `Stopped at ${r.lastTitle}` : `${b.parts} parts · ${b.plates} interactive · about ${b.minutes} min`;
  return (
    <Link className="resume" href={bookPath(b)} onClick={() => started && continueAt(b.id, r)} data-track={b.track} data-ink={b.ink}>
      <span dangerouslySetInnerHTML={{ __html: mini(b) }} style={{ display: 'contents' }} />
      <span><small>{started ? 'Continue reading' : 'Start here'} · {shelfmark(b)}</small><b>{b.title}</b><small className="w">{where}</small>
        <div className="meter"><i style={{ width: pct(s, b) + '%' }}></i></div>
        <span className="go">{started ? 'Continue' : 'Start reading'} <svg aria-hidden="true"><use href="#i-arrow" /></svg></span></span>
    </Link>
  );
}

export function CoverActions({ id }) {
  const s = useStore(), r = s.books[id];
  const go = to => { const el = document.getElementById('ch-' + to); el?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); };
  return (
    <span className="acts" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      {r?.last && r.lastTitle
        ? <><button className="btn solid" onClick={() => landOn({ ch: r.last, n: r.lastN || 0, stop: true })}>Continue at {r.lastTitle} <svg aria-hidden="true"><use href="#i-arrow" /></svg></button><button className="btn" onClick={() => go('overview')}>Start from the beginning</button></>
        : <button className="btn solid" onClick={() => go('overview')}>Begin reading <svg aria-hidden="true"><use href="#i-arrow" /></svg></button>}
    </span>
  );
}
