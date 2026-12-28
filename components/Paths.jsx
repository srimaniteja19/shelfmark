'use client';
// Learning paths: pick a goal and a weekly pace, get a week-by-week plan across courses.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCatalog } from './Catalog';
import { useStore, status, pct } from '@/lib/progress';
import { localDay } from '@/lib/activity';
import { plan, weekIndex, fmtRange, PACES } from '@/lib/paths';
import Skeleton from './Skeleton';

let mineP = null;
const getMine = (fresh) => (fresh || !mineP ? (mineP = fetch('/api/paths').then(r => r.ok ? r.json() : { mine: null }).then(j => j.mine).catch(() => null)) : mineP);
function useMine() {
  const [mine, setMine] = useState(undefined);
  useEffect(() => { getMine().then(setMine); }, []);
  const set = async (body, method = 'POST') => {
    const r = await fetch('/api/paths', { method, headers: { 'Content-Type': 'application/json' }, body: method === 'POST' ? JSON.stringify({ ...body, today: localDay() }) : undefined });
    const j = await r.json().catch(() => ({})); mineP = Promise.resolve(j.mine ?? null); setMine(j.mine ?? null); return j.mine;
  };
  return [mine, set];
}
const hoursOf = (path, bookById) => Math.round(path.modules.reduce((a, id) => a + (bookById(id)?.minutes || 0), 0) / 60);

function Pace({ value, onChange }) {
  return <label className="pace"><span className="lbl">Pace</span><select value={value} onChange={e => onChange(+e.target.value)}>{PACES.map(h => <option key={h} value={h}>{h} hours a week</option>)}</select></label>;
}

// card actions on /paths
export function PathCardActions({ path }) {
  const [mine, set] = useMine(), router = useRouter(), [hours, setHours] = useState(4), [busy, setBusy] = useState(false);
  const isMine = mine?.path === path.key;
  return (
    <div className="pc-acts">
      {isMine ? <span className="chip done">Your path</span> : <Pace value={hours} onChange={setHours} />}
      {isMine ? <Link className="btn solid" href={`/paths/${path.key}`}>Open your plan</Link>
        : <button type="button" className="btn solid" disabled={busy} onClick={async () => { setBusy(true); await set({ path: path.key, hours }); router.push(`/paths/${path.key}`); }}>{mine ? 'Switch to this path' : 'Start this path'}</button>}
      {!isMine && <Link className="btn" href={`/paths/${path.key}`}>See the plan</Link>}
    </div>
  );
}

