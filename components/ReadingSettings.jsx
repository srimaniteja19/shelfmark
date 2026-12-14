'use client';
// Text size, line spacing and focus mode for the lecture text, remembered in this browser.
import { useEffect, useRef, useState } from 'react';
import { play } from '@/lib/sound';

const KEY = 'shelfmark-read';
const SIZES = [['s', 'S', '16px'], ['m', 'M', '18px'], ['l', 'L', '20.5px']];
const SPACES = [['normal', 'Normal', '1.68'], ['relaxed', 'Relaxed', '1.9']];
const load = () => { try { return { size: 'm', space: 'normal', focus: false, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { size: 'm', space: 'normal', focus: false }; } };
function apply(s) {
  const r = document.documentElement;
  r.style.setProperty('--read-size', SIZES.find(x => x[0] === s.size)?.[2] || '18px');
  r.style.setProperty('--read-lh', SPACES.find(x => x[0] === s.space)?.[2] || '1.68');
  r.classList.toggle('focus-read', !!s.focus);
}

export default function ReadingSettings() {
  const [s, setS] = useState(null), [open, setOpen] = useState(false), box = useRef(null);
  useEffect(() => { const v = load(); setS(v); apply(v); return () => document.documentElement.classList.remove('focus-read'); }, []);
  useEffect(() => {
    if (!open) return;
    const close = e => { if (!box.current?.contains(e.target)) setOpen(false); };
    const key = e => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('pointerdown', close); addEventListener('keydown', key);
    return () => { removeEventListener('pointerdown', close); removeEventListener('keydown', key); };
  }, [open]);
  const set = patch => { const v = { ...s, ...patch }; setS(v); apply(v); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };
  if (!s) return <button type="button" className="rs-btn" aria-label="Reading settings" disabled>Aa</button>;
  return (
    <span className="rs" ref={box}>
      <button type="button" className="rs-btn" aria-expanded={open} aria-label="Reading settings" onClick={() => setOpen(!open)}>Aa</button>
      {open && <div className="rs-pop" role="dialog" aria-label="Reading settings">
        <div><span className="lbl">Text size</span><div className="rs-seg">{SIZES.map(([k, n]) => <button key={k} type="button" aria-pressed={s.size === k} onClick={() => set({ size: k })} style={{ fontSize: k === 's' ? 12 : k === 'm' ? 15 : 18 }}>{n}</button>)}</div></div>
        <div><span className="lbl">Line spacing</span><div className="rs-seg">{SPACES.map(([k, n]) => <button key={k} type="button" aria-pressed={s.space === k} onClick={() => set({ space: k })}>{n}</button>)}</div></div>
        <label className="rs-focus"><input type="checkbox" checked={s.focus} onChange={e => set({ focus: e.target.checked })} /><span><b>Focus mode</b><small>Dim everything but the part you are reading</small></span></label>
        <label className="rs-focus"><input type="checkbox" checked={!!s.sound} onChange={e => { set({ sound: e.target.checked }); if (e.target.checked) play('page', { force: true }); }} /><span><b>Paper sounds</b><small>A page turn when you finish a part, a pencil when you highlight, a stamp when you finish</small></span></label>
      </div>}
    </span>
  );
}
