'use client';
// Search every module, ranked with BM25. The index loads the first time the box opens.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { esc } from '@/lib/catalog';
import { useCatalog } from './Catalog';
import { setPending, landOn } from '@/lib/nav';
import { useSync } from '@/lib/progress';

const stem = w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w;
const toks = s => (s.toLowerCase().match(/[a-z0-9]+/g) || []);
let idxP = null;
function buildIndex(bookById) {
  return idxP || (idxP = fetch('/search-index.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(({ books, units: raw }) => {
    const df = {}; let len = 0;
    const units = raw.map(([bi, ch, n, isHead, head, text]) => {
      const t = toks(text).map(stem); len += t.length; new Set(t).forEach(w => df[w] = (df[w] || 0) + 1);
      const chTitle = null;
      return { b: bookById(books[bi]), ch, n, isHead, head, text, t, chTitle };
    }).filter(u => u.b);
    return { units, df, N: units.length, avg: len / units.length };
  }).catch(e => { idxP = null; throw e; }));
}
function rank(I, q) {
  const qt = toks(q).map(stem); if (!qt.length) return [];
  const lastRaw = toks(q).pop(), out = [];
  for (const u of I.units) {
    let s = 0, all = true;
    qt.forEach((w, qi) => {
      const prefix = qi === qt.length - 1 && !/\s$/.test(q);
      let f = 0;
      if (prefix) { for (const x of u.t) if (x.startsWith(w) || x.startsWith(lastRaw)) f++; }
      else { for (const x of u.t) if (x === w) f++; }
      if (!f) { all = false; return; }
      const d = I.df[w] || 1, idf = Math.log(1 + (I.N - d + .5) / (d + .5));
      s += idf * f * 2.2 / (f + 1.2 * (.25 + .75 * u.t.length / I.avg));
    });
    if (!all) continue;
    if (u.isHead) s *= 1.6;
    out.push([s, u]);
  }
  return out.sort((a, b) => b[0] - a[0]).slice(0, 24).map(r => r[1]);
}
function snippet(text, q) {
  const words = toks(q).filter(w => w.length > 1), low = text.toLowerCase();
  let at = -1; for (const w of words) { const i = low.indexOf(w.length > 4 ? w.slice(0, -1) : w); if (i >= 0 && (at < 0 || i < at)) at = i; }
  let s = at > 70 ? '…' + text.slice(at - 60) : text; if (s.length > 220) s = s.slice(0, 220) + '…';
  let h = esc(s);
  const alts = words.map(w => (w.length > 4 ? w.slice(0, -1) : w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
  if (alts.length) h = h.replace(new RegExp(`\\b(${alts.join('|')})([a-z]*)`, 'gi'), '<mark>$1$2</mark>');
  return h;
}

export default function Search() {
  const S = useSync(), router = useRouter(), path = usePathname(), { BOOKS, COURSES, bookById, bookPath, coursePath, mini, shelfmark } = useCatalog();
  // the "/" hint pulses once on each of your first three visits, until you have used search
  useEffect(() => {
    let n = 0; try { n = +localStorage.getItem('sm-hint') || 0; } catch {}
    if (n >= 3 || sessionStorage.getItem('sm-hint-s')) return;
    try { localStorage.setItem('sm-hint', n + 1); sessionStorage.setItem('sm-hint-s', '1'); } catch {}
    const t = setTimeout(() => document.querySelectorAll('.sbtn kbd, .home-search kbd').forEach(k => { k.classList.remove('nudge'); void k.offsetWidth; k.classList.add('nudge'); }), 1400);
    return () => clearTimeout(t);
  }, []);
  const [open, setOpen] = useState(false), [q, setQ] = useState(''), [res, setRes] = useState([]), [sel, setSel] = useState(0), [note, setNote] = useState('');
  const input = useRef(null), list = useRef(null), back = useRef(null);

  const show = useCallback(() => {
    back.current = document.activeElement; setOpen(true);
    setTimeout(() => { input.current?.focus(); input.current?.select(); }, 0);
    setNote('Indexing…');
    buildIndex(bookById).then(I => setNote(`${I.N.toLocaleString('en-US')} passages in ${BOOKS.length} modules`)).catch(() => setNote('The index could not be loaded.'));
  }, [bookById, BOOKS.length]);
  const hide = useCallback(() => { setOpen(false); back.current?.focus?.(); }, []);

  useEffect(() => {
    const onKey = e => {
      const typing = e.target.matches?.('input, textarea, select, [contenteditable]');
      if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); show(); }
    };
    addEventListener('keydown', onKey); addEventListener('sm:search', show);
    return () => { removeEventListener('keydown', onKey); removeEventListener('sm:search', show); };
  }, [show]);

  useEffect(() => { if (open) try { localStorage.setItem('sm-hint', '9'); } catch {} }, [open]);
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(async () => {
      if (!q.trim()) { setRes([]); return; }
      try { setRes(rank(await buildIndex(bookById), q)); setSel(0); } catch {}
    }, 90);
    return () => clearTimeout(t);
  }, [q, open, bookById]);
  useEffect(() => { list.current?.querySelectorAll('button')[sel]?.scrollIntoView({ block: 'nearest' }); }, [sel]);

  const go = i => {
    const u = res[i]; if (!u) return; hide();
    const p = { b: u.b.id, ch: u.ch, n: u.n }, to = bookPath(u.b);
    if (path === to && document.getElementById('ch-' + u.ch)) landOn(p);
    else { setPending(p); router.push(to); }
  };
  const onKey = e => {
    if (e.key === 'ArrowDown') { setSel(s => Math.min(s + 1, res.length - 1)); e.preventDefault(); }
    if (e.key === 'ArrowUp') { setSel(s => Math.max(s - 1, 0)); e.preventDefault(); }
    if (e.key === 'Enter') { go(sel); e.preventDefault(); }
    if (e.key === 'Escape') hide();
  };

  return (
    <div className={'srch' + (open ? ' on' : '')} role="dialog" aria-modal="true" aria-label="Search every course" onClick={e => { if (e.target === e.currentTarget) hide(); }}>
      <div className="box">
        <label className="q"><svg aria-hidden="true"><use href="#i-search" /></svg>
          <input ref={input} type="search" placeholder="Search every course" autoComplete="off" spellCheck="false" aria-controls="sres" value={q} onChange={e => setQ(e.target.value)} onKeyDown={onKey} />
          <button type="button" onClick={hide}>Esc</button></label>
        <ol id="sres" ref={list} role="listbox" aria-label="Results">
          {!q.trim() ? <>
            <li className="jump"><span className="lbl">Go to</span><div>
              <button type="button" data-track="courses" onClick={() => { hide(); router.push('/library'); }}><i></i>Library</button>
              {COURSES.map(c => <button type="button" key={c.key} data-track={c.key} onClick={() => { hide(); router.push(coursePath(c)); }}><i></i>{c.name}</button>)}
              <button type="button" data-track="courses" onClick={() => { hide(); router.push('/library/progress'); }}><i></i>Your progress</button>
              <button type="button" data-track="courses" onClick={() => { hide(); router.push('/library/resources'); }}><i></i>Resources</button>
              <button type="button" data-track="courses" onClick={() => { hide(); router.push('/paths'); }}><i></i>Learning paths</button>
              <button type="button" data-track="courses" onClick={() => { hide(); router.push('/notes'); }}><i></i>My notes</button>
              {S.user?.admin && <button type="button" data-track="courses" onClick={() => { hide(); router.push('/library/requests'); }}><i></i>Requests</button>}
            </div></li>
            <li className="empty">Or type a word or phrase. Try <b>outbox</b>, <b>TTL</b>, <b>Huffman</b>, <b>cosine</b> or <b>canary</b>.</li></>
            : res.length ? res.map((u, i) => (
              <li key={u.b.id + '|' + u.ch + '|' + u.n} className="tw" style={{ '--i': i, '--n': Math.min(36, (u.isHead ? u.text : u.head || '').length) }}><button type="button" role="option" aria-selected={i === sel} data-track={u.b.track} data-ink={u.b.ink} onClick={() => go(i)} onMouseMove={() => sel !== i && setSel(i)}>
                <span dangerouslySetInnerHTML={{ __html: mini(u.b) }} style={{ display: 'contents' }} />
                <span className="rt"><small>{shelfmark(u.b)} · {u.b.title}</small><b>{u.isHead ? u.text : u.head}</b><p dangerouslySetInnerHTML={{ __html: snippet(u.text, q) }} /></span>
              </button></li>))
            : <li className="empty">Nothing matches “{q}”. Try fewer or simpler words.</li>}
        </ol>
        <div className="ft"><span>{note}</span><span>Ranked with BM25 · ↑ ↓ to move, Enter to open</span></div>
      </div>
    </div>
  );
}