// the plan on /paths/[key]
export function PathPlan({ path }) {
  const cat = useCatalog(), s = useStore(), [mine, set] = useMine(), router = useRouter();
  const isMine = mine?.path === path.key, [hours, setHours] = useState(4);
  const h = isMine ? mine.hours : hours;
  const weeks = useMemo(() => plan(path, cat.bookById, h, isMine ? mine.started_on : null), [path, cat, h, isMine, mine]);
  const now = isMine ? Math.min(weekIndex(mine.started_on), weeks.length - 1) : -1;
  const books = weeks.flatMap(w => w.items), done = books.filter(b => s.books[b.id]?.finished).length;
  const due = isMine ? weeks.slice(0, now).reduce((a, w) => a + w.items.length, 0) : 0; // weeks that have ended
  const track = !isMine ? '' : done >= due ? 'On track' : `${due - done} ${due - done === 1 ? 'module' : 'modules'} behind`;
  if (mine === undefined) return <div style={{ padding: '24px var(--gut)' }}><Skeleton rows={3} kind="block" label="Loading your plan" /></div>;
  return (<>
    <div className="pp-bar">
      <div className="pp-prog"><b>{done}<small>/{books.length}</small></b><span className="lbl">modules finished{isMine ? ` · ${track}` : ''}</span><span className="meter"><i style={{ width: (books.length ? 100 * done / books.length : 0) + '%' }}></i></span></div>
      <div className="pp-acts">
        <Pace value={h} onChange={async v => { if (isMine) await set({ path: path.key, hours: v }); else setHours(v); }} />
        {isMine ? <button type="button" className="btn" onClick={async () => { await set({}, 'DELETE'); router.refresh(); }}>Leave this path</button>
          : <button type="button" className="btn solid" onClick={() => set({ path: path.key, hours })}>{mine ? 'Switch to this path' : 'Start this path'}</button>}
      </div>
    </div>
    <ol className="pp-weeks stagger">{weeks.map((w, i) => {
      const wDone = w.items.every(b => s.books[b.id]?.finished);
      return (
        <li key={w.n} className={(i === now ? 'now ' : '') + (wDone ? 'done' : '')}>
          <div className="wk"><span className="lbl">Week {w.n}</span>{isMine && <small>{fmtRange(w)}</small>}{i === now && <span className="chip reading">This week</span>}{wDone && <span className="chip done">Done</span>}<small>about {Math.round(w.minutes / 6) / 10} h</small></div>
          <ul>{w.items.map(b => {
            const [t, c] = status(s, b);
            return <li key={b.id} data-track={b.track} data-ink={b.ink}>
              <Link href={cat.bookPath(b)} className="pp-mod"><span dangerouslySetInnerHTML={{ __html: cat.mini(b) }} style={{ display: 'contents' }} />
                <span className="t"><small className="lbl">{cat.shelfmark(b)} · {cat.courseOf(b).name}</small><b>{b.title}</b><small>{b.minutes} min · {b.plates} interactive</small></span></Link>
              <span className="st"><span className={'chip ' + c}>{t}</span><span className="meter"><i style={{ width: pct(s, b) + '%' }}></i></span></span>
            </li>;
          })}</ul>
        </li>
      );
    })}</ol>
  </>);
}

// "your path" card on the library page
export function MyPath({ paths }) {
  const cat = useCatalog(), s = useStore(), [mine] = useMine();
  if (mine === undefined) return <section className="mypath" aria-busy="true"><Skeleton rows={1} kind="block" label="Loading your path" /></section>;
  const path = mine && paths.find(p => p.key === mine.path);
  if (!path) return (
    <section className="mypath empty"><div><span className="lbl"><svg aria-hidden="true"><use href="#i-path" /></svg> Learning paths</span><h2>Pick a goal, get a weekly plan</h2>
      <p>Ordered modules across courses, paced to the hours you have.</p></div>
      <div className="mp-paths">{paths.slice(0, 4).map(p => <Link key={p.key} href={`/paths/${p.key}`}><b>{p.name}</b><small>{p.modules.length} modules · about {hoursOf(p, cat.bookById)} h</small></Link>)}</div>
    </section>);
  const weeks = plan(path, cat.bookById, mine.hours, mine.started_on), i = Math.min(weekIndex(mine.started_on), weeks.length - 1), w = weeks[i];
  const next = weeks.flatMap(x => x.items).find(b => !s.books[b.id]?.finished);
  return (
    <section className="mypath">
      <div><span className="lbl"><svg aria-hidden="true"><use href="#i-path" /></svg> Your path · week {w.n} of {weeks.length}</span><h2><Link href={`/paths/${path.key}`}>{path.name}</Link></h2>
        <p>{fmtRange(w)} · {mine.hours} hours a week</p>
        <div className="mp-acts">{next && <Link className="btn solid" href={cat.bookPath(next)}>Next: {cat.shelfmark(next)} <svg aria-hidden="true"><use href="#i-arrow" /></svg></Link>}<Link className="btn" href={`/paths/${path.key}`}>Whole plan</Link></div></div>
      <ul className="mp-week">{w.items.map(b => { const [t, c] = status(s, b); return <li key={b.id} data-track={b.track} data-ink={b.ink}><Link href={cat.bookPath(b)}><span dangerouslySetInnerHTML={{ __html: cat.mini(b) }} style={{ display: 'contents' }} /><span><b>{b.title}</b><span className={'chip ' + c}>{t}</span></span></Link></li>; })}</ul>
    </section>);
}
export { hoursOf };
