'use client';
// Hands a search hit from the search box to the reader page it opens.
let pending = null;
export const setPending = p => { pending = p; };
export const takePending = id => { if (pending && pending.b === id) { const p = pending; pending = null; return p; } return null; };

export const UNIT = '.open > div > p, .open > div > ol > li, .open > div > ul > li, .opener h2, .opener p, .col h3, .col > p, .col > ul > li, .col > ol > li, .col tr, .col .keyidea, .ex > p, details.sol p, .plate .ph b, .plate figcaption';
export function landOn(p) {
  const ch = document.getElementById('ch-' + p.ch); if (!ch) return;
  const el = ch.querySelectorAll(UNIT)[p.n] || ch;
  const d = el.closest('details'); if (d) d.open = true;
  el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
}
