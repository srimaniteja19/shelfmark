window.SM_PLATES = (() => {
  const { esc, fmt, rng, clamp, seg, readout, slider } = SMK;
  const tk = s => Math.ceil(s.length / 4);
  const box = (t, extra = '') => `<div style="border:2px solid var(--ink);padding:9px 12px;${extra}">${t}</div>`;

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    const N = ['Think', 'Act', 'Observe'];
    el.innerHTML = `<svg viewBox="0 0 300 230" style="width:100%;max-width:360px;display:block;margin:0 auto" role="img" aria-label="Think, act, observe loop"><circle cx="150" cy="118" r="78" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="7 6"/>${N.map((n, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 3, x = 150 + 78 * Math.cos(a), y = 118 + 78 * Math.sin(a); return `<g id="ac-${i}"><rect x="${x - 46}" y="${y - 18}" width="92" height="36" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="15" font-weight="700" font-family="var(--label)" fill="var(--ink)">${n.toUpperCase()}</text></g>`; }).join('')}<text x="150" y="124" text-anchor="middle" font-size="26" font-weight="700" font-family="var(--disp)" fill="var(--ink)" id="ac-n">1</text><text x="150" y="142" text-anchor="middle" font-size="9" font-family="var(--label)" fill="var(--ink)">STEP</text></svg>`;
    let k = 0;
    const draw = () => { const i = k % 3; N.forEach((_, j) => { const g = el.querySelector('#ac-' + j); g.querySelector('rect').setAttribute('fill', j === i ? 'var(--t)' : 'var(--paper)'); g.querySelector('text').setAttribute('fill', j === i ? 'var(--t-on)' : 'var(--ink)'); }); el.querySelector('#ac-n').textContent = Math.floor(k / 3) + 1; k = (k + 1) % 27; };
    draw(); T.every(draw, 900);
  }

  /* ---------- Plate 1: coding agent loop ---------- */
  const BUGGY = `function totalPrice(items, discount) {
  let total = 0;
  for (const it of items) total += it.price * it.qty;
  return total - discount;
}`;
  const FIXED = `function totalPrice(items, discount) {
  let total = 0;
  for (const it of items) total += it.price * it.qty;
  return total * (1 - discount / 100);
}`;
  const IMPL = { buggy: (items, d) => { let t = 0; for (const it of items) t += it.price * it.qty; return t - d; }, fixed: (items, d) => { let t = 0; for (const it of items) t += it.price * it.qty; return t * (1 - d / 100); } };
  const TESTS = [['no discount', [[{ price: 10, qty: 2 }], 0], 20], ['25% off an 80.00 cart', [[{ price: 40, qty: 2 }], 25], 60], ['empty cart stays at zero', [[], 25], 0]];
  const TESTSRC = `// discount is a percentage, 0 to 100
test('no discount', () => expect(totalPrice([{price:10, qty:2}], 0)).toBe(20));
test('25% off an 80.00 cart', () => expect(totalPrice([{price:40, qty:2}], 25)).toBe(60));
test('empty cart stays at zero', () => expect(totalPrice([], 25)).toBe(0));`;
  function runTests(v) { const f = IMPL[v]; const R = TESTS.map(([n, a, want]) => { const got = f(...a); return [n, got === want, got, want]; }); return R.map(([n, ok, got, want]) => ok ? `✓ ${n}` : `✗ ${n}\n    expected ${want}, received ${got}`).join('\n') + `\n\n${R.filter(r => r[1]).length} passed, ${R.filter(r => !r[1]).length} failed`; }
  const STEPS = [
    ['user', 'The checkout tests are failing. Please fix them.'],
    ['think', 'Run the tests first to see what fails.', 'bash', 'npm test', s => runTests(s.v)],
    ['think', 'Two failures, both involving a discount. Find where totalPrice lives.', 'grep', 'totalPrice', () => 'src/price.js:1: function totalPrice(items, discount) {\ntest/price.test.js:2: test(\'no discount\', () => expect(totalPrice(...\ntest/price.test.js:3: test(\'25% off an 80.00 cart\', ...\ntest/price.test.js:4: test(\'empty cart stays at zero\', ...'],
    ['think', 'Read the implementation.', 'read', 'src/price.js', s => s.v === 'buggy' ? BUGGY : FIXED],
    ['think', 'It subtracts the discount as an amount. Check what the tests expect it to mean.', 'read', 'test/price.test.js', () => TESTSRC],
    ['think', 'Discount is a percentage. Change the return line.', 'edit', 'src/price.js: "return total - discount;" → "return total * (1 - discount / 100);"', s => { s.v = 'fixed'; return 'Edited src/price.js (1 line changed)'; }],
    ['think', 'Run the tests again to confirm.', 'bash', 'npm test', s => runTests(s.v)],
    ['done', 'Fixed: totalPrice treated the discount as an amount, but the tests (and the comment) define it as a percentage. All three tests pass.']];
  function loop(el) {
    let n = 1;
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="lp-n">Next step</button><button type="button" class="pbtn" id="lp-r">Restart</button></div><div class="split" style="grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr)"><div id="lp-t" style="display:grid;gap:8px;max-height:560px;overflow:auto"></div><div><div class="lbl" style="margin-bottom:6px">src/price.js now</div><pre id="lp-f" style="margin:0;white-space:pre-wrap;background:#111;color:#F2EFE6;padding:12px 14px;font:12px/1.55 var(--mono);font-variant-ligatures:none;border:2px solid var(--ink)"></pre></div></div><div id="lp-o"></div>`;
    el.querySelector('#lp-n').addEventListener('click', () => { if (n < STEPS.length) { n++; draw(); } });
    el.querySelector('#lp-r').addEventListener('click', () => { n = 1; draw(); });
    function draw() {
      const s = { v: 'buggy' }; let html = '', ctx = 14000, calls = 0, last = '';
      STEPS.slice(0, n).forEach(([kind, text, tool, arg, fn], i) => {
        if (kind === 'user') { html += box(`<div class="lbl">Task</div><div style="font:500 15px/1.45 var(--disp);margin-top:4px">${esc(text)}</div>`, 'background:var(--t-tint)'); ctx += tk(text); return; }
        calls++;
        if (kind === 'done') { html += box(`<div class="lbl">Final answer</div><div style="font:400 14.5px/1.5 var(--read);margin-top:4px">${esc(text)}</div>`, 'background:var(--t);color:var(--t-on)'); ctx += tk(text); return; }
        const out = fn(s); last = out; ctx += tk(text) + tk(arg) + tk(out) + 40;
        html += box(`<div class="lbl">Step ${i} · ${tool}</div><div style="font:400 14px/1.45 var(--read);margin:4px 0 6px">${esc(text)}</div><div style="font:700 12px/1.4 var(--mono)">${tool}(${esc(arg)})</div><pre style="margin:6px 0 0;white-space:pre-wrap;font:12px/1.5 var(--mono);font-variant-ligatures:none;background:var(--wash,rgba(0,0,0,.05));padding:8px 10px;border:1.5px solid var(--ink)">${esc(out)}</pre>`);
      });
      const t = el.querySelector('#lp-t'); t.innerHTML = html; t.scrollTop = t.scrollHeight;
      el.querySelector('#lp-f').textContent = s.v === 'buggy' ? BUGGY : FIXED;
      const pass = TESTS.filter(([, a, w]) => IMPL[s.v](...a) === w).length;
      el.querySelector('#lp-o').innerHTML = readout([['Model calls', calls], ['Context now (incl. system prompt and tools)', '≈' + fmt(ctx) + ' tokens'], ['Tests passing', pass + ' of 3', pass === 3]]);
      el.querySelector('#lp-n').disabled = n >= STEPS.length;
    }
    draw();
  }

  /* ---------- Plate 2: computer use ---------- */
  const SHOT = Math.ceil(1280 / 28) * Math.ceil(800 / 28);
  const ACTS = [['screenshot', null, 'Look at the screen'], ['click', 'f-name', 'Click the Description field'], ['type', 'f-name', 'Type “Team lunch”', 'Team lunch'], ['click', 'f-amt', 'Click the Amount field'], ['type', 'f-amt', 'Type “84.50”', '84.50'], ['click', 'f-cat', 'Open the Category list'], ['click', 'f-cat', 'Choose “Meals”', 'Meals'], ['click', 'f-go', 'Click Submit'], ['screenshot', null, 'Check the result']];
  function screen(el) {
    let n = 0, keep = 0;
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="sc-n">Next action</button><button type="button" class="pbtn" id="sc-r">Restart</button><span id="sc-k"></span></div><div class="split" style="grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr)"><div style="position:relative;border:3px solid var(--ink);background:var(--paper);padding:0 0 16px" id="sc-w"><div style="background:var(--ink);color:var(--paper);font:700 11px var(--label);padding:6px 10px;text-transform:uppercase">Expenses · New claim</div><div style="padding:14px 16px;display:grid;gap:12px;font:500 14px var(--disp)"><label>Description<div id="f-name" style="border:2px solid var(--ink);height:34px;margin-top:4px;padding:6px 8px;font:400 14px var(--read)"></div></label><label>Amount<div id="f-amt" style="border:2px solid var(--ink);height:34px;margin-top:4px;padding:6px 8px;font:400 14px var(--read)"></div></label><label>Category<div id="f-cat" style="border:2px solid var(--ink);height:34px;margin-top:4px;padding:6px 8px;font:400 14px var(--read)">Select ▾</div></label><div id="f-go" style="justify-self:start;border:2px solid var(--ink);padding:8px 16px;font:700 12px var(--label);text-transform:uppercase;background:var(--t-tint)">Submit</div><div id="f-ok" style="font:700 14px var(--disp)"></div></div><div id="sc-x" aria-hidden="true" style="position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border:3px solid var(--ink);border-radius:50%;background:var(--t);opacity:.85;transition:left .5s,top .5s;left:50%;top:50%"></div></div><div><div class="lbl" style="margin-bottom:6px">Agent actions</div><ol id="sc-l" style="margin:0;padding-left:1.3em;font:400 14px/1.6 var(--read)"></ol></div></div><div id="sc-o"></div>`;
    el.querySelector('#sc-k').appendChild(seg(['Keep every screenshot', 'Keep last 2'], 'Keep every screenshot', (_, i) => { keep = i; draw(); }));
    el.querySelector('#sc-n').addEventListener('click', () => { if (n < ACTS.length) { n++; draw(); } });
    el.querySelector('#sc-r').addEventListener('click', () => { n = 0; draw(); });
    function draw() {
      const st = { 'f-name': '', 'f-amt': '', 'f-cat': 'Select ▾' }; let ok = '';
      ACTS.slice(0, n).forEach(([a, id, , v]) => { if (a === 'type') st[id] = v; if (id === 'f-cat' && v) st[id] = v; if (id === 'f-go') ok = '✓ Claim submitted'; });
      ['f-name', 'f-amt', 'f-cat'].forEach(id => el.querySelector('#' + id).textContent = st[id]);
      el.querySelector('#f-ok').textContent = ok;
      const cur = ACTS[n - 1], x = el.querySelector('#sc-x'), w = el.querySelector('#sc-w');
      if (cur && cur[1]) { const r = el.querySelector('#' + cur[1]).getBoundingClientRect(), b = w.getBoundingClientRect(); x.style.left = (r.left - b.left + Math.min(60, r.width / 2)) + 'px'; x.style.top = (r.top - b.top + r.height / 2) + 'px'; x.style.display = ''; } else x.style.display = 'none';
      el.querySelector('#sc-l').innerHTML = ACTS.slice(0, n).map(([a, , d]) => `<li><code>${a}</code> ${esc(d)}</li>`).join('') || '<li style="list-style:none;margin-left:-1.3em" class="hint">Press Next action.</li>';
      let total = 0; for (let i = 1; i <= n; i++) total += SHOT * (keep ? Math.min(i, 2) : i);
      el.querySelector('#sc-o').innerHTML = readout([['Actions', n], ['Tokens per screenshot', fmt(SHOT)], ['Image tokens read so far', fmt(total), keep === 1], ['Same task by API', '1 call']]);
      el.querySelector('#sc-n').disabled = n >= ACTS.length;
    }
    draw();
  }

  /* ---------- Plate 3: workflow patterns ---------- */
  const PAT = {
    'Single call': { g: [['in', 20, 60], ['LLM', 140, 60], ['out', 260, 60]], e: [[0, 1], [1, 2]], calls: '1', pred: 'High', lat: 'Lowest', use: 'Summaries, extraction, classification, one-step answers (with retrieval if needed).' },
    'Chain': { g: [['in', 10, 60], ['LLM 1', 90, 60], ['gate', 170, 60], ['LLM 2', 250, 60], ['out', 330, 60]], e: [[0, 1], [1, 2], [2, 3], [3, 4]], calls: 'Fixed, in sequence', pred: 'High', lat: 'Sum of steps', use: 'A task that splits into clear stages, such as outline → check → write. Code checks between steps catch bad intermediate output.' },
    'Routing': { g: [['in', 10, 60], ['router', 100, 60], ['LLM A', 220, 15], ['LLM B', 220, 60], ['LLM C', 220, 105], ['out', 330, 60]], e: [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [4, 5]], hot: [1, 3], calls: '2', pred: 'High', lat: 'Low', use: 'Inputs of different kinds that each need their own prompt or model: refunds vs bugs vs sales, or easy questions to a cheap model.' },
    'Parallel': { g: [['in', 10, 60], ['LLM 1', 130, 15], ['LLM 2', 130, 60], ['LLM 3', 130, 105], ['merge', 250, 60], ['out', 340, 60]], e: [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [3, 4], [4, 5]], calls: 'Fixed, at once', pred: 'High', lat: 'Slowest branch', use: 'Independent subtasks (check five documents), or voting: ask several times and combine for more reliable judgements.' },
    'Orchestrator': { g: [['in', 10, 60], ['orchestrator', 110, 60], ['worker', 240, 15], ['worker', 240, 60], ['worker', 240, 105], ['out', 345, 60]], e: [[0, 1], [1, 2], [1, 3], [1, 4], [2, 1], [3, 1], [4, 1], [1, 5]], calls: 'Variable', pred: 'Medium', lat: 'Variable', use: 'Tasks whose subtasks can\'t be known in advance: a change touching an unknown number of files, research across unknown sources.' },
    'Evaluator': { g: [['in', 20, 60], ['generator', 130, 60], ['evaluator', 260, 60], ['out', 350, 105]], e: [[0, 1], [1, 2], [2, 1], [2, 3]], calls: '2 per round', pred: 'Medium', lat: 'Rounds × 2', use: 'Clear criteria and real gains from revision: translation, writing to a rubric, code that must pass checks.' },
    'Agent': { g: [['task', 20, 60], ['LLM', 150, 60], ['tools', 280, 25], ['env', 280, 95], ['done', 150, 125]], e: [[0, 1], [1, 2], [2, 3], [3, 1], [1, 4]], calls: 'Unknown', pred: 'Low', lat: 'Unknown', use: 'Open-ended problems where the steps depend on what is found: debugging, investigations, multi-step operations in real systems.' }
  };
  function patterns(el) {
    let cur = 'Routing';
    el.innerHTML = `<div class="ctrls" id="pa-s"></div><div id="pa-g"></div><div id="pa-o"></div><p style="font:400 15px/1.55 var(--read);margin:12px 0 0" id="pa-u"></p>`;
    el.querySelector('#pa-s').appendChild(seg(Object.keys(PAT), cur, v => { cur = v; draw(); }));
    function draw() {
      const P = PAT[cur], bw = 68, bh = 30; let s = `<defs><marker id="pa-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs>`;
      P.e.forEach(([a, b]) => { const A = P.g[a], B = P.g[b], ax = A[1] + bw / 2, ay = A[2] + bh / 2, bx = B[1] + bw / 2, by = B[2] + bh / 2, back = bx < ax;
        const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, tx = Math.abs(ux) * bh > Math.abs(uy) * bw ? bw / 2 / Math.abs(ux) : bh / 2 / Math.abs(uy);
        const off = back ? 6 : 0; s += `<path d="M${ax + ux * tx} ${ay + uy * tx + off}L${bx - ux * (tx + 3)} ${by - uy * (tx + 3) + off}" stroke="var(--ink)" stroke-width="2.5" ${back ? 'stroke-dasharray="5 4"' : ''} marker-end="url(#pa-ar)"/>`; });
      P.g.forEach(([l, x, y], i) => { const io = ['in', 'out', 'task', 'done', 'env', 'tools'].includes(l); s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="${io ? 'var(--paper)' : 'var(--t)'}" stroke="var(--ink)" stroke-width="2.5"${io ? ' stroke-dasharray="4 3"' : ''}/><text x="${x + bw / 2}" y="${y + 19}" text-anchor="middle" font-size="${l.length > 9 ? 9 : 11}" font-weight="700" font-family="var(--label)" fill="${io ? 'var(--ink)' : 'var(--t-on)'}">${l.toUpperCase()}</text>`; });
      el.querySelector('#pa-g').innerHTML = `<svg viewBox="0 0 420 160" style="width:100%;max-width:640px;display:block;border:2px solid var(--ink);background:var(--paper)" role="img" aria-label="${cur} pattern diagram">${s}</svg>`;
      el.querySelector('#pa-o').innerHTML = readout([['Model calls', P.calls], ['Predictability', P.pred, P.pred === 'High'], ['Latency', P.lat]]);
      el.querySelector('#pa-u').innerHTML = `<strong>Use it for:</strong> ${esc(P.use)}`;
    }
    draw();
  }

  /* ---------- Plate 4: step limits (Monte Carlo) ---------- */
  function limits(el) {
    let need = 15, p = .75, stuck = .5, L = 60, det = false;
    el.innerHTML = `<div class="ctrls">${slider('li-n', 'Task length', 5, 40, 1, need)}</div><div class="ctrls">${slider('li-p', 'Step success', .5, .95, .05, p)}</div><div class="ctrls">${slider('li-s', 'Stuck chance (%)', 0, 5, .5, stuck)}</div><div class="ctrls">${slider('li-l', 'Step limit', 5, 150, 5, L)}</div><div class="ctrls" id="li-d"></div><div id="li-h"></div><div id="li-o"></div>`;
    [['li-n', v => need = v], ['li-p', v => p = v], ['li-s', v => stuck = v], ['li-l', v => L = v]].forEach(([id, f]) => { const s = el.querySelector('#' + id); s.addEventListener('input', () => { f(+s.value); draw(); }); });
    el.querySelector('#li-d').appendChild(seg(['No loop detection', 'Stop after 3 repeats'], 'No loop detection', (_, i) => { det = !!i; draw(); }));
    function draw() {
      el.querySelector('#li-n-v').textContent = need; el.querySelector('#li-p-v').textContent = p.toFixed(2); el.querySelector('#li-s-v').textContent = stuck; el.querySelector('#li-l-v').textContent = L;
      const r = rng(9), RUNS = 2000, H = new Array(31).fill(0).map(() => [0, 0]); let ok = 0, steps = 0, cut = 0, stuckRuns = 0;
      for (let k = 0; k < RUNS; k++) { let s = 0, prog = 0, st = 0, res = 'limit';
        while (s < L) { s++; if (st) { st++; if (det && st > 3) { res = 'loop'; break; } continue; } if (r() < stuck / 100) { st = 1; continue; } if (r() < p) prog++; if (prog >= need) { res = 'ok'; break; } }
        if (st) stuckRuns++; if (res === 'ok') ok++; if (res === 'limit' && !st) cut++; steps += s; const b = Math.min(30, Math.floor(s / 5)); H[b][res === 'ok' ? 0 : 1]++; }
      const mx = Math.max(...H.map(h => h[0] + h[1])), W = 560, Hh = 130, bw = (W - 20) / 31;
      let svg = H.map(([a, b], i) => { const x = 10 + i * bw, ha = a / mx * (Hh - 20), hb = b / mx * (Hh - 20); return `<rect x="${x}" y="${Hh - 10 - ha}" width="${bw - 2}" height="${ha}" fill="var(--t)" stroke="var(--ink)" stroke-width="1"/><rect x="${x}" y="${Hh - 10 - ha - hb}" width="${bw - 2}" height="${hb}" fill="var(--ink)"/>`; }).join('');
      svg += `<path d="M10 ${Hh - 10}H${W - 10}" stroke="var(--ink)" stroke-width="2"/>` + [0, 50, 100, 150].map(v => `<text x="${10 + v / 5 * bw}" y="${Hh}" font-size="10" font-family="var(--label)" fill="var(--ink)">${v}</text>`).join('');
      el.querySelector('#li-h').innerHTML = `<svg viewBox="0 0 ${W} ${Hh + 2}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Histogram of steps per run">${svg}</svg><div class="hint">Steps per run. Coloured: finished. Black: stopped by the limit or by loop detection.</div>`;
      el.querySelector('#li-o').innerHTML = readout([['Runs finished', Math.round(ok / RUNS * 100) + '%', ok / RUNS > .9], ['Healthy runs cut off', Math.round(cut / RUNS * 100) + '%'], ['Runs that got stuck', Math.round(stuckRuns / RUNS * 100) + '%'], ['Average steps per run', (steps / RUNS).toFixed(1)]]);
    }
    draw();
  }

  /* ---------- Plate 5: context engineering ---------- */
  function context(el) {
    const r = rng(21), STEPS = 60, WIN = 200000;
    const ev = Array.from({ length: STEPS }, (_, i) => { const u = r(); const kind = u < .35 ? 'read' : u < .55 ? 'test' : u < .75 ? 'search' : 'small'; const size = kind === 'read' ? 2500 + r() * 4500 : kind === 'test' ? 3000 + r() * 12000 : kind === 'search' ? 800 + r() * 2500 : 150 + r() * 300; return { kind, size, explore: i >= 4 && i < 22 }; });
    const T = { clear: false, search: false, tools: false, sub: false };
    const LBL = [['clear', 'Clear old tool results'], ['search', 'Search, don’t read whole files'], ['tools', 'Load tools on demand'], ['sub', 'Explore in subagents']];
    el.innerHTML = `<div class="ctrls" id="cx-t"></div><div id="cx-c"></div><div id="cx-o"></div>`;
    el.querySelector('#cx-t').innerHTML = LBL.map(([k, l]) => `<button type="button" class="pbtn" data-k="${k}" aria-pressed="false">${l}</button>`).join('');
    el.querySelector('#cx-t').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; T[b.dataset.k] = !T[b.dataset.k]; b.setAttribute('aria-pressed', T[b.dataset.k]); b.classList.toggle('go', T[b.dataset.k]); draw(); });
    function series(t) {
      const base = 3000 + 2000 + (t.tools ? 2500 : 14000); const out = []; let read = 0, full = -1;
      for (let i = 0; i < STEPS; i++) { let ctx = base;
        for (let j = 0; j <= i; j++) { const e = ev[j]; let s = e.size; if (t.search && e.kind === 'read') s *= .3; if (t.sub && e.explore) s = j === 21 ? 1500 : 60; if (t.clear && i - j > 6 && e.kind !== 'small') s = 120; ctx += s + 350; }
        out.push(ctx); if (ctx > WIN && full < 0) full = i; read += Math.min(ctx, WIN); }
      return { out, read, full };
    }
    function draw() {
      const A = series({}), B = series(T), W = 560, H = 190, X = i => 40 + i / (STEPS - 1) * (W - 50), mx = Math.max(WIN * 1.15, ...A.out), Y = v => 10 + (1 - v / mx) * (H - 30);
      const path = s => s.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(Math.min(v, mx)).toFixed(1)}`).join('');
      el.querySelector('#cx-c').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Context size per step with and without the selected techniques"><path d="M40 ${Y(0)}H${W - 10}M40 ${Y(0)}V10" stroke="var(--ink)" stroke-width="2"/><path d="M40 ${Y(WIN)}H${W - 10}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 4"/><text x="44" y="${Y(WIN) - 5}" font-size="10" font-family="var(--label)" fill="var(--ink)">200K WINDOW</text><path d="${path(A.out)}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 3"/><path d="${path(B.out)}" fill="none" stroke="var(--t)" stroke-width="5"/><path d="${path(B.out)}" fill="none" stroke="var(--ink)" stroke-width="1"/><text x="${W - 12}" y="${H - 4}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">STEP 60</text><text x="36" y="${Y(0) + 4}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">0</text></svg><div class="hint">Dashed: no techniques. Coloured: with the techniques you switched on.</div>`;
      el.querySelector('#cx-o').innerHTML = readout([['Window full at', B.full < 0 ? 'never' : 'step ' + (B.full + 1), B.full < 0], ['Context needed at step 60', B.out[STEPS - 1] > WIN ? fmt(B.out[STEPS - 1]) + ' (too big)' : fmt(B.out[STEPS - 1])], ['Input tokens read, whole run', (B.read / 1e6).toFixed(2) + 'M']]);
    }
    draw();
  }

  /* ---------- Plate 6: compaction ---------- */
  function compact(el) {
    const r = rng(33), STEPS = 120, WIN = 200000, add = Array.from({ length: STEPS }, () => 600 + r() * 3800);
    let th = 80, sum = 8000, on = true;
    el.innerHTML = `<div class="ctrls" id="cp-m"></div><div class="ctrls">${slider('cp-t', 'Compact at (% of window)', 40, 95, 5, th)}</div><div class="ctrls">${slider('cp-s', 'Summary size (tokens)', 2000, 20000, 1000, sum)}</div><div id="cp-c"></div><div id="cp-o"></div>`;
    el.querySelector('#cp-m').appendChild(seg(['Automatic compaction', 'No compaction'], 'Automatic compaction', (_, i) => { on = !i; draw(); }));
    const st = el.querySelector('#cp-t'), ss = el.querySelector('#cp-s');
    st.addEventListener('input', () => { th = +st.value; draw(); }); ss.addEventListener('input', () => { sum = +ss.value; draw(); });
    function draw() {
      el.querySelector('#cp-t-v').textContent = th + '%'; el.querySelector('#cp-s-v').textContent = fmt(sum);
      const base = 12000; let ctx = base, read = 0, n = 0, died = -1; const S = [], marks = [];
      for (let i = 0; i < STEPS; i++) { ctx += add[i]; if (on && ctx > WIN * th / 100) { ctx = base + sum + add[i]; n++; marks.push(i); } if (ctx > WIN) { died = i; break; } S.push(ctx); read += ctx; }
      const W = 560, H = 180, X = i => 40 + i / (STEPS - 1) * (W - 50), Y = v => 10 + (1 - v / (WIN * 1.05)) * (H - 30);
      const path = S.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
      el.querySelector('#cp-c').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Context size over the run"><path d="M40 ${Y(0)}H${W - 10}M40 ${Y(0)}V10" stroke="var(--ink)" stroke-width="2"/><path d="M40 ${Y(WIN)}H${W - 10}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 4"/>${on ? `<path d="M40 ${Y(WIN * th / 100)}H${W - 10}" stroke="var(--t)" stroke-width="2"/>` : ''}<path d="${path} L${X(S.length - 1)} ${Y(0)} L40 ${Y(0)}Z" fill="var(--t-tint)"/><path d="${path}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>${marks.map(i => `<circle cx="${X(i)}" cy="${Y(S[i])}" r="5" fill="var(--t)" stroke="var(--ink)" stroke-width="2"/>`).join('')}${died >= 0 ? `<text x="${X(died)}" y="${Y(WIN) - 8}" text-anchor="end" font-size="11" font-weight="700" font-family="var(--label)" fill="var(--ink)">WINDOW FULL · RUN STOPS</text>` : ''}<text x="44" y="${Y(WIN) - 5}" font-size="10" font-family="var(--label)" fill="var(--ink)">200K</text></svg>`;
      el.querySelector('#cp-o').innerHTML = readout([['Run finished', died < 0 ? 'Yes' : 'No, at step ' + (died + 1), died < 0], ['Compactions', n], ['Peak context', fmt(Math.max(...S))], ['Input tokens read', (read / 1e6).toFixed(1) + 'M']]);
    }
    draw();
  }

  return SMK.plates({ cover, loop, screen, patterns, limits, context, compact });
})();
