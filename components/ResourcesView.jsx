'use client';
// The Resources tab: a saved roadmap of outside articles and videos, organised as a map.
// No lecture content here; each concept can be ticked as learned, and the owner can save real links
// or ask Claude for a lecture on it (which goes to Requests).
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSync } from '@/lib/progress';
import { useCatalog } from './Catalog';
import { play } from '@/lib/sound';

const searchArticle = a => 'https://www.google.com/search?q=' + encodeURIComponent(`${a.title}${a.by ? ' ' + a.by : ''}`);
const searchVideo = v => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${v.title}${v.by ? ' ' + v.by : ''}`);
const norm = s => s.toLowerCase().normalize('NFKD').replace(/[^\w\s]/g, ' ');

export default function ResourcesView({ road }) {
  const { data } = road, S = useSync(), owner = !!S.user?.admin, cat = useCatalog();
  const [items, setItems] = useState(data.items);
  const [done, setDone] = useState(() => new Set()), [loaded, setLoaded] = useState(false);
  const [q, setQ] = useState(''), [mode, setMode] = useState('all'), [stage, setStage] = useState(null);
  const [toast, setToast] = useState(''), [editing, setEditing] = useState(null);
  const toastT = useRef();
  const say = m => { setToast(m); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToast(''), 2600); };

  useEffect(() => { fetch(`/api/roadmaps/${road.key}`).then(r => r.ok ? r.json() : { done: [] }).then(j => { setDone(new Set(j.done)); setLoaded(true); }).catch(() => setLoaded(true)); }, [road.key]);

  const stageOf = useMemo(() => { const m = {}; data.stages.forEach((s, i) => s.parts.forEach(p => m[p] = { ...s, i })); return m; }, [data.stages]);
  const byN = useMemo(() => new Map(items.map(i => [i.n, i])), [items]);
  const shelf = n => (data.shelf?.[n] || []).map(id => cat.bookById(id)).filter(Boolean);

  const visible = useMemo(() => {
    const t = norm(q).split(/\s+/).filter(Boolean);
    return new Set(items.filter(i => {
      if (stage && stageOf[i.part]?.key !== stage) return false;
      if (mode === 'star' && !i.star) return false;
      if (mode === 'todo' && done.has(i.n)) return false;
      if (mode === 'shelf' && !shelf(i.n).length) return false;
      if (!t.length) return true;
      const hay = norm(`${i.n} ${i.title} ${i.article?.title || ''} ${i.article?.by || ''} ${i.video?.title || ''} ${i.video?.by || ''}`);
      return t.every(w => hay.includes(w));
    }).map(i => i.n));
  }, [items, q, mode, stage, done, stageOf]); // eslint-disable-line

  const toggle = async n => {
    const on = !done.has(n), next = new Set(done); on ? next.add(n) : next.delete(n); setDone(next);
    if (on) play('stamp');
    const r = await fetch(`/api/roadmaps/${road.key}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ item: n, done: on }) }).catch(() => null);
    if (!r?.ok) { setDone(done); say('Couldn’t save that. Check your connection.'); }
  };
  const saveLink = async (n, kind, url) => {
    const r = await fetch(`/api/roadmaps/${road.key}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ item: n, kind, url }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return say(j.error || 'Couldn’t save the link.');
    setItems(xs => xs.map(i => i.n === n ? { ...i, [kind]: { ...i[kind], url: j.url || undefined } } : i)); setEditing(null);
    say(j.url ? 'Link saved.' : 'Link cleared; it searches again.');
  };
  const askLecture = async i => {
    const body = `Build a lecture on #${i.n} ${i.title} (from the “${road.title}” roadmap, Part ${i.part}).\nResources to draw on:\n· Article: ${i.article.title}${i.article.by ? ` (${i.article.by})` : ''}${i.article.url ? ` ${i.article.url}` : ''}\n· Video: ${i.video.title}${i.video.by ? ` (${i.video.by})` : ''}${i.video.url ? ` ${i.video.url}` : ''}`;
    const r = await fetch('/api/requests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body }) });
    say(r.ok ? `Asked for a lecture on “${i.title}”. It’s in Requests.` : 'Couldn’t add the request.');
  };
  const jump = n => { setQ(''); setMode('all'); setStage(null); requestAnimationFrame(() => { const el = document.getElementById('c-' + n); if (!el) return; el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }); };
  const pickStage = k => { setStage(s => s === k ? null : k); requestAnimationFrame(() => document.getElementById('rs-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' })); };

  const learned = done.size, total = items.length, linked = items.reduce((a, i) => a + (i.article?.url ? 1 : 0) + (i.video?.url ? 1 : 0), 0);
  const starters = items.filter(i => i.star);

  return (
    <div className="rs">
      {/* ---------- hero ---------- */}
      <header className="rs-hero">
        <div className="rs-big" aria-hidden="true"><span className="l1">162</span><span className="l2">162</span><span className="l3">162</span></div>
        <div className="rs-hd">
          <p className="lbl">Resources · roadmap</p>
          <h1>{road.title.replace(/^162 /, '')}</h1>
          <p className="rs-sub">{road.subtitle}</p>
          <div className="rs-stats">
            <span><b>{data.parts.length}</b> parts</span><span><b>{total}</b> concepts</span><span><b>{total * 2}</b> resources</span><span><b>{starters.length}</b> starters</span>
          </div>
        </div>
        <Ring value={learned} total={total} loaded={loaded} />
      </header>

      {/* ---------- the map ---------- */}
      <section className="rs-map" aria-label="The map">
        <div className="rs-sec-hd"><h2>The map</h2><p>Every system takes requests, stores data, lets work wait, survives failure and scales. Pick a stop to filter the list.</p></div>
        <ol className="rs-stops">
          {data.stages.map((s, i) => {
            const its = items.filter(x => s.parts.includes(x.part)), d = its.filter(x => done.has(x.n)).length;
            return (
              <li key={s.key} data-ink={s.ink} style={{ '--i': i }} className={stage === s.key ? 'on' : ''}>
                <button type="button" onClick={() => pickStage(s.key)} aria-pressed={stage === s.key}>
                  <span className="no">{i + 1}</span>
                  <b>{s.name}</b><small>{s.blurb}</small>
                  <span className="meta"><span>Part{s.parts.length > 1 ? 's' : ''} {s.parts.join(', ')}</span><span>{its.length} concepts</span></span>
                  <span className="bar" aria-hidden="true"><i style={{ width: (d / its.length * 100) + '%' }} /></span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="rs-tag">Every “Design X” answer is built from <mark>these pieces</mark>.</p>
      </section>

      {/* ---------- watch first ---------- */}
      <section className="rs-watch" aria-label="Watch first">
        <div className="rs-sec-hd"><h2>Watch first</h2><p>If you’d rather start with pictures: three videos to set the scene.</p></div>
        <div className="rs-reels">{data.intro.map((v, i) => (
          <a key={i} className="reel" href={v.url || searchVideo(v)} target="_blank" rel="noopener" style={{ '--i': i }}>
            <span className="holes" aria-hidden="true" /><span className="play" aria-hidden="true"><svg><use href="#i-play" /></svg></span>
            <b>{v.title}</b><small>{v.note}</small><span className="go">{v.url ? 'Watch' : 'Find on YouTube'} ↗</span>
            <span className="holes" aria-hidden="true" />
          </a>))}</div>
      </section>

      {/* ---------- starters ---------- */}
      <section className="rs-start" aria-label="Start with these 15">
        <div className="rs-sec-hd"><h2>Short on time? Start with these {starters.length}</h2><p>They come up again and again, and much of the rest builds on them.</p></div>
        <div className="rs-cards">{starters.map((i, k) => (
          <article key={i.n} className={'scard' + (done.has(i.n) ? ' done' : '')} data-ink={stageOf[i.part]?.ink} style={{ '--i': k, '--r': ((i.n * 37) % 7 - 3) * .6 + 'deg' }}>
            <span className="sn">#{i.n}</span><span className="st">{stageOf[i.part]?.name}</span>
            <button type="button" className="sj" onClick={() => jump(i.n)}>{i.title}</button>
            <button type="button" className="stamp-btn" onClick={() => toggle(i.n)} aria-pressed={done.has(i.n)} aria-label={`${i.title}: ${done.has(i.n) ? 'learned' : 'mark as learned'}`}>{done.has(i.n) ? 'Learned' : 'Mark learned'}</button>
          </article>))}</div>
      </section>

      {/* ---------- toolbar ---------- */}
      <div className="rs-bar" id="rs-list">
        <label className="rs-q"><svg aria-hidden="true"><use href="#i-search" /></svg><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Filter: kafka, idempotency, Hello Interview…" aria-label="Filter concepts" /></label>
        <div className="rs-modes" role="radiogroup" aria-label="Show">
          {[['all', 'All'], ['star', '★ Starters'], ['todo', 'Not learned'], ['shelf', 'On your shelf']].map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={mode === k} onClick={() => setMode(k)}>{l}</button>)}
        </div>
        <span className="rs-count" aria-live="polite">{visible.size} of {total}{stage ? ` · ${data.stages.find(s => s.key === stage).name}` : ''}{stage && <button type="button" onClick={() => setStage(null)} aria-label="Clear stop filter">×</button>}</span>
      </div>

      {/* ---------- parts ---------- */}
      <div className="rs-parts">
        {data.parts.map(p => {
          const its = items.filter(i => i.part === p.num && visible.has(i.n)); if (!its.length) return null;
          const st = stageOf[p.num];
          return (
            <section key={p.num} className="rs-part" data-ink={st?.ink} id={'part-' + p.num}>
              <header>
                <span className="rn" aria-hidden="true">{p.num}</span>
                <div><p className="lbl">Part {p.num} · {st?.name}</p><h2>{p.title.replace(/[“”]/g, '"')}</h2><p className="why">{p.blurb}</p></div>
                <p className="ask"><span className="lbl">Try this</span>{p.ask}</p>
              </header>
              <ol className="rs-items">
                {its.map(i => {
                  const sh = shelf(i.n), isDone = done.has(i.n);
                  return (
                    <li key={i.n} id={'c-' + i.n} className={'ci' + (isDone ? ' done' : '')}>
                      <button type="button" className="tick" onClick={() => toggle(i.n)} aria-pressed={isDone} aria-label={`${i.title}: ${isDone ? 'learned' : 'mark as learned'}`}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" /></svg></button>
                      <span className="cn">{String(i.n).padStart(3, '0')}</span>
                      <div className="ct">
                        <h3>{i.title}{i.star && <span className="star" title="A starter concept">★</span>}</h3>
                        {sh.length > 0 && <span className="onshelf">{sh.map(b => <Link key={b.id} href={cat.bookPath(b)}>On your shelf: {cat.shelfmark(b)} {b.title} →</Link>)}</span>}
                      </div>
                      <div className="cr">
                        {['article', 'video'].map(kind => { const r = i[kind]; if (!r) return null; const ed = editing === `${i.n}-${kind}`;
                          return (
                            <div key={kind} className={'res ' + kind + (r.url ? ' linked' : '')}>
                              <a href={r.url || (kind === 'video' ? searchVideo(r) : searchArticle(r))} target="_blank" rel="noopener" title={r.url ? r.url : `Search for “${r.title}”`}>
                                <span className="k" aria-hidden="true">{kind === 'video' ? <svg viewBox="0 0 16 16"><path d="M5 3.5v9l8-4.5z" /></svg> : <svg viewBox="0 0 16 16"><path d="M3 2h7l3 3v9H3z M10 2v3h3" /></svg>}</span>
                                <span className="rt"><b>{r.title}</b>{r.by && <small>{r.by}</small>}</span>
                                <span className="how" aria-label={r.url ? 'Opens the link' : 'Opens a search'}>{r.url ? '↗' : <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>}</span>
                              </a>
                              {owner && !ed && <button type="button" className="edit" onClick={() => setEditing(`${i.n}-${kind}`)} aria-label={`${r.url ? 'Change' : 'Add'} the link for ${r.title}`}>{r.url ? 'edit link' : '+ link'}</button>}
                              {ed && <LinkForm url={r.url} onSave={u => saveLink(i.n, kind, u)} onCancel={() => setEditing(null)} />}
                            </div>
                          ); })}
                      </div>
                      {owner && <button type="button" className="ask-lec" onClick={() => askLecture(i)} title="Ask Claude for a lecture on this">Ask for a lecture</button>}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
        {visible.size === 0 && <div className="rs-empty"><b>Nothing matches.</b><p>Try another word, or clear the filters.</p><button type="button" className="btn" onClick={() => { setQ(''); setMode('all'); setStage(null); }}>Clear filters</button></div>}
      </div>

      {/* ---------- follow-ups ---------- */}
      <section className="rs-follow" aria-label="When the follow-up question catches you">
        <div className="rs-sec-hd"><h2>When the follow-up catches you</h2><p>Questions that trip people up, and where in the map the answer lives. Tap a card to turn it.</p></div>
        <div className="rs-flip">{data.followups.map(([t, ns], k) => <Flip key={k} t={t} ns={ns} byN={byN} jump={jump} k={k} />)}</div>
      </section>

      <p className="rs-src">{road.source}{owner && ` ${linked} of ${total * 2} resources have a saved link; the rest open a search for their exact title.`}</p>
      {toast && <div className="rs-toast" role="status">{toast}</div>}
    </div>
  );
}

function Ring({ value, total, loaded }) {
  const r = 46, c = 2 * Math.PI * r, f = total ? value / total : 0;
  return (
    <div className="rs-ring" aria-label={`${value} of ${total} concepts learned`}>
      <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r={r} className="tr" /><circle cx="60" cy="60" r={r} className="fl" style={{ strokeDasharray: c, strokeDashoffset: c * (1 - f) }} /></svg>
      <div><b>{loaded ? value : '·'}</b><small>of {total} learned</small></div>
    </div>
  );
}

function LinkForm({ url, onSave, onCancel }) {
  const [v, setV] = useState(url || '');
  return (
    <form className="lf" onSubmit={e => { e.preventDefault(); onSave(v); }}>
      <input type="url" value={v} onChange={e => setV(e.target.value)} placeholder="https://…" autoFocus aria-label="Link" onKeyDown={e => e.key === 'Escape' && onCancel()} />
      <button type="submit" className="btn solid">Save</button>
      {url && <button type="button" className="btn" onClick={() => onSave('')}>Clear</button>}
      <button type="button" className="btn" onClick={onCancel}>Cancel</button>
    </form>
  );
}

function Flip({ t, ns, byN, jump, k }) {
  const [on, setOn] = useState(false);
  return (
    <div className={'fc' + (on ? ' on' : '')} style={{ '--i': k }}>
      <button type="button" className="fc-in" onClick={() => setOn(o => !o)} aria-expanded={on}>
        <span className="front"><span className="lbl">Follow-up</span><b>“{t}”</b><small>Turn over →</small></span>
        <span className="back"><span className="lbl">Look at</span>{ns.map(n => <span key={n} className="fx">#{n} {byN.get(n)?.title}</span>)}</span>
      </button>
      <div className="fc-go">{on && ns.map(n => <button key={n} type="button" onClick={() => jump(n)}>Go to #{n}</button>)}</div>
    </div>
  );
}
