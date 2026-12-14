window.SM_PLATES = (() => {
  const { esc, fmt, seg, readout, slider } = SMK;

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    const ST = ['Intake', 'Classify', 'Fix', 'Review', 'Ship'];
    el.innerHTML = `<svg viewBox="0 0 340 170" style="width:100%;max-width:400px;display:block;margin:0 auto" role="img" aria-label="Items moving along a line of stations"><path d="M10 120H330" stroke="var(--ink)" stroke-width="4"/>${ST.map((s, i) => `<rect x="${12 + i * 64}" y="40" width="56" height="44" fill="${i === 3 ? 'var(--t)' : 'var(--paper)'}" stroke="var(--ink)" stroke-width="3"/><text x="${40 + i * 64}" y="66" text-anchor="middle" font-size="9" font-weight="700" font-family="var(--label)" fill="${i === 3 ? 'var(--t-on)' : 'var(--ink)'}">${s.toUpperCase()}</text>`).join('')}<circle cx="232" cy="24" r="9" fill="var(--ink)"/><path d="M220 40c0-9 24-9 24 0" fill="var(--ink)"/><g id="fc-i"></g></svg>`;
    let t = 0; const g = el.querySelector('#fc-i');
    const draw = () => { t = (t + 1) % 64; let o = ''; for (let k = 0; k < 6; k++) { const x = 10 + ((t * 5 + k * 54) % 320); o += `<rect x="${x}" y="104" width="14" height="14" fill="${k % 3 === 0 ? 'var(--t)' : 'var(--paper)'}" stroke="var(--ink)" stroke-width="2"/>`; } g.innerHTML = o; };
    draw(); T.every(draw, 120);
  }

  /* ---------- Plate 1: spec gaps ---------- */
  const SEC = [
    ['users', 'Users and goal', ['Customers only, or support staff on a customer’s behalf too?', 'Why do they want it: tax records, accounting, leaving the service?']],
    ['format', 'Scope and format', ['CSV, PDF, or both?', 'One file for everything, or one per year?']],
    ['data', 'Data', ['Which fields? Item names, prices, addresses?', 'Include refunds and cancelled orders?', 'Prices with or without tax, and in which currency?']],
    ['limits', 'Limits and edge cases', ['What happens with no orders at all?', 'And with 40,000 orders: instant download or emailed link?']],
    ['security', 'Security', ['Can someone export another customer’s orders by changing an id?', 'Does the download link expire?']],
    ['accept', 'Acceptance criteria', ['How will anyone know it is done and correct?']],
    ['nongoals', 'Non-goals', ['Should it also allow importing or editing orders?']]];
  function spec(el) {
    const on = new Set();
    el.innerHTML = `<p style="margin:0 0 12px;font:700 16px/1.4 var(--disp)">Request: “Add an export button so customers can download their order history.”</p><div class="ctrls" id="sp-t"></div><div class="split"><div><div class="lbl" style="margin-bottom:6px">The agent must guess</div><ul id="sp-g" style="margin:0;padding-left:1.2em;font:400 14.5px/1.55 var(--read)"></ul></div><div><div class="lbl" style="margin-bottom:6px">Decided in the spec</div><ul id="sp-d" style="margin:0;padding-left:1.2em;font:400 14.5px/1.55 var(--read)"></ul></div></div><div id="sp-o"></div>`;
    el.querySelector('#sp-t').innerHTML = SEC.map(([k, l]) => `<button type="button" class="pbtn" data-k="${k}" aria-pressed="false">${l}</button>`).join('');
    el.querySelector('#sp-t').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); b.classList.toggle('go', on.has(k)); draw(); });
    function draw() {
      const open = SEC.filter(([k]) => !on.has(k)).flatMap(s => s[2]), done = SEC.filter(([k]) => on.has(k)).flatMap(s => s[2]);
      el.querySelector('#sp-g').innerHTML = open.map(q => `<li>${esc(q)}</li>`).join('') || '<li style="list-style:none;margin-left:-1.2em">Nothing left to guess.</li>';
      el.querySelector('#sp-d').innerHTML = done.map(q => `<li style="text-decoration:line-through;text-decoration-color:var(--t);text-decoration-thickness:3px">${esc(q)}</li>`).join('') || '<li style="list-style:none;margin-left:-1.2em" class="hint">Switch on a section.</li>';
      el.querySelector('#sp-o').innerHTML = readout([['Open questions', open.length, open.length === 0], ['Testable', on.has('accept') ? 'Yes' : 'No', on.has('accept')], ['Security decided', on.has('security') ? 'Yes' : 'By the agent']]);
    }
    draw();
  }

  /* ---------- Plate 2: mutation testing (real code) ---------- */
  const SRC = `function shippingCost(kg, express) {
  if (kg <= 0) throw new Error('weight must be positive');
  let cost = 5 + 2 * Math.max(0, Math.ceil(kg) - 1);
  if (express) cost *= 2;
  return Math.min(cost, 40);
}`;
  const guard = kg => { if (kg <= 0) throw new Error('weight must be positive'); };
  const IMPL = [
    ['Original', 'The code as specified.', null, (kg, ex) => { guard(kg); let c = 5 + 2 * Math.max(0, Math.ceil(kg) - 1); if (ex) c *= 2; return Math.min(c, 40); }],
    ['M1 · “Simpler rounding”', 'Math.ceil → Math.round', 'let cost = 5 + 2 * Math.max(0, Math.round(kg) - 1);', (kg, ex) => { guard(kg); let c = 5 + 2 * Math.max(0, Math.round(kg) - 1); if (ex) c *= 2; return Math.min(c, 40); }],
    ['M2 · Off by one', 'Dropped the “- 1”', 'let cost = 5 + 2 * Math.ceil(kg);', (kg, ex) => { guard(kg); let c = 5 + 2 * Math.ceil(kg); if (ex) c *= 2; return Math.min(c, 40); }],
    ['M3 · Reordered', 'Applies the cap before doubling for express', 'cost = Math.min(cost, 40); if (express) cost *= 2;', (kg, ex) => { guard(kg); let c = Math.min(5 + 2 * Math.max(0, Math.ceil(kg) - 1), 40); if (ex) c *= 2; return c; }],
    ['M4 · “Cleanup”', 'Removed the weight check', '// if (kg <= 0) throw …', (kg, ex) => { let c = 5 + 2 * Math.max(0, Math.ceil(kg) - 1); if (ex) c *= 2; return Math.min(c, 40); }],
    ['M5 · Misread spec', 'Express adds 5 instead of doubling', 'if (express) cost += 5;', (kg, ex) => { guard(kg); let c = 5 + 2 * Math.max(0, Math.ceil(kg) - 1); if (ex) c += 5; return Math.min(c, 40); }],
    ['M6 · Wrong constant', 'Cap raised to 50', 'return Math.min(cost, 50);', (kg, ex) => { guard(kg); let c = 5 + 2 * Math.max(0, Math.ceil(kg) - 1); if (ex) c *= 2; return Math.min(c, 50); }]];
  const TESTS = [['1 kg standard = 5', 1, false, 5], ['3 kg standard = 9', 3, false, 9], ['2.2 kg rounds up = 9', 2.2, false, 9], ['1 kg express = 10', 1, true, 10], ['30 kg capped at 40', 30, false, 40], ['0 kg throws', 0, false, 'throws'], ['15 kg express capped at 40', 15, true, 40], ['3 kg express = 18', 3, true, 18]];
  function runT(f, [, kg, ex, want]) { try { const got = f(kg, ex); return want !== 'throws' && got === want; } catch (e) { return want === 'throws'; } }
  function mutants(el) {
    const on = new Set([0, 1, 3, 4]);
    el.innerHTML = `<div class="split" style="grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)"><div><div class="lbl" style="margin-bottom:6px">The code</div><pre style="margin:0 0 12px;white-space:pre-wrap;background:#111;color:#F2EFE6;padding:12px 14px;font:12px/1.55 var(--mono);font-variant-ligatures:none;border:2px solid var(--ink)">${esc(SRC)}</pre><div class="lbl" style="margin-bottom:6px">Tests in the suite</div><div id="mu-t" style="display:grid;gap:5px"></div></div><div><div class="lbl" style="margin-bottom:6px">Agent edits (mutants)</div><div id="mu-m" style="display:grid;gap:6px"></div></div></div><div id="mu-o"></div>`;
    el.querySelector('#mu-t').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); draw(); });
    function draw() {
      const base = IMPL[0][3];
      el.querySelector('#mu-t').innerHTML = TESTS.map((t, i) => `<button type="button" data-i="${i}" aria-pressed="${on.has(i)}" style="text-align:left;border:2px solid var(--ink);padding:6px 9px;font:12px/1.3 var(--mono);background:${on.has(i) ? 'var(--t)' : 'var(--paper)'};color:${on.has(i) ? 'var(--t-on)' : 'var(--ink2)'};display:flex;justify-content:space-between;gap:8px"><span>${esc(t[0])}</span><span>${on.has(i) ? (runT(base, t) ? 'passes' : 'FAILS') : 'off'}</span></button>`).join('');
      let caught = 0;
      el.querySelector('#mu-m').innerHTML = IMPL.slice(1).map(([name, what, line, f]) => {
        const killers = TESTS.map((t, i) => [i, t]).filter(([i, t]) => on.has(i) && !runT(f, t)).map(([i]) => i);
        const dead = killers.length > 0; if (dead) caught++;
        return `<div style="border:2px solid var(--ink);padding:8px 10px;${dead ? '' : 'background:var(--ink);color:var(--paper)'}"><div style="display:flex;justify-content:space-between;gap:8px;font:700 12px var(--label);text-transform:uppercase"><span>${esc(name)}</span><span>${dead ? 'caught' : 'survives'}</span></div><div style="font:400 13.5px/1.4 var(--read);margin-top:3px">${esc(what)}</div><div style="font:12px/1.4 var(--mono);margin-top:4px;opacity:.85">${esc(line)}</div>${dead ? `<div style="font:700 11px var(--label);margin-top:4px">FAILED: ${killers.map(i => '“' + esc(TESTS[i][0]) + '”').join(', ')}</div>` : ''}</div>`; }).join('');
      el.querySelector('#mu-o').innerHTML = readout([['Tests on', on.size + ' of ' + TESTS.length], ['Mutants caught', caught + ' of 6', caught === 6], ['Mutation score', Math.round(caught / 6 * 100) + '%']]);
    }
    draw();
  }

  /* ---------- Plate 3: factory queue ---------- */
  function factory(el) {
    let A = 20, r = 70, s = 40, C = 6;
    el.innerHTML = `<div class="ctrls">${slider('fa-a', 'Issues per day', 5, 60, 1, A)}</div><div class="ctrls">${slider('fa-r', 'Agents resolve (%)', 30, 95, 5, r)}</div><div class="ctrls">${slider('fa-s', 'Safe to auto-ship (%)', 0, 90, 5, s)}</div><div class="ctrls">${slider('fa-c', 'Reviews a person can do per day', 2, 30, 1, C)}</div><div id="fa-g"></div><div id="fa-o"></div>`;
    [['fa-a', v => A = v], ['fa-r', v => r = v], ['fa-s', v => s = v], ['fa-c', v => C = v]].forEach(([id, f]) => { const e = el.querySelector('#' + id); e.addEventListener('input', () => { f(+e.value); draw(); }); });
    function draw() {
      el.querySelector('#fa-a-v').textContent = A; el.querySelector('#fa-r-v').textContent = r + '%'; el.querySelector('#fa-s-v').textContent = s + '%'; el.querySelector('#fa-c-v').textContent = C;
      const res = A * r / 100, auto = res * s / 100, rev = res - auto, held = A - res; let q = 0, H = 0; const Q = [], HH = [];
      for (let d = 0; d < 30; d++) { q += rev; q -= Math.min(q, C); H += held; Q.push(q); HH.push(H); }
      const W = 560, Hh = 160, mx = Math.max(10, ...Q), X = d => 40 + d / 29 * (W - 50), Y = v => 10 + (1 - v / mx) * (Hh - 30);
      const path = S => S.map((v, d) => `${d ? 'L' : 'M'}${X(d).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
      el.querySelector('#fa-g').innerHTML = `<svg viewBox="0 0 ${W} ${Hh}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Review queue and held issues over 30 days"><path d="M40 ${Y(0)}H${W - 10}M40 ${Y(0)}V10" stroke="var(--ink)" stroke-width="2"/><path d="${path(Q)}" fill="none" stroke="var(--t)" stroke-width="5"/><path d="${path(Q)}" fill="none" stroke="var(--ink)" stroke-width="1"/><text x="36" y="14" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">${Math.round(mx)}</text><text x="36" y="${Y(0) + 4}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">0</text><text x="${W - 12}" y="${Hh - 4}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">DAY 30</text></svg><div class="hint">Pull requests waiting for a person’s review, day by day. Issues the agents couldn’t resolve pile up separately (right-hand readout).</div>`;
      el.querySelector('#fa-o').innerHTML = readout([['Shipped per day', (auto + Math.min(rev, C)).toFixed(1)], ['Review queue, day 30', Math.round(Q[29]), Q[29] < C], ['Wait for review', Q[29] < .5 ? 'same day' : (Q[29] / C).toFixed(1) + ' days'], ['Held for a person', Math.round(HH[29])]]);
    }
    draw();
  }

  /* ---------- Plate 4: context system ---------- */
  const ITEMS = {
    'token.color.primary': ['Primary brand colour (#6B4BFF)', 40, []],
    'token.radius': ['Corner radius scale', 30, []],
    'component.button': ['Primary and secondary buttons: sizes, states, usage', 900, ['token.color.primary', 'token.radius']],
    'component.link': ['Inline links: colour, underline, focus', 400, ['token.color.primary']],
    'component.header': ['Site header with logo and navigation', 1200, ['token.color.primary', 'component.button']],
    'page.pricing': ['Pricing page structure and copy', 2500, ['component.button', 'rule.voice']],
    'rule.voice': ['Voice and tone: plain, friendly, no hype words', 1500, []],
    'rule.images': ['Images: alt text rules, sizes, formats', 800, []],
    'decision.no-carousels': ['Why we don’t use carousels (low engagement, accessibility)', 300, []],
    'guide.tutorial': ['Tutorial format: sections, code blocks, figures', 3000, ['rule.images', 'rule.voice']],
    'history.redesign-2025': ['Notes from the 2025 redesign', 6000, []],
    'archive.old-styleguide': ['Superseded 2021 style guide', 9000, []]};
  const TASKS = [
    ['Change the primary colour to green', ['token.color.primary'], true],
    ['Add a testimonial carousel to the pricing page', ['page.pricing', 'decision.no-carousels'], false],
    ['Write alt text for a new tutorial’s figures', ['rule.images', 'guide.tutorial'], false]];
  function context(el) {
    let ti = 0, keeper = true;
    el.innerHTML = `<div class="ctrls" id="cs-t"></div><div class="ctrls" id="cs-k"></div><div class="split"><div><div class="lbl" style="margin-bottom:6px">Agent’s queries</div><div id="cs-q" style="display:grid;gap:6px"></div></div><div><div class="lbl" style="margin-bottom:6px">Catalogue</div><div id="cs-c" style="display:grid;gap:4px"></div></div></div><div id="cs-o"></div>`;
    el.querySelector('#cs-t').appendChild(seg(TASKS.map(t => t[0]), TASKS[0][0], (_, i) => { ti = i; draw(); }));
    el.querySelector('#cs-k').appendChild(seg(['Keeper running', 'Keeper stopped last week'], 'Keeper running', (_, i) => { keeper = !i; draw(); }));
    const usedBy = id => Object.entries(ITEMS).filter(([, v]) => v[2].includes(id)).map(([k]) => k);
    function draw() {
      const [, ids, impact] = TASKS[ti]; const got = new Set(ids), q = [];
      ids.forEach(id => q.push([`get("${id}")`, ITEMS[id][0], id]));
      if (impact) { const seen = new Set(), stack = [...ids]; while (stack.length) { const x = stack.pop(); usedBy(x).forEach(u => { if (!seen.has(u)) { seen.add(u); stack.push(u); } }); } q.push([`where_used("${ids[0]}")`, [...seen].join(', '), null]); }
      const stale = !keeper && ids.includes('token.color.primary');
      if (!keeper) q.push(['check_fingerprints()', stale ? 'MISMATCH: token.color.primary changed in the design system after the catalogue was built' : 'ok for the items used', stale ? 'warn' : null]);
      el.querySelector('#cs-q').innerHTML = q.map(([c, r, id]) => `<div style="border:2px solid var(--ink);padding:7px 10px;${id === 'warn' ? 'background:var(--ink);color:var(--paper)' : ''}"><div style="font:700 12px/1.4 var(--mono)">${esc(c)}</div><div style="font:400 13.5px/1.4 var(--read);margin-top:3px">→ ${esc(r)}</div></div>`).join('');
      el.querySelector('#cs-c').innerHTML = Object.entries(ITEMS).map(([k, [sum, sz]]) => `<div style="display:flex;justify-content:space-between;gap:8px;border:1.5px solid var(--ink);padding:4px 8px;font:12px/1.3 var(--mono);${got.has(k) ? 'background:var(--t);color:var(--t-on);font-weight:700' : ''}"><span>${k}</span><span>${fmt(sz)}</span></div>`).join('');
      const all = Object.values(ITEMS).reduce((a, v) => a + v[1], 0), cat = Object.keys(ITEMS).length * 18, used = cat + ids.reduce((a, id) => a + ITEMS[id][1], 0) + (impact ? 60 : 0);
      el.querySelector('#cs-o').innerHTML = readout([['Dump everything', fmt(all) + ' tokens'], ['Catalogue + lookups', fmt(used) + ' tokens', true], ['Trustworthy', stale ? 'No: stale' : 'Yes', !stale]]);
    }
    draw();
  }

  return SMK.plates({ cover, spec, mutants, factory, context });
})();
