'use client';
// Hands a search hit from the search box to the reader page it opens.
let pending = null;
export const setPending = p => { pending = p; };
export const takePending = id => { if (pending && pending.b === id) { const p = pending; pending = null; return p; } return null; };

export const UNIT = '.open > div > p, .open > div > ol > li, .open > div > ul > li, .opener h2, .opener p, .col h3, .col > p, .col > ul > li, .col > ol > li, .col tr, .col .keyidea, .ex > p, details.sol p, .plate .ph b, .plate figcaption, .fig figcaption, .fg-seq li, .fg-tl li';
export function landOn(p) {
  const ch = document.getElementById('ch-' + p.ch); if (!ch) return;
  const el = ch.querySelectorAll(UNIT)[p.n] || ch;
  const d = el.closest('details'); if (d) d.open = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  if (p.stop) return afterScroll(() => dropRibbon(el));
  el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
}

// set where a "Continue" link should land, so the module page can drop the ribbon there
export const continueAt = (id, r) => { if (r?.last) setPending({ b: id, ch: r.last, n: r.lastN || 0, stop: true }); };

function afterScroll(fn) {
  let done = false, t; const go = () => { if (done) return; done = true; removeEventListener('scrollend', go); clearTimeout(t); fn(); };
  addEventListener('scrollend', go, { once: true }); t = setTimeout(go, 1100);
}

// "You stopped here": a bookmark ribbon unrolls from under the running head down to the paragraph,
// waits a moment, then tucks itself back up.
export function dropRibbon(el) {
  document.querySelectorAll('.stop-rib').forEach(x => x.remove());
  const r = el.getBoundingClientRect(), head = document.querySelector('.runhead')?.getBoundingClientRect().bottom || 0;
  const top = Math.max(0, head) + scrollY, end = r.top + scrollY + Math.min(r.height, 56) / 2 + 14;
  const rib = document.createElement('div');
  rib.className = 'stop-rib'; rib.setAttribute('role', 'status');
  rib.style.cssText = `top:${top}px;left:${Math.max(6, r.left + scrollX - 30)}px;height:${Math.max(40, end - top)}px`;
  rib.innerHTML = '<i></i><span>You stopped here</span>';
  document.body.appendChild(rib);
  el.classList.add('stopped-here');
  import('./sound').then(m => m.play('page')).catch(() => {});
  const away = () => { rib.classList.add('tuck'); el.classList.remove('stopped-here'); setTimeout(() => rib.remove(), 700); removeEventListener('pointerdown', away); };
  setTimeout(away, 3600); addEventListener('pointerdown', away, { once: true });
}
