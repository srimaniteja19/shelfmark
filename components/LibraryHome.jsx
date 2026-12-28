'use client';
// The library's main tab: a personal "today" line, then the courses as a bento grid.
// The course you are in gets the big tile; every course shows a strip of its modules and its covers as a fanned hand.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ViewTransition } from 'react';
import { useCatalog } from './Catalog';
import { useStore, status } from '@/lib/progress';
import { localDay } from '@/lib/activity';
import { plan, weekIndex } from '@/lib/paths';
import { continueAt } from '@/lib/nav';

const greet = h => h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';

function latestBook(s, BOOKS) {
  let best = null, t = -1;
  for (const b of BOOKS) { const r = s.books[b.id]; if (r && !r.finished && (r.seen || 0) > t) { t = r.seen || 0; best = b; } }
  return best;
}

/* ---------- 1. today ---------- */
export function Today({ paths, total }) {
  const cat = useCatalog(), s = useStore();
  const [hello, setHello] = useState('Welcome back'), [days, setDays] = useState(null), [mine, setMine] = useState(undefined);
  useEffect(() => {
    setHello(greet(new Date().getHours()));
    fetch('/api/activity').then(r => r.ok ? r.json() : { days: [] }).then(j => setDays(j.days || [])).catch(() => setDays([]));
    fetch('/api/paths').then(r => r.ok ? r.json() : {}).then(j => setMine(j.mine || null)).catch(() => setMine(null));
  }, []);

  const week = useMemo(() => {
    const map = new Map((days || []).map(d => [d.day, d])), out = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = localDay(d), v = map.get(k); out.push({ k, v, label: d.toLocaleDateString('en-US', { weekday: 'narrow' }), today: i === 0 }); }
    let streak = 0; const d = new Date(); if (!map.has(localDay(d))) d.setDate(d.getDate() - 1);
    while (map.has(localDay(d))) { streak++; d.setDate(d.getDate() - 1); }
    return { out, streak, readToday: map.has(localDay(new Date())) };
  }, [days]);

  const reading = latestBook(s, cat.BOOKS);
  const left = reading && (() => { const r = s.books[reading.id], done = Object.keys(r.read || {}).length; return Math.max(1, Math.round(reading.minutes * (1 - done / Math.max(1, r.total || 12)))); })();
  const path = mine && paths.find(p => p.key === mine.path);
  const pw = path && (() => { const w = plan(path, cat.bookById, mine.hours, mine.started_on); return `Week ${Math.min(weekIndex(mine.started_on), w.length - 1) + 1} of ${w.length}`; })();
  const done = cat.BOOKS.filter(b => s.books[b.id]?.finished).length;

  const bits = [];
  if (days) bits.push(week.streak ? <span key="s"><b>Day {week.streak}</b> of your streak</span> : <span key="s">Read one part today to start a streak</span>);
  if (path) bits.push(<span key="p"><b>{pw}</b> of <Link href={`/paths/${path.key}`}>{path.name}</Link></span>);
  if (reading) bits.push(<span key="r"><b>{left} min</b> left in <Link href={cat.bookPath(reading)} onClick={() => continueAt(reading.id, s.books[reading.id])}>{reading.title}</Link></span>);

  return (
    <div className="today">
      <p className="kicker lbl">Your library · {cat.COURSES.length} courses · {total} modules · {done} finished</p>
      <h1>{hello}.</h1>
      <p className="today-line">{bits.length ? bits.reduce((a, x, i) => (i ? [...a, <i key={'d' + i} aria-hidden="true">·</i>, x] : [x]), []) : <span>Pick a course below, or carry on where you stopped.</span>}</p>
      <div className="week" aria-label={days ? `Last 7 days: ${week.out.filter(x => x.v).length} days with reading` : 'Loading your week'}>
        {week.out.map(x => <span key={x.k} className={'wd' + (x.v ? (x.v.parts >= 3 ? ' l3' : x.v.parts >= 1 ? ' l2' : ' l1') : '') + (x.today ? ' now' : '')} title={x.k}><i />{x.label}</span>)}
        <Link href="/library/progress" className="week-more">Your year →</Link>
      </div>
    </div>
  );
}

