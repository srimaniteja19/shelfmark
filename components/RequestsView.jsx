'use client';
// Course requests: a list on the left, the selected request on the right.
// You ask; Claude builds a draft; you preview it, then publish it or send it back.
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSync } from '@/lib/progress';
import Skeleton from './Skeleton';
import { useCatalog } from './Catalog';
import { YouTube } from './Video';

const STEPS = [['queued', 'Queued'], ['building', 'Building'], ['ready', 'Ready to review'], ['published', 'Published']];
const LABEL = { queued: 'Queued', building: 'Building', ready: 'Ready to review', published: 'Published', cancelled: 'Cancelled' };
const FILTERS = [['all', 'All'], ['review', 'To review'], ['open', 'In progress'], ['done', 'Done']];
const inFilter = (r, f) => f === 'all' || (f === 'review' ? r.status === 'ready' : f === 'open' ? ['queued', 'building'].includes(r.status) : ['published', 'cancelled'].includes(r.status));
const when = d => new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const day = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
// a short title: the built module's title, or the first sentence of the request
const titleOf = r => r.kind === 'video' ? `Video: ${r.module_title || r.module_id}${r.chapter ? ` · ${r.chapter}` : ''}` : r.built?.[0]?.title || (r.body.split(/(?<=[.!?])\s|\n/)[0] || r.body).slice(0, 90) + ((r.body.split(/(?<=[.!?])\s|\n/)[0] || r.body).length > 90 ? '…' : '');

