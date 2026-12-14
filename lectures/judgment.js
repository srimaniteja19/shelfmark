window.SM_PLATES = (() => {
  const { esc, fmt, rng, gauss, seg, readout, slider } = SMK;
  const pct = v => Math.round(v * 100) + '%';

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    const r = rng(8), N = 24, P = Array.from({ length: N }, (_, i) => [30 + (i % 6) * 48 + (r() - .5) * 18, 30 + Math.floor(i / 6) * 44 + (r() - .5) * 14]);
    const E = []; P.forEach((p, i) => { for (let k = 0; k < 2; k++) { const j = Math.floor(r() * N); if (j !== i) E.push([i, j]); } });
    el.innerHTML = `<svg viewBox="0 0 300 200" style="width:100%;max-width:380px;display:block;margin:0 auto" role="img" aria-label="A failure spreading through a network until a wall stops it">${E.map(([a, b]) => `<path d="M${P[a][0]} ${P[a][1]}L${P[b][0]} ${P[b][1]}" stroke="var(--ink)" stroke-width="1.2" opacity=".5"/>`).join('')}<path d="M174 8V192" stroke="var(--ink)" stroke-width="5" stroke-dasharray="10 5"/>${P.map((p, i) => `<circle id="jc-${i}" cx="${p[0]}" cy="${p[1]}" r="8" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>`).join('')}</svg>`;
    let wave = 0;
    const draw = () => { const R = 40 + (wave % 6) * 28; P.forEach((p, i) => { const d = Math.hypot(p[0] - 30, p[1] - 30), hit = d < R && p[0] < 174; el.querySelector('#jc-' + i).setAttribute('fill', hit ? (d < R - 30 ? 'var(--ink)' : 'var(--t)') : 'var(--paper)'); }); wave++; };
    draw(); T.every(draw, 700);
  }

  /* ---------- Plate 1: cascades ---------- */
  function cascade(el) {
    let c = .25, deg = 3;
    el.innerHTML = `<div class="ctrls">${slider('cs-c', 'Coupling: chance a failure spreads to a dependent', 0, .6, .01, c)}</div><div class="ctrls">${slider('cs-d', 'Dependencies per component', 1, 5, 1, deg)}</div><div id="cs-h"></div><div id="cs-o"></div>`;
    [['cs-c', v => c = v], ['cs-d', v => deg = v]].forEach(([id, f]) => { const e = el.querySelector('#' + id); e.addEventListener('input', () => { f(+e.value); draw(); }); });
    function draw() {
      el.querySelector('#cs-c-v').textContent = c.toFixed(2); el.querySelector('#cs-d-v').textContent = deg;
      const r = rng(13), N = 60, users = Array.from({ length: N }, () => []);
      for (let i = 0; i < N; i++) { const S = new Set(); while (S.size < deg) { const j = Math.floor(r() * N); if (j !== i) S.add(j); } S.forEach(j => users[j].push(i)); }
      const sizes = [];
      for (let t = 0; t < 2000; t++) { const dead = new Uint8Array(N), q = [Math.floor(r() * N)]; dead[q[0]] = 1; let n = 1;
        while (q.length) { const x = q.pop(); users[x].forEach(u => { if (!dead[u] && r() < c) { dead[u] = 1; n++; q.push(u); } }); }
        sizes.push(n); }
      sizes.sort((a, b) => a - b);
      const B = [[1, 1], [2, 2], [3, 5], [6, 10], [11, 20], [21, 40], [41, 60]], cnt = B.map(([a, b]) => sizes.filter(s => s >= a && s <= b).length);
      const W = 560, H = 160, bw = (W - 60) / B.length, mx = Math.log10(2001);
      el.querySelector('#cs-h').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Histogram of incident sizes, logarithmic">${B.map(([a, b], i) => { const h = cnt[i] ? Math.log10(cnt[i] + 1) / mx * (H - 40) : 0; return `<rect x="${50 + i * bw + 4}" y="${H - 22 - h}" width="${bw - 8}" height="${h}" fill="${a > 20 ? 'var(--ink)' : 'var(--t)'}" stroke="var(--ink)" stroke-width="2"/><text x="${50 + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle" font-size="10" font-family="var(--label)" fill="var(--ink)">${a === b ? a : a + '–' + b}</text>${cnt[i] ? `<text x="${50 + i * bw + bw / 2}" y="${H - 26 - h}" text-anchor="middle" font-size="10" font-weight="700" font-family="var(--label)" fill="var(--ink)">${cnt[i]}</text>` : ''}`; }).join('')}<path d="M50 ${H - 22}H${W - 10}" stroke="var(--ink)" stroke-width="2"/><text x="50" y="12" font-size="10" font-family="var(--label)" fill="var(--ink)">INCIDENTS (LOG SCALE) BY COMPONENTS DOWN</text></svg>`;
      const big = sizes.filter(s => s > 20).length;
      el.querySelector('#cs-o').innerHTML = readout([['Typical incident', sizes[1000] + ' component' + (sizes[1000] > 1 ? 's' : '')], ['Worst 1%', sizes[1980] + '+ components'], ['Took down a third or more', pct(big / 2000), big === 0]]);
    }
    draw();
  }

  /* ---------- Plate 2: silent failure detection ---------- */
  function silent(el) {
    let drop = .15, th = 85;
    el.innerHTML = `<div class="ctrls">${slider('sl-d', 'Decline after day 30 (points per day)', .05, .5, .01, drop)}</div><div class="ctrls">${slider('sl-t', 'Alert threshold (%)', 80, 88, .5, th)}</div><div id="sl-c"></div><div id="sl-o"></div>`;
    [['sl-d', v => drop = v], ['sl-t', v => th = v]].forEach(([id, f]) => { const e = el.querySelector('#' + id); e.addEventListener('input', () => { f(+e.value); draw(); }); });
    function draw() {
      el.querySelector('#sl-d-v').textContent = drop.toFixed(2); el.querySelector('#sl-t-v').textContent = th + '%';
      const r = rng(88), D = 90, Q = []; for (let d = 0; d < D; d++) Q.push(90 - (d >= 30 ? (d - 30) * drop : 0) + gauss(r) * 1.4);
      let tAl = -1, cAl = -1, S = 0, tFalse = 0; const SS = [];
      Q.forEach((q, d) => { if (q < th) { if (d < 30) tFalse++; else if (tAl < 0) tAl = d; } S = Math.max(0, S + (90 - q) - .7); SS.push(S); if (S > 8 && cAl < 0 && d >= 30) cAl = d; });
      const cFalse = SS.slice(0, 30).filter(s => s > 8).length;
      const W = 560, H = 190, X = d => 40 + d / (D - 1) * (W - 50), lo = Math.min(75, ...Q) - 1, Y = v => 8 + (1 - (v - lo) / (93 - lo)) * (H - 30);
      el.querySelector('#sl-c').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Daily quality with alert points"><rect x="${X(30)}" y="8" width="${X(89) - X(30)}" height="${H - 30}" fill="var(--t-tint)"/><path d="M40 ${H - 22}H${W - 10}M40 ${H - 22}V8" stroke="var(--ink)" stroke-width="2"/><path d="M40 ${Y(th)}H${W - 10}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 4"/><text x="${W - 12}" y="${Y(th) - 5}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">THRESHOLD</text><path d="${Q.map((q, d) => `${d ? 'L' : 'M'}${X(d).toFixed(1)} ${Y(q).toFixed(1)}`).join('')}" fill="none" stroke="var(--ink)" stroke-width="2"/>${cAl >= 0 ? `<path d="M${X(cAl)} 8V${H - 22}" stroke="var(--t)" stroke-width="5"/><text x="${X(cAl) + 4}" y="20" font-size="10" font-weight="700" font-family="var(--label)" fill="var(--ink)">CUSUM</text>` : ''}${tAl >= 0 ? `<path d="M${X(tAl)} 8V${H - 22}" stroke="var(--ink)" stroke-width="4"/><text x="${X(tAl) + 4}" y="34" font-size="10" font-weight="700" font-family="var(--label)" fill="var(--ink)">THRESHOLD</text>` : ''}<text x="${X(31)}" y="${H - 26}" font-size="10" font-family="var(--label)" fill="var(--ink)">SILENT BREAK</text><text x="36" y="${Y(90) + 4}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">90</text></svg>`;
      el.querySelector('#sl-o').innerHTML = readout([['Threshold alerts on', tAl < 0 ? 'never' : 'day ' + tAl + ' (+' + (tAl - 30) + ')'], ['CUSUM alerts on', cAl < 0 ? 'never' : 'day ' + cAl + ' (+' + (cAl - 30) + ')', cAl >= 0 && (tAl < 0 || cAl < tAl)], ['False alarms before day 30', 'threshold ' + tFalse + ' · CUSUM ' + cFalse]]);
    }
    draw();
  }

  /* ---------- Plate 3: blast radius ---------- */
  const FAIL = ['Bad deploy', 'Poison request', 'Model provider outage', 'Agent fooled into mass delete'];
  const DEF = [['cells', 'Cells'], ['rollout', 'Gradual rollout'], ['fallback', 'Fallback model'], ['priv', 'Least privilege + limits']];
  function blast(el) {
    let f = 0; const on = new Set();
    el.innerHTML = `<div class="ctrls" id="bl-f"></div><div class="ctrls" id="bl-d"></div><div id="bl-g"></div><p class="hint" id="bl-n"></p><div id="bl-o"></div>`;
    el.querySelector('#bl-f').appendChild(seg(FAIL, FAIL[0], (_, i) => { f = i; draw(); }));
    el.querySelector('#bl-d').innerHTML = DEF.map(([k, l]) => `<button type="button" class="pbtn" data-k="${k}" aria-pressed="false">${l}</button>`).join('');
    el.querySelector('#bl-d').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); b.classList.toggle('go', on.has(k)); draw(); });
    function draw() {
      const hit = new Set(), deg = new Set(); let note = '', users = 0;
      const cells = on.has('cells');
      if (f === 0) { if (on.has('rollout')) { if (cells) { hit.add('appA'); users = 1 / 3; note = 'The release went to cell A first; errors rose there and it was rolled back before reaching B and C.'; } else { hit.add('appA'); hit.add('appB'); hit.add('appC'); users = .05; note = 'The release reached 5% of traffic as a canary, then was rolled back. With cells, that 5% would also be confined to one cell.'; } } else { ['appA', 'appB', 'appC'].forEach(x => hit.add(x)); users = 1; note = 'The release went everywhere at once.'; } }
      if (f === 1) { if (cells) { hit.add('appA'); users = 1 / 3; note = 'The crashing request (and its retries) only reaches the servers in one cell.'; } else { ['appA', 'appB', 'appC'].forEach(x => hit.add(x)); users = 1; note = 'Retries spread the crashing request across the shared server pool, taking all of it down.'; } }
      if (f === 2) { hit.add('model'); if (on.has('fallback')) { deg.add('gateway'); users = 0; note = 'The gateway switched to the fallback model; answers were a little worse for twenty minutes, but nobody was blocked.'; } else { hit.add('gateway'); ['appA', 'appB', 'appC'].forEach(x => deg.add(x)); users = 1; note = 'Every AI feature failed for everyone until the provider recovered.'; } }
      if (f === 3) { hit.add('agent'); if (on.has('priv')) { deg.add('dbA'); users = .001; note = 'The agent acted as one user with row limits: it deleted 50 rows of that user’s own data before the limit stopped it, all restorable.'; } else { ['dbA', 'dbB', 'dbC'].forEach(x => hit.add(x)); users = 1; note = 'The agent used a shared admin credential and deleted records across every database.'; } }
      const box = (id, label, x, y, w = 92) => { const h = hit.has(id), d = deg.has(id); return `<rect x="${x}" y="${y}" width="${w}" height="34" fill="${h ? 'var(--ink)' : d ? 'var(--t-tint)' : 'var(--paper)'}" stroke="var(--ink)" stroke-width="2.5"${d ? ' stroke-dasharray="5 3"' : ''}/><text x="${x + w / 2}" y="${y + 21}" text-anchor="middle" font-size="10" font-weight="700" font-family="var(--label)" fill="${h ? 'var(--paper)' : 'var(--ink)'}">${label}</text>`; };
      let svg = '';
      ['A', 'B', 'C'].forEach((c, i) => { const x = 14 + i * 140; svg += `<rect x="${x - 6}" y="56" width="${cells ? 124 : 124}" height="110" fill="none" stroke="var(--ink)" stroke-width="${cells ? 3 : 1}" stroke-dasharray="${cells ? '0' : '3 4'}"/><text x="${x}" y="50" font-size="10" font-weight="700" font-family="var(--label)" fill="var(--ink)">${cells ? 'CELL ' + c : 'SHARD ' + c}</text>` + box('app' + c, 'APP SERVERS', x + 10, 70) + box('db' + c, 'DATABASE', x + 10, 118); });
      svg += box('gateway', 'MODEL GATEWAY', 440, 70, 110) + box('model', 'MODEL PROVIDER', 440, 118, 110) + box('agent', 'OPS AGENT', 440, 10, 110);
      el.querySelector('#bl-g').innerHTML = `<svg viewBox="0 0 560 176" style="width:100%;max-width:640px;display:block" role="img" aria-label="Architecture with affected parts highlighted">${svg}</svg><div class="hint">Black: failed. Dashed: degraded.</div>`;
      el.querySelector('#bl-n').textContent = note;
      el.querySelector('#bl-o').innerHTML = readout([['Users affected', users >= .01 ? pct(users) : users > 0 ? '< 1%' : '0% (degraded)', users < .34], ['Parts failed', hit.size]]);
    }
    draw();
  }

  return SMK.plates({ cover, cascade, silent, blast });
})();