/* ---------- 3. module strip ---------- */
function Strip({ books, s, bookPath }) {
  return (
    <ol className="strip" aria-label="Modules">
      {books.map(b => { const [t, c] = status(s, b); return <li key={b.id}><Link href={bookPath(b)} className={'sq ' + (c || 'todo')} title={`${b.no}. ${b.title}: ${t}`} aria-label={`${b.title}, ${t.toLowerCase()}`} /></li>; })}
    </ol>
  );
}

/* ---------- 4. fanned covers ---------- */
function Fan({ books, mini, bookPath, course, max = 6 }) {
  const shown = books.slice(0, max), n = shown.length, more = books.length - n;
  return (
    <div className="fan" style={{ '--n': n }}>
      {shown.map((b, i) => (
        <ViewTransition key={b.id} name={`book-${b.id}`} share="morph" default="none">
          <Link href={bookPath(b)} className={'fan-card' + (b.video ? ' has-video' : '')} style={{ '--i': i, '--mid': (n - 1) / 2 }} aria-label={b.title + (b.video ? ', has a video' : '')} dangerouslySetInnerHTML={{ __html: mini(b) }} />
        </ViewTransition>
      ))}
      {more > 0 && <Link href={course} className="fan-more" aria-label={`${more} more modules`}>+{more}<small>more</small></Link>}
    </div>
  );
}

function UpNext({ books, s, cat }) {
  const next = books.filter(b => !s.books[b.id]?.finished).slice(0, 3);
  if (!next.length) return null;
  return (
    <div className="upnext"><span className="lbl">Up next in this course</span>
      <ol>{next.map(b => { const [t, c] = status(s, b); return <li key={b.id}><Link href={cat.bookPath(b)}><span className="no">{cat.shelfmark(b)}</span><span className="t"><b>{b.title}</b><small>{b.minutes} min · {b.plates} interactive</small></span><span className={'chip ' + c}>{t}</span></Link></li>; })}</ol>
    </div>
  );
}

/* ---------- 2. bento ---------- */
export function CourseBento({ courses }) {
  const cat = useCatalog(), s = useStore();
  const lb = latestBook(s, cat.BOOKS), cur = lb ? lb.track : courses[0]?.key;
  const order = [...courses.filter(c => c.key === cur), ...courses.filter(c => c.key !== cur)];
  return (
    <div className="bento">
      {order.map((c, i) => {
        const books = cat.BOOKS.filter(b => b.track === c.key), done = books.filter(b => s.books[b.id]?.finished).length;
        const next = latestBook(s, books) || books.find(b => !s.books[b.id]?.finished) || books[0], started = !!s.books[next?.id];
        const big = i === 0, hours = Math.round(books.reduce((a, b) => a + b.minutes, 0) / 60);
        return (
          <article key={c.key} className={'tile' + (big ? ' big' : '')} data-track={c.key} style={{ '--i': i }}>
            <Link href={`/courses/${c.hash}`} className="tile-head">
              <span className="lbl">{c.code} · {books.length} modules{c.lessons ? ` · ${c.lessons} lessons` : ''} · about {hours} h</span>
              <h2>{c.name}</h2>
              {big && <p>{c.blurb}</p>}
            </Link>
            <div className="tile-body">
              <Fan books={books} mini={cat.mini} bookPath={cat.bookPath} course={`/courses/${c.hash}`} max={big ? 7 : 4} />
              {big && <UpNext books={books} s={s} cat={cat} />}
              <div className="tile-prog">
                <Strip books={books} s={s} bookPath={cat.bookPath} />
                <span className="lbl">{done} of {books.length} finished</span>
              </div>
              <div className="tile-acts">
                {next && <Link className="btn solid" href={cat.bookPath(next)} onClick={() => started && continueAt(next.id, s.books[next.id])}>{started ? 'Continue' : 'Start'} {cat.shelfmark(next)} <svg aria-hidden="true"><use href="#i-arrow" /></svg></Link>}
                <Link className="tile-link" href={`/courses/${c.hash}`}>Open the course</Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
