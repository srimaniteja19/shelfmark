'use client';
// Highlights and margin notes in the reader. A highlight is anchored to one passage (a "unit",
// the same passages search uses) by its chapter, its index and character offsets in its text,
// so it survives re-renders and works the same on every device.
import { UNIT } from './nav';

const api = (method, url, body) => fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
  .then(r => r.ok ? r.json() : r.json().catch(() => ({})).then(j => { throw new Error(j.error || 'Could not save.'); }));
export const listHighlights = id => api('GET', '/api/highlights' + (id ? '?module=' + encodeURIComponent(id) : '')).then(j => j.highlights || []);
export const createHighlight = h => api('POST', '/api/highlights', h).then(j => j.highlight);
export const updateHighlight = (id, patch) => api('PATCH', '/api/highlights', { id, ...patch }).then(j => j.highlight);
export const deleteHighlight = id => api('DELETE', '/api/highlights?id=' + id);

const unitsOf = ch => [...ch.querySelectorAll(UNIT)];
function textOffset(unit, node, off) {
  const r = document.createRange(); r.selectNodeContents(unit); r.setEnd(node, off);
  return r.toString().length;
}

// turns the current selection into an anchor, or null if it is not inside one passage of the text
export function anchorFromSelection(lec) {
  const sel = getSelection();
  if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
  const range = sel.getRangeAt(0);
  if (!lec.contains(range.commonAncestorContainer)) return null;
  const el = n => (n.nodeType === 1 ? n : n.parentElement);
  const startEl = el(range.startContainer), endEl = el(range.endContainer);
  const unit = startEl.closest(UNIT.split(',').map(s => s.trim()).join(','));
  if (!unit || !lec.contains(unit) || unit.closest('[data-plate]')) return null;
  const ch = unit.closest('[data-ch]'); if (!ch) return null;
  const n = unitsOf(ch).indexOf(unit); if (n < 0) return null;
  const start = textOffset(unit, range.startContainer, range.startOffset);
  const end = unit.contains(endEl) ? textOffset(unit, range.endContainer, range.endOffset) : unit.textContent.length;
  const quote = unit.textContent.slice(start, end).trim();
  if (end - start < 2 || !quote) return null;
  return { ch: ch.id.slice(3), unit: n, start, end, quote, rect: range.getBoundingClientRect() };
}

// where a saved highlight is now. If the lecture was edited since, its passage may have moved, so
// look for the quoted words in the rest of the chapter rather than marking the wrong text
function locate(units, h) {
  const u = units[h.unit], q = (h.quote || '').trim();
  if (u && (!q || u.textContent.slice(h.start, h.end).trim() === q)) return { unit: u, start: h.start, end: h.end };
  for (const unit of units) {
    const i = unit.textContent.indexOf(q);
    if (i >= 0) return { unit, start: i, end: i + q.length };
  }
  return null;
}

// wraps the highlighted characters in <mark class="hl">
export function paint(lec, h) {
  const ch = lec.querySelector('#ch-' + CSS.escape(h.ch)); if (!ch) return false;
  const at = locate(unitsOf(ch), h); if (!at) return false;
  const { unit, start, end } = at;
  const walk = document.createTreeWalker(unit, NodeFilter.SHOW_TEXT);
  const pieces = []; let pos = 0, t;
  while ((t = walk.nextNode())) {
    const len = t.nodeValue.length, a = Math.max(start, pos), b = Math.min(end, pos + len);
    if (a < b) pieces.push([t, a - pos, b - pos]);
    pos += len; if (pos >= end) break;
  }
  for (const [node, a, b] of pieces) {
    let n = node;
    if (a > 0) n = n.splitText(a);
    if (b - a < n.nodeValue.length) n.splitText(b - a);
    if (!n.nodeValue.trim()) continue;
    const m = document.createElement('mark');
    m.className = 'hl'; m.dataset.hl = h.id; m.dataset.c = h.color; if (h.note) m.dataset.note = '1';
    n.parentNode.insertBefore(m, n); m.appendChild(n);
  }
  return pieces.length > 0;
}
export function unpaint(lec, id) {
  lec.querySelectorAll(`mark.hl[data-hl="${id}"]`).forEach(m => { const p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); p.removeChild(m); p.normalize(); });
}
export function restyle(lec, h) {
  lec.querySelectorAll(`mark.hl[data-hl="${h.id}"]`).forEach(m => { m.dataset.c = h.color; if (h.note) m.dataset.note = '1'; else delete m.dataset.note; });
}
