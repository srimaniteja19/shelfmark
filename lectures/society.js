window.SM_PLATES = (() => {
  const { esc, fmt, rng, gauss, clamp, seg, bars, readout, slider } = SMK;
  const pct = (v, d = 0) => (v * 100).toFixed(d) + '%';

  /* shared Goodhart curves */
  function goodCurve(heavy) {
    const r = rng(heavy ? 101 : 202), K = 15, TR = 40, out = [];
    for (let k = 0; k < K; k++) { const N = 1 << k; let sq = 0, sp = 0;
      for (let t = 0; t < TR; t++) { let bp = -1e9, bq = 0; for (let i = 0; i < N; i++) { const q = gauss(r), e = heavy && r() < .02 ? gauss(r) * 6 : gauss(r) * .5, p = q + e; if (p > bp) { bp = p; bq = q; } } sq += bq; sp += bp; }
      out.push([sq / TR, sp / TR]); }
    return out;
  }
  let CURVES = null;
  const curves = () => CURVES || (CURVES = [goodCurve(true), goodCurve(false)]);

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    const C = curves()[0], W = 300, H = 180, X = k => 20 + k / 14 * (W - 40), mx = Math.max(...C.map(c => c[1])), Y = v => 20 + (1 - (v + 1) / (mx + 1)) * (H - 40);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:360px;display:block;margin:0 auto" role="img" aria-label="Proxy score rises while true quality falls"><path d="M20 ${H - 20}H${W - 20}M20 ${H - 20}V12" stroke="var(--ink)" stroke-width="3"/><path id="gc-p" d="${C.map((c, k) => `${k ? 'L' : 'M'}${X(k)} ${Y(c[1])}`).join('')}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="6 4"/><path d="${C.map((c, k) => `${k ? 'L' : 'M'}${X(k)} ${Y(c[0])}`).join('')}" fill="none" stroke="var(--t)" stroke-width="6"/><circle id="gc-d" r="7" fill="var(--t)" stroke="var(--ink)" stroke-width="2.5"/><text x="${W - 22}" y="24" text-anchor="end" font-size="10" font-weight="700" font-family="var(--label)" fill="var(--ink)">PROXY</text><text x="${W - 22}" y="${Y(C[14][0]) + 16}" text-anchor="end" font-size="10" font-weight="700" font-family="var(--label)" fill="var(--ink)">TRUE</text></svg>`;
    let k = 0; const d = el.querySelector('#gc-d');
    const draw = () => { d.setAttribute('cx', X(k)); d.setAttribute('cy', Y(C[k][0])); k = (k + 1) % 15; };
    draw(); T.every(draw, 500);
  }

  /* ---------- Plate 1: Goodhart ---------- */
  function goodhart(el) {
    let k = 3, heavy = 0;
    el.innerHTML = `<div class="ctrls">${slider('gh-k', 'Optimisation pressure: candidates compared', 0, 14, 1, k)}</div><div class="ctrls" id="gh-h"></div><div id="gh-c"></div><div id="gh-o"></div>`;
    el.querySelector('#gh-h').appendChild(seg(['Proxy errors: usually small, rarely huge', 'Proxy errors: always small'], 'Proxy errors: usually small, rarely huge', (_, i) => { heavy = i; draw(); }));
    const s = el.querySelector('#gh-k'); s.addEventListener('input', () => { k = +s.value; draw(); });
    function draw() {
      el.querySelector('#gh-k-v').textContent = fmt(1 << k);
      const C = curves()[heavy], W = 560, H = 240, X = j => 50 + j / 14 * (W - 70);
      const pmx = Math.max(...C.map(c => c[1])), YP = v => 14 + (1 - v / pmx) * 56, lo = -.3, hi = 2, YT = v => 100 + (1 - (v - lo) / (hi - lo)) * 110;
      const path = (i, Y) => C.map((c, j) => `${j ? 'L' : 'M'}${X(j).toFixed(1)} ${Y(c[i]).toFixed(1)}`).join('');
      el.querySelector('#gh-c').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Proxy score and true quality of the chosen candidate"><text x="50" y="10" font-size="10" font-family="var(--label)" fill="var(--ink)">PROXY SCORE OF THE PICK</text><path d="M50 70H${W - 10}" stroke="var(--ink)" stroke-width="1.5"/><path d="${path(1, YP)}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="7 4"/><text x="50" y="94" font-size="10" font-family="var(--label)" fill="var(--ink)">TRUE QUALITY OF THE PICK</text><path d="M50 ${YT(lo)}H${W - 10}M50 ${YT(lo)}V100" stroke="var(--ink)" stroke-width="2"/><path d="M50 ${YT(0)}H${W - 10}" stroke="var(--ink)" stroke-width="1" stroke-dasharray="3 3"/><text x="46" y="${YT(0) + 4}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">avg</text><path d="${path(0, YT)}" fill="none" stroke="var(--t)" stroke-width="5"/><path d="${path(0, YT)}" fill="none" stroke="var(--ink)" stroke-width="1"/><circle cx="${X(k)}" cy="${YT(C[k][0])}" r="8" fill="var(--t)" stroke="var(--ink)" stroke-width="2.5"/><path d="M${X(k)} ${YP(C[k][1])}V${YT(C[k][0])}" stroke="var(--ink)" stroke-width="1" stroke-dasharray="2 3"/><text x="${W - 12}" y="${H - 4}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">1 → 16,384 CANDIDATES (LOG SCALE)</text></svg>`;
      const peak = C.reduce((b, c, j) => c[0] > C[b][0] ? j : b, 0);
      el.querySelector('#gh-o').innerHTML = readout([['Proxy score of pick', C[k][1].toFixed(2)], ['True quality of pick', C[k][0].toFixed(2), C[k][0] >= C[peak][0] - .05], ['Best pressure for true quality', fmt(1 << peak) + ' candidates']]);
    }
    draw();
  }

  /* ---------- Plate 2: superposition ---------- */
  function superpose(el) {
    const on = new Set([0]), F = ['cat', 'code', 'French', 'anger', 'bridge'], B = -.31, ang = i => Math.PI / 2 - i * 2 * Math.PI / 5, Wv = F.map((_, i) => [Math.cos(ang(i)), Math.sin(ang(i))]);
    el.innerHTML = `<div class="ctrls" id="sp-t"></div><div class="split"><div id="sp-g"></div><div><div class="lbl" style="margin-bottom:6px">Read back (ReLU of dot product + bias)</div><div id="sp-r"></div></div></div><div id="sp-o"></div>`;
    el.querySelector('#sp-t').innerHTML = F.map((f, i) => `<button type="button" class="pbtn${on.has(i) ? ' go' : ''}" data-i="${i}" aria-pressed="${on.has(i)}">${f}</button>`).join('');
    el.querySelector('#sp-t').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); b.classList.toggle('go', on.has(i)); draw(); });
    function draw() {
      const h = [0, 0]; on.forEach(i => { h[0] += Wv[i][0]; h[1] += Wv[i][1]; });
      const R = Wv.map(w => Math.max(0, w[0] * h[0] + w[1] * h[1] + B) / (1 + B));
      const S = 70, cx = 130, cy = 120;
      let svg = `<circle cx="${cx}" cy="${cy}" r="${S}" fill="none" stroke="var(--ink)" stroke-width="1" stroke-dasharray="3 4"/>`;
      Wv.forEach((w, i) => { const x = cx + w[0] * S, y = cy - w[1] * S; svg += `<path d="M${cx} ${cy}L${x} ${y}" stroke="var(--ink)" stroke-width="${on.has(i) ? 4 : 2}"/><circle cx="${x}" cy="${y}" r="5" fill="${on.has(i) ? 'var(--t)' : 'var(--paper)'}" stroke="var(--ink)" stroke-width="2"/><text x="${cx + w[0] * (S + 20)}" y="${cy - w[1] * (S + 20) + 4}" text-anchor="middle" font-size="11" font-weight="700" font-family="var(--label)" fill="var(--ink)">${F[i].toUpperCase()}</text>`; });
      svg += `<path d="M${cx} ${cy}L${cx + h[0] * S} ${cy - h[1] * S}" stroke="var(--t)" stroke-width="7"/><path d="M${cx} ${cy}L${cx + h[0] * S} ${cy - h[1] * S}" stroke="var(--ink)" stroke-width="1.5"/><circle cx="${cx + h[0] * S}" cy="${cy - h[1] * S}" r="6" fill="var(--ink)"/>`;
      el.querySelector('#sp-g').innerHTML = `<svg viewBox="0 0 260 240" style="width:100%;max-width:320px;display:block" role="img" aria-label="Five feature directions in two dimensions and the stored vector">${svg}</svg><div class="hint">Thick coloured arrow: the two-number vector the layer actually stores.</div>`;
      el.querySelector('#sp-r').innerHTML = bars(F.map((f, i) => [f + (on.has(i) ? ' (on)' : ''), R[i], on.has(i)]), 1.6, 2);
      const err = F.reduce((a, _, i) => a + Math.abs(R[i] - (on.has(i) ? 1 : 0)), 0);
      el.querySelector('#sp-o').innerHTML = readout([['Features stored', on.size + ' in 2 numbers'], ['Read-back error', err.toFixed(2), err < .05], ['Ghost features', F.filter((_, i) => !on.has(i) && R[i] > .1).length]]);
    }
    draw();
  }

  /* ---------- Plate 3: fairness ---------- */
  function fair(el) {
    let tA = .55, tB = .55;
    const r = rng(55), mk = (n, base) => Array.from({ length: n }, () => { const y = r() < base; return { y, s: clamp((y ? .65 : .4) + gauss(r) * .14, 0, 1) }; });
    const G = [mk(1000, .6), mk(1000, .35)];
    el.innerHTML = `<div class="ctrls">${slider('fa-a', 'Group A threshold', .2, .9, .01, tA)}</div><div class="ctrls">${slider('fa-b', 'Group B threshold', .2, .9, .01, tB)}</div><div class="ctrls"><button type="button" class="pbtn" id="fa-s">Same threshold for both</button></div><div class="tw"><table><thead><tr><th>Measure</th><th style="text-align:right">Group A</th><th style="text-align:right">Group B</th><th style="text-align:right">Gap</th></tr></thead><tbody id="fa-t"></tbody></table></div><div id="fa-o"></div>`;
    const sa = el.querySelector('#fa-a'), sb = el.querySelector('#fa-b');
    sa.addEventListener('input', () => { tA = +sa.value; draw(); }); sb.addEventListener('input', () => { tB = +sb.value; draw(); });
    el.querySelector('#fa-s').addEventListener('click', () => { tB = tA; sb.value = tA; draw(); });
    const stats = (g, t) => { const sel = g.filter(x => x.s >= t), P = g.filter(x => x.y), N = g.filter(x => !x.y); return { base: P.length / g.length, sel: sel.length / g.length, tpr: sel.filter(x => x.y).length / P.length, fpr: sel.filter(x => !x.y).length / N.length, ppv: sel.length ? sel.filter(x => x.y).length / sel.length : 0 }; };
    function draw() {
      el.querySelector('#fa-a-v').textContent = tA.toFixed(2); el.querySelector('#fa-b-v').textContent = tB.toFixed(2);
      const A = stats(G[0], tA), B = stats(G[1], tB);
      const rows = [['Actually repay (base rate)', 'base', false], ['Approved (selection rate)', 'sel', 'Demographic parity'], ['Repayers approved (TPR)', 'tpr', 'Equal opportunity'], ['Non-repayers approved (FPR)', 'fpr', 'Equalised odds (with TPR)'], ['Approved who repay (precision)', 'ppv', 'Predictive parity']];
      el.querySelector('#fa-t').innerHTML = rows.map(([l, k, name]) => { const g = Math.abs(A[k] - B[k]), ok = g < .03; return `<tr><td>${l}${name ? `<div style="font:700 10px var(--label);opacity:.7">${name.toUpperCase()}</div>` : ''}</td><td style="text-align:right">${pct(A[k])}</td><td style="text-align:right">${pct(B[k])}</td><td style="text-align:right;${name ? (ok ? 'background:var(--t);color:var(--t-on);font-weight:700' : '') : ''}">${(g * 100).toFixed(1)} pts</td></tr>`; }).join('');
      const met = ['sel', 'tpr', 'ppv'].filter(k => Math.abs(A[k] - B[k]) < .03).length + (Math.abs(A.tpr - B.tpr) < .03 && Math.abs(A.fpr - B.fpr) < .03 ? 1 : 0);
      el.querySelector('#fa-o').innerHTML = readout([['Fairness definitions met (within 3 pts)', met + ' of 4'], ['Total approved', fmt(G[0].filter(x => x.s >= tA).length + G[1].filter(x => x.s >= tB).length)]]);
    }
    draw();
  }

  /* ---------- Plate 4: detector base rates ---------- */
  function detect(el) {
    let base = .05, tpr = .95, fpr = .01;
    el.innerHTML = `<div class="ctrls">${slider('dt-b', 'Essays actually AI-written', .01, .5, .01, base)}</div><div class="ctrls">${slider('dt-t', 'Detector catches AI essays', .5, .99, .01, tpr)}</div><div class="ctrls">${slider('dt-f', 'Detector wrongly flags human essays', .001, .1, .001, fpr)}</div><div id="dt-g" style="display:grid;grid-template-columns:repeat(50,1fr);gap:1px;max-width:600px"></div><div class="hint">1,000 essays. Coloured: AI essays flagged. Black: human essays wrongly flagged. Outlined: AI essays missed.</div><div id="dt-o"></div>`;
    [['dt-b', v => base = v], ['dt-t', v => tpr = v], ['dt-f', v => fpr = v]].forEach(([id, f]) => { const e = el.querySelector('#' + id); e.addEventListener('input', () => { f(+e.value); draw(); }); });
    function draw() {
      el.querySelector('#dt-b-v').textContent = pct(base); el.querySelector('#dt-t-v').textContent = pct(tpr); el.querySelector('#dt-f-v').textContent = pct(fpr, 1);
      const ai = Math.round(1000 * base), tp = Math.round(ai * tpr), fp = Math.round((1000 - ai) * fpr), fn = ai - tp;
      const cells = []; for (let i = 0; i < 1000; i++) cells.push(i < tp ? 'tp' : i < tp + fn ? 'fn' : i < tp + fn + fp ? 'fp' : 'tn');
      el.querySelector('#dt-g').innerHTML = cells.map(c => `<i style="display:block;aspect-ratio:1;background:${c === 'tp' ? 'var(--t)' : c === 'fp' ? 'var(--ink)' : 'var(--paper)'};${c === 'fn' ? 'outline:1.5px solid var(--ink);outline-offset:-1.5px' : c === 'tn' ? 'opacity:.35;outline:1px solid var(--rule,#999);outline-offset:-1px' : ''}"></i>`).join('');
      el.querySelector('#dt-o').innerHTML = readout([['Flagged', tp + fp], ['Innocent among flagged', fp], ['Chance a flagged essay is AI', tp + fp ? pct(tp / (tp + fp)) : '—', tp + fp && tp / (tp + fp) > .9]]);
    }
    draw();
  }

  return SMK.plates({ cover, goodhart, superpose, fair, detect });
})();
