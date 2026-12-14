'use client';
// A rail of dots, one per part, on wide screens: filled when read, larger for the part you are in. Click to jump.
import { useEffect, useState } from 'react';
import { useStore } from '@/lib/progress';

export default function ProgressRail({ id, chapters }) {
  const s = useStore(), [cur, setCur] = useState(chapters[0]?.id);
  useEffect(() => { const on = e => setCur(e.detail); addEventListener('sm:chapter', on); return () => removeEventListener('sm:chapter', on); }, []);
  const read = s.books[id]?.read || {};
  const jump = c => document.getElementById('ch-' + c)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  return (
    <nav className="rail" aria-label="Parts of this module">
      <ol>{chapters.map(c => <li key={c.id}><button type="button" className={(read[c.id] ? 'read ' : '') + (cur === c.id ? 'cur' : '')} onClick={() => jump(c.id)} aria-current={cur === c.id ? 'step' : undefined}>
        <i aria-hidden="true" /><span>{c.short}</span></button></li>)}</ol>
    </nav>
  );
}
