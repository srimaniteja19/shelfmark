'use client';
// Your reading year: one square per day, coloured by how much you read, with your streak.
import { useEffect, useMemo, useState } from 'react';
import { localDay } from '@/lib/activity';
import Skeleton from './Skeleton';

const LEVELS = [['var(--hm0)', 'No reading'], ['var(--yellow)', 'Opened a module'], ['var(--lime)', '1 part'], ['var(--cyan)', '2 to 3 parts'], ['var(--violet)', '4 to 6 parts'], ['var(--pink)', '7 or more parts']];
const level = d => !d ? 0 : d.parts >= 7 ? 5 : d.parts >= 4 ? 4 : d.parts >= 2 ? 3 : d.parts >= 1 ? 2 : d.opens ? 1 : 0;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

function cheer(n) {
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  const cols = ['var(--lime)', 'var(--pink)', 'var(--cyan)', 'var(--yellow)', 'var(--violet)'];
  for (let i = 0; i < 48; i++) { const p = document.createElement('i'); p.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % 5]};--dx:${(Math.random() - .5) * 220}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * .35}s;width:${6 + Math.random() * 8}px;height:${6 + Math.random() * 10}px`; box.appendChild(p); }
  const tag = document.createElement('b'); tag.textContent = `${n}-day streak`; box.appendChild(tag);
  document.body.appendChild(box); setTimeout(() => box.remove(), 3200);
}

export default function Heatmap() {
  const [days, setDays] = useState(null);
  useEffect(() => { fetch('/api/activity').then(r => r.ok ? r.json() : { days: [] }).then(j => setDays(j.days || [])).catch(() => setDays([])); }, []);

  const data = useMemo(() => {
    const map = new Map((days || []).map(d => [d.day, d]));
    const today = new Date(); today.setHours(12, 0, 0, 0);
    const start = addDays(today, -(52 * 7 + today.getDay()));   // a Sunday, 53 columns back
    const cols = [];
    for (let w = 0; w < 53; w++) {
      const col = [];
      for (let k = 0; k < 7; k++) { const d = addDays(start, w * 7 + k); if (d > today) break; const key = localDay(d); col.push({ key, d, v: map.get(key) }); }
      cols.push(col);
    }
    // streaks: consecutive days with any activity
    let cur = 0, d = new Date(today);
    if (!map.has(localDay(d))) d = addDays(d, -1);           // today not read yet still keeps yesterday's streak
    while (map.has(localDay(d))) { cur++; d = addDays(d, -1); }
    let best = 0, run = 0, prev = null;
    for (const x of [...map.keys()].sort()) {
      const t = new Date(x + 'T12:00:00');
      run = prev && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = t;
    }
    const yearAgo = addDays(today, -365), inYear = (days || []).filter(x => new Date(x.day + 'T12:00:00') > yearAgo);
    return { cols, cur, best, active: inYear.length, parts: inYear.reduce((a, x) => a + x.parts, 0), readToday: map.has(localDay(today)) };
  }, [days]);

  useEffect(() => {
    if (!days || data.cur < 7 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tier = data.cur >= 100 ? 100 : data.cur >= 30 ? 30 : data.cur >= 14 ? 14 : 7, key = `${tier}:${localDay(new Date(Date.now() - (data.cur - 1) * 864e5))}`;
    try { if (localStorage.getItem('shelfmark-cheer') === key) return; localStorage.setItem('shelfmark-cheer', key); } catch {}
    cheer(tier);
  }, [days, data.cur]);
  const S = 13, G = 3, W = 53 * (S + G) + 28, H = 7 * (S + G) + 22;
  if (!days) return <section className="heat" aria-busy="true"><div className="heat-top"><h2><i></i>Your reading year</h2></div><Skeleton rows={1} kind="block" label="Loading your reading year" /></section>;
  const months = [];
  data.cols.forEach((col, w) => { const f = col[0]; if (f && f.d.getDate() <= 7) months.push([w, MON[f.d.getMonth()]]); });

  return (
    <section className="heat" aria-labelledby="heat-h">
      <div className="heat-top">
        <h2 id="heat-h"><i></i>Your reading year</h2>
        <dl className="heat-stats">
          <div className={data.cur ? 'hot' : ''}><dt>Current streak</dt><dd>{days ? data.cur : '·'}<small>{data.cur === 1 ? ' day' : ' days'}</small></dd></div>
          <div><dt>Longest streak</dt><dd>{days ? data.best : '·'}<small>{data.best === 1 ? ' day' : ' days'}</small></dd></div>
          <div><dt>Days read this year</dt><dd>{days ? data.active : '·'}</dd></div>
          <div><dt>Parts finished</dt><dd>{days ? data.parts : '·'}</dd></div>
        </dl>
      </div>
      <div className="heat-scroll">
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Reading activity for the last year: ${data.active} days with reading, current streak ${data.cur} days.`}>
          {months.map(([w, m]) => <text key={w + m} x={28 + w * (S + G)} y={10} className="hm-t">{m}</text>)}
          {['Mon', 'Wed', 'Fri'].map((t, i) => <text key={t} x={0} y={22 + (1 + i * 2) * (S + G) + S - 3} className="hm-t">{t}</text>)}
          {data.cols.map((col, w) => col.map((c, k) => {
            const l = level(c.v);
            return <rect key={c.key} style={{ '--w': w }} x={28 + w * (S + G)} y={16 + k * (S + G)} width={S} height={S} fill={LEVELS[l][0]} stroke="var(--ink)" strokeWidth={l ? 1.5 : .6} strokeOpacity={l ? 1 : .35}>
              <title>{c.d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}: {c.v ? `${c.v.parts} ${c.v.parts === 1 ? 'part' : 'parts'} read, ${c.v.opens} ${c.v.opens === 1 ? 'module' : 'modules'} opened` : 'no reading'}</title>
            </rect>;
          }))}
        </svg>
      </div>
      <div className="heat-foot">
        <span>{!days ? 'Loading…' : data.readToday ? 'You read today. Nice.' : data.cur ? `Read a part today to make it ${data.cur + 1} days.` : 'Read one part today to start a streak.'}</span>
        <span className="heat-key" aria-hidden="true">Less {LEVELS.map(([c], i) => <i key={i} style={{ background: c }} />)} More</span>
      </div>
    </section>
  );
}