export default function RequestsView() {
  const S = useSync(), router = useRouter(), sp = useSearchParams();
  const [list, setList] = useState(null), [err, setErr] = useState(''), [filter, setFilter] = useState('all');
  const [composing, setComposing] = useState(false), [body, setBody] = useState(''), [busy, setBusy] = useState(false);
  const [reply, setReply] = useState(''), [full, setFull] = useState(false), [yt, setYt] = useState(''), [ytTitle, setYtTitle] = useState('');
  const cat = useCatalog();
  const [kind, setKind] = useState('course'), [mod, setMod] = useState(''), [chapter, setChapter] = useState(''), [length, setLength] = useState('overview');
  const sel = sp.get('r');
  // "Ask for a video" on a module page lands here with the module picked
  useEffect(() => { if (sp.get('new') === 'video') { setComposing(true); setKind('video'); setMod(sp.get('m') || ''); setChapter(''); } }, [sp]);
  const modB = cat.bookById(mod);

  const load = useCallback(() => fetch('/api/requests').then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error); setList(j.requests); }).catch(e => setErr(e.message)), []);
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);
  useEffect(() => { setReply(''); setFull(false); }, [sel]);

  const counts = useMemo(() => Object.fromEntries(FILTERS.map(([k]) => [k, (list || []).filter(r => inFilter(r, k)).length])), [list]);
  const shown = (list || []).filter(r => inFilter(r, filter));
  const cur = (list || []).find(r => String(r.id) === sel) || (!composing && shown[0]) || null;
  const pick = id => {
    router.replace(`/library/requests?r=${id}`, { scroll: false });
    if (matchMedia('(max-width: 860px)').matches) setTimeout(() => document.querySelector('.rq-main')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  const submit = async e => {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const payload = kind === 'video' ? { kind, module_id: mod, chapter: chapter || null, length, body } : { body };
      const r = await fetch('/api/requests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      setBody(''); setComposing(false); setFilter('all'); await load(); pick(j.id);
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const act = async (action, comment, extra = {}) => {
    setErr('');
    try { const r = await fetch(`/api/requests/${cur.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, comment, ...extra }) }); const j = await r.json(); if (!r.ok) throw new Error(j.error); setReply(''); await load(); }
    catch (x) { setErr(x.message); }
  };

  if (S.user && !S.user.admin) return <div className="rq-wrap"><p className="rq-empty">Only the owner of this library can make requests.</p></div>;

  const step = cur ? STEPS.findIndex(s => s[0] === cur.status) : -1;
  const long = cur && cur.body.length > 420;
  return (
    <div className="rq-wrap">
      <aside className="rq-side" aria-label="Your requests">
        <button type="button" className="btn solid rq-new" onClick={() => { setComposing(true); setKind('course'); router.replace('/library/requests', { scroll: false }); }}>+ New request</button>
        <div className="rq-filters" role="tablist" aria-label="Filter requests">
          {FILTERS.map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}>{n}<span>{counts[k] ?? 0}</span></button>)}
        </div>
        {!list ? <Skeleton rows={3} label="Loading requests" />
          : !shown.length ? <p className="rq-none">{filter === 'all' ? 'No requests yet.' : 'Nothing here.'}</p>
          : <ul className="rq-list">{shown.map(r => (
            <li key={r.id}><button type="button" className={'rq-item s-' + r.status} aria-current={cur?.id === r.id && !composing ? 'true' : undefined} onClick={() => { setComposing(false); pick(r.id); }}>
              <span className="dot" aria-hidden="true" /><span className="t"><b>{r.kind === 'video' && <i className="rq-kind">Video</i>}{titleOf(r)}</b><small>#{r.id} · {LABEL[r.status]} · {day(r.updated_at)}</small></span>
            </button></li>))}</ul>}
      </aside>

      <section className="rq-main" aria-live="polite">
        {err && <p className="err" role="alert">{err}</p>}
        {composing || (list && !list.length) ? (
          <form className="rq-compose" onSubmit={submit}>
            <h2>New request</h2>
            <div className="rq-kinds" role="radiogroup" aria-label="What to make">
              {[['course', 'Course or module', 'New reading material'], ['video', 'Video explainer', 'For a module you already have']].map(([k, n, d]) => (
                <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}><b>{n}</b><small>{d}</small></button>))}
            </div>
            {kind === 'course' ? <>
              <p className="hint">Describe the course or module: a link to follow, a transcript, a topic and how deep to go. Claude builds it as a draft you review before anyone else sees it.</p>
              <textarea rows={8} value={body} onChange={e => setBody(e.target.value)} autoFocus placeholder={'Examples:\n· Next course: https://www.kirupa.com/…, same approach as AI Fundamentals.\n· Add a module on caching to System Design.\n· Turn this transcript into a lecture: …'} />
            </> : <>
              <p className="hint">Claude scripts, animates and narrates an explainer in Shelfmark's own design and sends you the MP4 in your Shelfmark chat. You upload it to Prompt to Packet as Unlisted and paste the link here; it goes onto the module page.</p>
              <div className="rq-fields">
                <label><span className="lbl">Module</span>
                  <select value={mod} onChange={e => { setMod(e.target.value); setChapter(''); }} required>
                    <option value="">Pick a module…</option>
                    {cat.COURSES.map(c => <optgroup key={c.key} label={c.name}>{cat.BOOKS.filter(b => b.track === c.key).map(b => <option key={b.id} value={b.id}>{cat.shelfmark(b)} · {b.title}</option>)}</optgroup>)}
                  </select></label>
                <label><span className="lbl">Covering</span>
                  <select value={chapter} onChange={e => setChapter(e.target.value)} disabled={!modB}>
                    <option value="">The whole module</option>
                    {modB && Array.from({ length: modB.parts || 0 }, (_, i) => <option key={i} value={`Part ${i + 1}`}>Part {i + 1} only</option>)}
                  </select></label>
              </div>
              <fieldset className="rq-len"><legend className="lbl">Length</legend>
                {[['short', 'Short', 'about 1 min'], ['overview', 'Overview', '2 to 3 min'], ['deep', 'Deep dive', '5 to 8 min']].map(([k, n, d]) => (
                  <label key={k}><input type="radio" name="len" value={k} checked={length === k} onChange={() => setLength(k)} /><span><b>{n}</b><small>{d}</small></span></label>))}
              </fieldset>
              <label className="rq-notes"><span className="lbl">Anything specific? (optional)</span>
                <textarea rows={4} value={body} onChange={e => setBody(e.target.value)} placeholder="Focus on the hash ring rebalancing, use a real-world example, keep it playful…" /></label>
            </>}
            <div className="rq-row"><button className="btn solid" type="submit" disabled={busy || (kind === 'course' ? body.trim().length < 5 : !mod)}>{busy ? 'Adding…' : kind === 'video' ? 'Ask for this video' : 'Add to the queue'}</button>{list?.length > 0 && <button type="button" className="btn" onClick={() => setComposing(false)}>Cancel</button>}</div>
          </form>
        ) : cur ? (
          <article className={'rq-detail s-' + cur.status}>
            <header>
              <span className="lbl">Request #{cur.id} · asked {when(cur.created_at)}</span>
              <h2>{titleOf(cur)}</h2>
              {cur.status === 'cancelled' ? <span className="chip">Cancelled</span>
                : <ol className="rq-steps" aria-label="Progress">{STEPS.map(([k, n], i) => <li key={k} className={i < step ? 'past' : i === step ? 'now' : ''} aria-current={i === step ? 'step' : undefined}>{n}</li>)}</ol>}
            </header>

            {cur.kind === 'video' && ['building', 'ready'].includes(cur.status) && !cur.videos?.length && (
              <form className="rq-review rq-attach" onSubmit={e => { e.preventDefault(); act('attach', '', { youtube: yt, title: ytTitle }).then(() => { setYt(''); setYtTitle(''); }); }}>
                <div><b>{cur.status === 'ready' ? 'Your video is ready' : 'Got the video already?'}</b>
                  <p>{cur.status === 'ready' ? <>Claude sent the MP4 in your Shelfmark chat. Upload it to Prompt to Packet as <b>Unlisted</b>, then paste its link here. It goes straight onto {cur.module_title}.</> : <>Upload it to Prompt to Packet as <b>Unlisted</b> and paste its link here.</>}</p></div>
                <label><span className="lbl">YouTube link</span><input type="url" inputMode="url" required value={yt} onChange={e => setYt(e.target.value)} placeholder="https://youtu.be/…" /></label>
                <label><span className="lbl">Title on the page (optional)</span><input value={ytTitle} onChange={e => setYtTitle(e.target.value)} placeholder={`${cur.module_title}${cur.chapter ? ` · ${cur.chapter}` : ''}`} /></label>
                <div className="rq-row"><button className="btn solid" type="submit" disabled={!yt.trim()}>Add to the module page</button></div>
                {cur.status === 'ready' && <label className="rq-note"><span className="lbl">Or send it back</span>
                  <textarea rows={3} placeholder="What should change in the video?" value={reply} onChange={e => setReply(e.target.value)} />
                  <button type="button" className="btn" disabled={!reply.trim()} onClick={() => act('sendback', reply)}>Send back with these notes</button></label>}
              </form>
            )}
            {cur.kind === 'video' && cur.status === 'ready' && cur.videos?.length > 0 && (
              <div className="rq-review rq-vreview">
                <div><b>Ready for you to watch</b><p>It's uploaded unlisted to Prompt to Packet. Publish it to put it on {cur.module_title}, or send it back with notes.</p></div>
                <div className="rq-vids">{cur.videos.map(v => <figure key={v.id}><YouTube v={v} /><figcaption>{v.title}</figcaption></figure>)}</div>
                <div className="rq-row"><button type="button" className="btn solid" onClick={() => act('publish', reply)}>Publish to the module page</button>
                  <a className="btn" href={`https://youtu.be/${cur.videos[0].youtube_id}`} target="_blank" rel="noreferrer">Open on YouTube ↗</a></div>
                <label className="rq-note"><span className="lbl">Or send it back</span>
                  <textarea rows={3} placeholder="What should change?" value={reply} onChange={e => setReply(e.target.value)} />
                  <button type="button" className="btn" disabled={!reply.trim()} onClick={() => act('sendback', reply)}>Send back with these notes</button></label>
              </div>
            )}
            {cur.kind === 'video' && cur.status === 'published' && (
              <div className="rq-done-box"><b>Published.</b> The video is on <Link href={cat.bookById(cur.module_id) ? cat.bookPath(cat.bookById(cur.module_id)) : '/library'}>{cur.module_title}</Link>.</div>
            )}
            {cur.kind !== 'video' && cur.status === 'ready' && cur.built?.length > 0 && (
              <div className="rq-review">
                <div><b>Ready for you to review</b><p>Open the draft, read it through, then publish it or send it back with notes.</p></div>
                <div className="rq-row">{cur.built.map(m => <Link key={m.id} className="btn" href={`/preview/${m.id}`}>Preview: {m.title} ↗</Link>)}
                  <button type="button" className="btn solid" onClick={() => act('publish', reply)}>Publish</button></div>
                <label className="rq-note"><span className="lbl">Or send it back</span>
                  <textarea rows={3} placeholder="What should change?" value={reply} onChange={e => setReply(e.target.value)} />
                  <button type="button" className="btn" disabled={!reply.trim()} onClick={() => act('sendback', reply)}>Send back with these notes</button></label>
              </div>
            )}
            {cur.kind !== 'video' && cur.status === 'published' && cur.built?.length > 0 && (
              <div className="rq-done-box"><b>Published.</b> {cur.built.map(m => m.title).join(', ')} {cur.built.length === 1 ? 'is' : 'are'} live in your library.</div>
            )}
            {['queued', 'building'].includes(cur.status) && (
              <div className="rq-wait"><b>{cur.status === 'queued' ? 'Waiting in the queue.' : cur.kind === 'video' ? 'Claude is making this video.' : 'Claude is building this.'}</b> {cur.status === 'queued' ? <>Say <code>check my requests</code> in your Shelfmark chat with Claude to start it.</> : 'The draft will appear here when it is ready.'}</div>
            )}

            {cur.kind === 'video' && <dl className="rq-vmeta"><div><dt>Module</dt><dd>{cur.module_title}</dd></div><div><dt>Covering</dt><dd>{cur.chapter || 'The whole module'}</dd></div><div><dt>Length</dt><dd>{{ short: 'Short, about 1 min', overview: 'Overview, 2 to 3 min', deep: 'Deep dive, 5 to 8 min' }[cur.length] || 'Overview'}</dd></div></dl>}
            <section className="rq-sec"><h3 className="lbl">What you asked for</h3>
              <p className={'rq-text' + (long && !full ? ' clip' : '')}>{cur.body}</p>
              {long && <button type="button" className="rq-more" onClick={() => setFull(!full)}>{full ? 'Show less' : `Show all (${Math.round(cur.body.length / 1000)}k characters)`}</button>}
            </section>

            {cur.messages?.length > 0 && <section className="rq-sec"><h3 className="lbl">Updates</h3>
              <ol className="rq-thread">{cur.messages.map((m, i) => <li key={i} className={m.who}><span className="who">{m.who === 'claude' ? 'Claude' : 'You'}</span><p>{m.text}</p><time>{when(m.at)}</time></li>)}</ol>
            </section>}

            {['queued', 'building'].includes(cur.status) && <div className="rq-row"><button type="button" className="btn ghost" onClick={() => act('cancel')}>Cancel this request</button></div>}
          </article>
        ) : <p className="rq-empty">Pick a request on the left.</p>}
      </section>
    </div>
  );
}
