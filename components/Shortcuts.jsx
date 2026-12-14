'use client';
// Keyboard shortcuts: ? lists them; g then a letter goes somewhere.
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSync } from '@/lib/progress';

const GO = { l: ['/library', 'Library'], p: ['/library/progress', 'Your progress'], t: ['/paths', 'Learning paths'], n: ['/notes', 'My notes'], r: ['/library/requests', 'Requests'] };

export default function Shortcuts() {
  const router = useRouter(), S = useSync(), [open, setOpen] = useState(false), g = useRef(0), close = useRef(null);
  useEffect(() => {
    const on = e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (e.key === '?') { setOpen(o => !o); e.preventDefault(); return; }
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'g') { g.current = Date.now(); return; }
      if (Date.now() - g.current < 1200 && GO[e.key]) { if (e.key === 'r' && !S.user?.admin) return; g.current = 0; setOpen(false); router.push(GO[e.key][0]); e.preventDefault(); }
    };
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  }, [router, S.user?.admin]);
  useEffect(() => { if (open) close.current?.focus(); }, [open]);
  if (!open) return null;
  const rows = [['/', 'Search every course'], ['⌘ K', 'Search (also Ctrl K)'], ['j / k', 'Next or previous part, while reading'], ['n', 'Note on selected text, while reading'], ['?', 'Show or hide this list'], ['Esc', 'Close any panel'],
    ...Object.entries(GO).filter(([k]) => k !== 'r' || S.user?.admin).map(([k, [, n]]) => [`g then ${k}`, `Go to ${n}`])];
  return (
    <div className="kbd-sheet" role="dialog" aria-modal="true" aria-labelledby="kbd-h" onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="box"><div className="hd"><h2 id="kbd-h">Keyboard shortcuts</h2><button ref={close} type="button" className="x" onClick={() => setOpen(false)}>Close</button></div>
        <dl>{rows.map(([k, d]) => <div key={k}><dt><kbd>{k}</kbd></dt><dd>{d}</dd></div>)}</dl></div>
    </div>
  );
}
