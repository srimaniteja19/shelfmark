/* Shared helpers for course plates. Loaded before each course module's plates file. */
window.SMK = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const gauss = r => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) / Math.sqrt(.5); };
  const money = v => v >= 100 ? '$' + fmt(v) : v >= 1 ? '$' + v.toFixed(2) : v >= .01 ? '$' + v.toFixed(3) : '$' + v.toFixed(5);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function seg(items, cur, on) {
    const w = document.createElement('div'); w.className = 'seg';
    w.innerHTML = items.map((it, i) => `<button type="button" data-i="${i}" aria-pressed="${it === cur}">${esc(it)}</button>`).join('');
    w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; w.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); on(items[+b.dataset.i], +b.dataset.i); });
    return w;
  }
  const bars = (rows, max = 1, dig = 2) => `<div class="bars">${rows.map(([l, v, hi]) => `<div class="r${hi ? ' hi' : ''}"><span>${esc(l)}</span><span class="tr"><i style="width:${clamp(v / (max || 1), 0, 1) * 100}%"></i></span><span class="v">${typeof v === 'number' ? v.toFixed(dig) : v}</span></div>`).join('')}</div>`;
  const readout = items => `<div class="readout">${items.map(([l, v, t]) => `<div><small>${esc(l)}</small><b${t ? ' class="t"' : ''}>${v}</b></div>`).join('')}</div>`;
  const slider = (id, label, min, max, step, val) => `<label for="${id}">${esc(label)}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><b id="${id}-v" style="font-family:var(--label);min-width:3ch"></b>`;
  function col(el, v) {
    const p = document.createElement('i'); p.style.color = `var(${v})`; p.style.display = 'none'; el.appendChild(p);
    const c = getComputedStyle(p).color; p.remove();
    const m = c.match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]];
  }
  function canvas(el, w, h, label) {
    const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1);
    c.width = w * d; c.height = h * d; c.style.cssText = `width:100%;max-width:${w}px;aspect-ratio:${w}/${h};display:block;border:2px solid var(--ink);background:var(--paper)`;
    c.setAttribute('role', 'img'); if (label) c.setAttribute('aria-label', label);
    el.appendChild(c); const x = c.getContext('2d'); x.scale(d, d); return { c, x, w, h };
  }
  function timers() {
    const ids = [];
    return {
      later(f, ms) { const t = setTimeout(f, reduce.matches ? 0 : ms); ids.push(['t', t]); return t; },
      every(f, ms) { const t = setInterval(f, ms); ids.push(['i', t]); return t; },
      clear(t) { clearTimeout(t); clearInterval(t); },
      stop() { ids.forEach(([k, t]) => k === 't' ? clearTimeout(t) : clearInterval(t)); ids.length = 0; }
    };
  }
  /* review quiz: Q = [[question, [options], correctIndex, explanation]] */
  function quiz(el, Q) {
    const ans = new Array(Q.length).fill(-1);
    el.innerHTML = `<div class="qz" style="display:grid;gap:16px"></div><div class="qz-o"></div><div class="ctrls" style="margin-top:12px"><button type="button" class="pbtn" data-reset>Start again</button></div>`;
    const box = el.querySelector('.qz');
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-q]'); if (b) { const q = +b.dataset.q, o = +b.dataset.o; if (ans[q] < 0) { ans[q] = o; draw(); } return; }
      if (e.target.closest('[data-reset]')) { ans.fill(-1); draw(); }
    });
    function draw() {
      box.innerHTML = Q.map(([t, opts, c, why], qi) => `<div style="border:2px solid var(--ink);padding:12px 14px"><p style="margin:0 0 10px;font:700 15.5px/1.45 var(--disp)">${qi + 1}. ${esc(t)}</p><div style="display:grid;gap:6px">${opts.map((o, oi) => { const a = ans[qi], done = a >= 0, right = oi === c, picked = oi === a;
        const st = !done ? '' : right ? 'background:var(--t);color:var(--t-on);font-weight:700' : picked ? 'background:var(--ink);color:var(--paper)' : 'opacity:.55';
        return `<button type="button" data-q="${qi}" data-o="${oi}" ${done ? 'disabled' : ''} style="text-align:left;border:2px solid var(--ink);background:var(--paper);color:var(--ink);padding:8px 11px;font:400 14.5px/1.4 var(--read);cursor:${done ? 'default' : 'pointer'};${st}">${esc(o)}${done && right ? ' ✓' : done && picked ? ' ✗' : ''}</button>`; }).join('')}</div>${ans[qi] >= 0 ? `<p style="margin:10px 0 0;font:400 14px/1.5 var(--read)"><strong>${ans[qi] === c ? 'Right.' : 'Not quite.'}</strong> ${esc(why)}</p>` : ''}</div>`).join('');
      const done = ans.filter(a => a >= 0).length, score = ans.filter((a, i) => a === Q[i][2]).length;
      el.querySelector('.qz-o').innerHTML = readout([['Answered', done + ' of ' + Q.length], ['Score', score + ' of ' + Q.length, done === Q.length && score >= Q.length - 1]]);
    }
    draw();
  }
  function plates(PL) {
    let T = timers();
    return {
      init(root) {
        T.stop(); T = timers();
        root.querySelectorAll('[data-plate]').forEach(el => { const f = PL[el.dataset.plate]; if (!f) return; try { f(el, root, T); } catch (e) { console.error('plate', el.dataset.plate, e); el.innerHTML = '<p class="hint">This plate could not start in this browser.</p>'; } });
      },
      stop() { T.stop(); }
    };
  }
  return { reduce, esc, fmt, rng, gauss, money, clamp, seg, bars, readout, slider, col, canvas, timers, plates, quiz };
})();
