'use client';
import { useEffect, useState } from 'react';
import { schedulePush } from '@/lib/progress';

const SKINS = [['paper', 'Paper', '--a:#C6F432;--b:#FF3E9A;--c:#F2EFE6'], ['lilac', 'Lilac', '--a:#6B4BFF;--b:#FFE14D;--c:#ECE6FF'], ['night', 'Night', '--a:#3FD0FF;--b:#FF3E9A;--c:#121212']];
const css = s => Object.fromEntries(s.split(';').map(p => p.split(':')));

export default function Skins() {
  const [cur, setCur] = useState(null);
  useEffect(() => {
    const read = () => setCur(document.documentElement.dataset.skin);
    read();
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const auto = () => { let k = null; try { k = localStorage.getItem('shelfmark-skin'); } catch {} if (!k) { document.documentElement.dataset.skin = mq.matches ? 'night' : 'paper'; read(); } };
    mq.addEventListener?.('change', auto);
    addEventListener('sm:skin', read);
    return () => { mq.removeEventListener?.('change', auto); removeEventListener('sm:skin', read); };
  }, []);
  const pick = k => {
    document.documentElement.dataset.skin = k; setCur(k);
    try { localStorage.setItem('shelfmark-skin', k); localStorage.setItem('shelfmark-skin-at', Date.now()); } catch {}
    schedulePush();
  };
  return (
    <div className="skins" role="group" aria-label="Colour theme">
      {SKINS.map(([k, n, s]) => <button key={k} type="button" aria-label={`${n} theme`} title={n} aria-pressed={cur === k} style={css(s)} onClick={() => pick(k)} />)}
    </div>
  );
}
