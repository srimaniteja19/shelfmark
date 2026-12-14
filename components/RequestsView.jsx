'use client';
// Ask for a new course or module; Claude builds it as a draft; you preview, then publish or send it back.
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSync } from '@/lib/progress';

const STEPS = [['queued', 'Queued'], ['building', 'Building'], ['ready', 'Ready to review'], ['published', 'Published']];
const when = d => new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function RequestsView() {
  const S = useSync();
  const [list, setList] = useState(null), [err, setErr] = useState(''), [body, setBody] = useState(''), [busy, setBusy] = useState(false), [reply, setReply] = useState({});
  const load = useCallback(() => fetch('/api/requests').then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error); setList(j.requests); }).catch(e => setErr(e.message)), []);
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);

  const submit = async e => {
    e.preventDefault(); setBusy(true); setErr('');
    try { const r = await fetch('/api/requests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body }) }); const j = await r.json(); if (!r.ok) throw new Error(j.error); setBody(''); await load(); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const act = async (id, action, comment) => {
    setErr('');
    try { const r = await fetch(`/api/requests/${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, comment }) }); const j = await r.json(); if (!r.ok) throw new Error(j.error); setReply(x => ({ ...x, [id]: '' })); await load(); }
    catch (x) { setErr(x.message); }
  };

  if (S.user && !S.user.admin) return <section className="ch-head"><div><h1>Requests</h1><p className="dek">Only the owner of this library can request new courses.</p></div></section>;
  const open = (list || []).filter(r => !['published', 'cancelled'].includes(r.status)), done = (list || []).filter(r => ['published', 'cancelled'].includes(r.status));

  const Card = ({ r }) => {
    const step = STEPS.findIndex(s => s[0] === r.status);
    return (
      <article className={'rq ' + r.status}>
        <header><span className="lbl">Request #{r.id} · {when(r.created_at)}</span><span className={'chip ' + (r.status === 'ready' ? 'reading' : r.status === 'published' ? 'done' : '')}>{r.status === 'cancelled' ? 'Cancelled' : STEPS[step]?.[1]}</span></header>
        <p className="rq-body">{r.body}</p>
        {r.status !== 'cancelled' && <ol className="rq-steps">{STEPS.map(([k, n], i) => <li key={k} className={i < step ? 'past' : i === step ? 'now' : ''}>{n}</li>)}</ol>}
        {r.messages?.length > 0 && <ul className="rq-msgs">{r.messages.map((m, i) => <li key={i} className={m.who}><b>{m.who === 'claude' ? 'Claude' : 'You'}</b><span>{m.text}</span><small>{when(m.at)}</small></li>)}</ul>}
        {r.built?.length > 0 && <div className="rq-built"><span className="lbl">Built for this request</span>{r.built.map(m => <Link key={m.id} href={m.status === 'draft' ? `/preview/${m.id}` : '/library'} className="btn">{m.status === 'draft' ? 'Preview: ' : ''}{m.title}</Link>)}</div>}
        {r.status === 'ready' && <div className="rq-acts">
          <button type="button" className="btn solid" onClick={() => act(r.id, 'publish', reply[r.id])}>Publish</button>
          <textarea rows={2} placeholder="What should change? (for Send back)" value={reply[r.id] || ''} onChange={e => setReply(x => ({ ...x, [r.id]: e.target.value }))} />
          <button type="button" className="btn" onClick={() => act(r.id, 'sendback', reply[r.id])}>Send back</button>
        </div>}
        {['queued', 'building'].includes(r.status) && <div className="rq-acts"><button type="button" className="btn" onClick={() => act(r.id, 'cancel')}>Cancel request</button></div>}
      </article>
    );
  };

  return (<>
    <section className="ch-head"><div>
      <p className="lbl"><Link href="/library">Library</Link> · {open.length} open</p>
      <h1>Requests</h1>
      <p className="dek">Ask for a new course or module. Then tell Claude, in your Shelfmark chat, to <b>check my requests</b>. It builds a draft only you can see; you preview it here and publish it, or send it back with notes.</p>
    </div></section>
    <div className="rq-body-wrap">
      <form className="rq-form" onSubmit={submit}>
        <label htmlFor="rq-new" className="lbl">New request</label>
        <textarea id="rq-new" rows={4} value={body} onChange={e => setBody(e.target.value)} placeholder="For example: next course, https://www.kirupa.com/…, same approach as AI Fundamentals. Or: add a module on caching to System Design." />
        <button className="btn solid" type="submit" disabled={busy || body.trim().length < 5}>{busy ? 'Sending…' : 'Add to the queue'}</button>
      </form>
      {err && <p className="err" role="alert">{err}</p>}
      {!list ? <p className="lbl">Loading…</p> : <>
        {open.map(r => <Card key={r.id} r={r} />)}
        {!open.length && <p className="rq-none">Nothing in the queue.</p>}
        {done.length > 0 && <details className="rq-done"><summary className="lbl">{done.length} finished</summary>{done.map(r => <Card key={r.id} r={r} />)}</details>}
      </>}
    </div>
  </>);
}
