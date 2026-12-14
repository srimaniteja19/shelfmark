'use client';
// Select text in a module to highlight it or add a margin note. Click a highlight to edit it.
import { useCallback, useEffect, useRef, useState } from 'react';
import { play } from '@/lib/sound';
import { anchorFromSelection, paint, unpaint, restyle, listHighlights, createHighlight, updateHighlight, deleteHighlight } from '@/lib/highlights';

const COLORS = [['lime', 'Lime'], ['pink', 'Pink'], ['cyan', 'Cyan'], ['yellow', 'Yellow']];
const clampX = x => Math.max(12, Math.min(innerWidth - 12, x));

export default function Highlighter({ id }) {
  const [bar, setBar] = useState(null), [pop, setPop] = useState(null), [msg, setMsg] = useState('');
  const store = useRef(new Map()), lecRef = useRef(null), noteRef = useRef(null);

  useEffect(() => {
    const lec = document.getElementById('lec'); lecRef.current = lec;
    if (!lec) return;
    let alive = true;
    listHighlights(id).then(list => { if (!alive) return; for (const h of list) { store.current.set(String(h.id), h); paint(lec, h); } }).catch(() => {});

    let t = 0;
    const check = () => { clearTimeout(t); t = setTimeout(() => {
      const a = anchorFromSelection(lec);
      setBar(a ? { a, x: clampX(a.rect.left + a.rect.width / 2), top: a.rect.top, bottom: a.rect.bottom } : null);
    }, 30); };
    const onDown = e => { if (!e.target.closest('.hl-bar, .hl-pop')) setPop(null); };
    const onClick = e => {
      const m = e.target.closest('mark.hl'); if (!m || !getSelection().isCollapsed) return;
      const h = store.current.get(m.dataset.hl); if (!h) return;
      const r = m.getBoundingClientRect();
      setBar(null); setPop({ h, x: clampX(r.left + r.width / 2), top: r.top, bottom: r.bottom, note: h.note || '' });
    };
    const onScroll = () => { setBar(null); setPop(null); };
    lec.addEventListener('mouseup', check); lec.addEventListener('touchend', check); lec.addEventListener('keyup', check);
    lec.addEventListener('click', onClick); document.addEventListener('mousedown', onDown);
    document.addEventListener('selectionchange', () => { if (getSelection().isCollapsed) setBar(null); });
    addEventListener('scroll', onScroll, { passive: true });
    return () => {
      alive = false; clearTimeout(t);
      lec.removeEventListener('mouseup', check); lec.removeEventListener('touchend', check); lec.removeEventListener('keyup', check);
      lec.removeEventListener('click', onClick); document.removeEventListener('mousedown', onDown); removeEventListener('scroll', onScroll);
      for (const k of store.current.keys()) unpaint(lec, k);
      store.current.clear();
    };
  }, [id]);

  useEffect(() => { if (pop) setTimeout(() => noteRef.current?.focus(), 0); }, [pop?.h?.id]); // eslint-disable-line
  // n: add a note to the selected text
  useEffect(() => {
    if (!bar) return;
    const on = e => { if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !e.target.closest?.('input, textarea')) { e.preventDefault(); add('yellow', true); } };
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  }, [bar]); // eslint-disable-line

  const flash = m => { setMsg(m); setTimeout(() => setMsg(''), 2600); };
  const add = useCallback(async (color, withNote) => {
    const a = bar?.a, lec = lecRef.current; if (!a || !lec) return;
    setBar(null);
    try {
      const h = await createHighlight({ module: id, ch: a.ch, unit: a.unit, start: a.start, end: a.end, quote: a.quote, color });
      store.current.set(String(h.id), h); paint(lec, h); getSelection().removeAllRanges();
      // draw it in like a marker: one stroke after another across the pieces
      const ms = [...lec.querySelectorAll(`mark.hl[data-hl="${h.id}"]`)];
      let at = 0; ms.forEach(m => { const w = m.textContent.length; m.style.setProperty('--d', at + 'ms'); m.style.setProperty('--t', Math.min(520, 90 + w * 9) + 'ms'); at += Math.min(420, 60 + w * 7); m.classList.add('fresh'); setTimeout(() => m.classList.remove('fresh'), at + 900); });
      play('pencil');
      if (withNote) { const m = lec.querySelector(`mark.hl[data-hl="${h.id}"]`), r = m?.getBoundingClientRect(); if (r) setPop({ h, x: clampX(r.left + r.width / 2), top: r.top, bottom: r.bottom, note: '' }); }
    } catch (e) { flash(e.message); }
  }, [bar, id]);

  const save = async patch => {
    const lec = lecRef.current, h = pop.h;
    try { const n = await updateHighlight(h.id, patch); store.current.set(String(n.id), n); restyle(lec, n); setPop(p => p && { ...p, h: n }); if ('note' in patch) { setPop(null); flash('Note saved'); play('pencil'); } }
    catch (e) { flash(e.message); }
  };
  const remove = async () => {
    const lec = lecRef.current, h = pop.h; setPop(null);
    try { await deleteHighlight(h.id); unpaint(lec, h.id); store.current.delete(String(h.id)); } catch (e) { flash(e.message); }
  };

  const place = o => { const below = o.top < 120; return { left: o.x, top: below ? o.bottom + 10 : o.top - 10, transform: below ? 'translateX(-50%)' : 'translate(-50%, -100%)' }; };
  return (<>
    {bar && <div className="hl-bar" style={place(bar)} role="toolbar" aria-label="Highlight the selected text">
      {COLORS.map(([c, n]) => <button key={c} type="button" className="sw" data-c={c} aria-label={`Highlight in ${n.toLowerCase()}`} title={n} onMouseDown={e => e.preventDefault()} onClick={() => add(c)} />)}
      <button type="button" className="nb" onMouseDown={e => e.preventDefault()} onClick={() => add('yellow', true)}><svg aria-hidden="true"><use href="#i-note" /></svg>Note</button>
    </div>}
    {pop && <div className="hl-pop" style={place(pop)} role="dialog" aria-label="Edit highlight" onKeyDown={e => { if (e.key === 'Escape') setPop(null); }}>
      <blockquote>{pop.h.quote.length > 160 ? pop.h.quote.slice(0, 160) + '…' : pop.h.quote}</blockquote>
      <textarea ref={noteRef} rows={3} placeholder="Add a margin note…" value={pop.note} maxLength={4000} onChange={e => setPop({ ...pop, note: e.target.value })}
        onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') save({ note: pop.note }); }} />
      <div className="row">
        <span className="sws">{COLORS.map(([c, n]) => <button key={c} type="button" className="sw" data-c={c} aria-label={n} aria-pressed={pop.h.color === c} onClick={() => save({ color: c })} />)}</span>
        <button type="button" className="btn" onClick={remove}>Remove</button>
        <button type="button" className="btn solid" onClick={() => save({ note: pop.note })}>Save note</button>
      </div>
    </div>}
    {msg && <div className="hl-toast" role="status">{msg}</div>}
  </>);
}
