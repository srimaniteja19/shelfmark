'use client';
// Brings a module page to life: tracks what you have read, keeps the running head current,
// wires the copy buttons and the "finished" button, and starts the interactive plates.
import { useEffect } from 'react';
import { rec, save, getStore } from '@/lib/progress';
import { takePending, landOn } from '@/lib/nav';
import { startPlates } from '@/lib/plates';
import { logActivity } from '@/lib/activity';

const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

export default function Reader({ id, js, kit, minutes = 60 }) {
  useEffect(() => {
    const view = document.querySelector('.view[data-book]'), lec = document.getElementById('lec');
    if (!view || !lec) return;
    let alive = true, plates = null;
    const r = rec(id);
    const chs = [...lec.querySelectorAll('[data-ch]')];
    r.seen = Date.now(); r.total = chs.length; save();
    logActivity('open');

    // every plate gets a link to open it on its own page
    const pockets = [...lec.querySelectorAll('figure.plate')].map(fig => {
      const name = fig.querySelector('[data-plate]')?.dataset.plate, ph = fig.querySelector('.ph');
      if (!name || name === 'cover' || !ph) return null;
      const a = document.createElement('a'); a.className = 'pocket'; a.href = `/plate/${id}/${name}`; a.title = 'Open this plate on its own';
      a.innerHTML = '<svg aria-hidden="true"><use href="#i-pocket"/></svg><span>Open alone</span>'; ph.appendChild(a); return a;
    }).filter(Boolean);

    const sel = document.getElementById('rh-jump'), now = document.getElementById('rh-now'), rib = document.getElementById('rh-rib');
    const jump = to => document.getElementById('ch-' + to)?.scrollIntoView({ behavior: smooth(), block: 'start' });
    const onSel = () => jump(sel.value);
    sel?.addEventListener('change', onSel);

    const left = document.getElementById('rh-left');
    const paint = () => {
      const s = getStore().books[id] || r;
      if (left) { const done = chs.filter(ch => s.read?.[ch.id.slice(3)]).length, m = Math.round(minutes * (1 - done / Math.max(1, chs.length))); left.textContent = s.finished ? 'Finished' : m > 0 ? `${m} min left` : 'Almost done'; }
      for (const ch of chs) { const cid = ch.id.slice(3); lec.querySelector(`li[data-for="${cid}"]`)?.classList.toggle('read', !!s.read?.[cid]); }
      const fin = lec.querySelector('[data-finish]');
      view.toggleAttribute('data-finished', !!s.finished);
      if (fin) fin.innerHTML = s.finished ? '<svg aria-hidden="true"><use href="#i-check"/></svg> Finished, mark as unread' : 'Mark this module as finished';
    };
    paint();

    const onClick = async e => {
      const to = e.target.closest('[data-to]');
      if (to) { e.preventDefault(); jump(to.dataset.to); history.replaceState(null, '', '#ch-' + to.dataset.to); return; }
      if (e.target.closest('[data-finish]')) { r.finished = !r.finished; r.fat = Date.now(); save(); paint(); if (r.finished) { view.classList.add('just-finished'); setTimeout(() => view.classList.remove('just-finished'), 1800); } return; }
      const copy = e.target.closest('[data-copy]');
      if (copy) {
        const pre = copy.closest('.code')?.querySelector('pre');
        try { await navigator.clipboard.writeText(pre.textContent); copy.textContent = 'Copied'; }
        catch { const rg = document.createRange(); rg.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(rg); copy.textContent = 'Selected, press copy'; }
        setTimeout(() => { copy.textContent = 'Copy'; }, 1800);
      }
    };
    lec.addEventListener('click', onClick);

    // j / k: next or previous part
    const onKey = e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (e.key !== 'j' && e.key !== 'k') return;
      const i = chs.findIndex(c => c.classList.contains('cur')), n = chs[Math.max(0, Math.min(chs.length - 1, (i < 0 ? 0 : i) + (e.key === 'j' ? 1 : -1)))];
      n?.scrollIntoView({ behavior: smooth(), block: 'start' }); e.preventDefault();
    };
    addEventListener('keydown', onKey);

    const curIO = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) {
        const ch = e.target, cid = ch.id.slice(3);
        if (now) now.textContent = ch.dataset.title; if (sel) sel.value = cid;
        chs.forEach(x => x.classList.toggle('cur', x === ch)); dispatchEvent(new CustomEvent('sm:chapter', { detail: cid }));
        if (r.last !== cid) { r.last = cid; r.lastTitle = ch.dataset.short || ch.dataset.title; r.lat = Date.now(); save(); }
      }
    }, { rootMargin: '-35% 0px -60% 0px' });
    chs.forEach(ch => curIO.observe(ch));
    const ends = chs.map(ch => { const s = document.createElement('div'); s.dataset.end = ch.id.slice(3); s.style.height = '1px'; ch.appendChild(s); return s; });
    const endIO = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) { const cid = e.target.dataset.end; if (!r.read[cid]) { r.read[cid] = true; save(); paint(); logActivity('part'); const li = lec.querySelector(`li[data-for="${cid}"]`); li?.classList.add('just'); setTimeout(() => li?.classList.remove('just'), 900); } }
    });
    ends.forEach(s => endIO.observe(s));

    const onScroll = () => {
      const box = lec.getBoundingClientRect(), h = box.height - innerHeight;
      rib?.style.setProperty('--p', Math.max(0, Math.min(1, -box.top / (h > 0 ? h : 1))).toFixed(4));
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();

    (async () => {
      try { if (js && alive) plates = await startPlates(view, js, kit); if (!alive) plates?.stop?.(); } catch (e) { console.warn('plates failed', e); }
      const p = takePending(id);
      if (p && alive) setTimeout(() => landOn(p), 60);
    })();

    return () => {
      alive = false; curIO.disconnect(); endIO.disconnect(); ends.forEach(s => s.remove());
      removeEventListener('scroll', onScroll); removeEventListener('keydown', onKey); lec.removeEventListener('click', onClick); chs.forEach(x => x.classList.remove('cur')); sel?.removeEventListener('change', onSel);
      plates?.stop?.(); pockets.forEach(a => a.remove());
    };
  }, [id, js, kit]);
  return null;
}
