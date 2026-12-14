window.SM_PLATES = (() => {
  const { esc, fmt, rng, gauss, clamp, seg, bars, readout, slider } = SMK;
  const pct = (v, d = 0) => (v * 100).toFixed(d) + '%';
  const erf = x => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + .3275911 * x); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return s * y; };
  const Phi = z => .5 * (1 + erf(z / Math.SQRT2));

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    el.innerHTML = `<div id="ec-g" style="display:grid;grid-template-columns:repeat(10,1fr);gap:5px;max-width:360px;margin:0 auto"></div><div class="lbl" id="ec-l" style="text-align:center;margin-top:12px"></div>`;
    const r = rng(9), seeds = Array.from({ length: 60 }, () => r()); let v = 0;
    const draw = () => { const rate = [.55, .7, .83, .92][v % 4]; el.querySelector('#ec-g').innerHTML = seeds.map(s => `<span style="aspect-ratio:1;border:2px solid var(--ink);background:${s < rate ? 'var(--t)' : 'var(--ink)'};transition:background .4s"></span>`).join(''); el.querySelector('#ec-l').textContent = `Prompt v${v % 4 + 1} · ${Math.round(seeds.filter(s => s < rate).length / .6)}% passing`; v++; };
    draw(); T.every(draw, 1600);
  }

  /* ---------- Plate 1: error analysis sampling ---------- */
  const CATS = [['Retrieved the wrong or outdated document', .30], ['Ignored a constraint the user gave', .20], ['Called a tool with wrong arguments', .15], ['Answered an out-of-scope question', .12], ['Broke the output format', .10], ['Invented a policy', .08], ['Wrong tone for an upset customer', .05]];
  function errors(el) {
    let n = 10, reveal = false;
    const r = rng(23), TR = Array.from({ length: 400 }, () => { let u = r(), i = 0; while (i < CATS.length - 1 && u > CATS[i][1]) { u -= CATS[i][1]; i++; } return i; });
    for (let i = TR.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [TR[i], TR[j]] = [TR[j], TR[i]]; }
    el.innerHTML = `<div class="ctrls">${slider('ea-n', 'Traces read', 5, 400, 5, n)}</div><div class="ctrls" id="ea-r"></div><div id="ea-b"></div><div id="ea-o"></div>`;
    el.querySelector('#ea-r').appendChild(seg(['Hide the true mix', 'Show the true mix'], 'Hide the true mix', (_, i) => { reveal = !!i; draw(); }));
    const s = el.querySelector('#ea-n'); s.addEventListener('input', () => { n = +s.value; draw(); });
    function draw() {
      el.querySelector('#ea-n-v').textContent = n;
      const C = CATS.map(() => 0); TR.slice(0, n).forEach(i => C[i]++);
      const order = C.map((c, i) => [i, c]).sort((a, b) => b[1] - a[1]);
      el.querySelector('#ea-b').innerHTML = `<div style="display:grid;gap:6px">${order.map(([i, c]) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) 70px;gap:10px;align-items:center;font:500 14px var(--disp)"><span>${esc(CATS[i][0])}</span><span style="position:relative;height:22px;border:2px solid var(--ink);background:var(--paper)"><i style="position:absolute;left:0;top:0;bottom:0;width:${c / n * 100}%;background:var(--t);border-right:2px solid var(--ink);transition:width .3s"></i>${reveal ? `<b style="position:absolute;top:-4px;bottom:-4px;left:calc(${CATS[i][1] * 100}% - 2px);width:4px;background:var(--ink)"></b>` : ''}</span><span style="font:700 13px var(--label);text-align:right">${c} · ${pct(c / n)}</span></div>`).join('')}</div>${reveal ? '<div class="hint">Black marks: the true share in all 400 traces.</div>' : ''}`;
      const found = C.filter(c => c > 0).length, top = [0, 1, 2], seen = order.slice(0, 3).map(o => o[0]);
      el.querySelector('#ea-o').innerHTML = readout([['Categories found', found + ' of 7'], ['Top 3 correct', top.every(t => seen.includes(t)) ? 'Yes' : 'Not yet', top.every(t => seen.includes(t))], ['Reading time at 2 min each', Math.round(n * 2 / 60 * 10) / 10 + ' h']]);
    }
    draw();
  }

  /* ---------- Plate 2: LLM judge vs humans ---------- */
  function judge(el) {
    let pr = .8, tpr = .95, tnr = .6, seed = 1;
    el.innerHTML = `<div class="ctrls">${slider('jg-p', 'Outputs experts pass', .5, .95, .05, pr)}</div><div class="ctrls">${slider('jg-a', 'Judge passes good outputs (TPR)', .5, 1, .01, tpr)}</div><div class="ctrls">${slider('jg-b', 'Judge fails bad outputs (TNR)', .3, 1, .01, tnr)}</div><div class="split"><div id="jg-m"></div><div id="jg-x"></div></div><div id="jg-o"></div>`;
    [['jg-p', v => pr = v], ['jg-a', v => tpr = v], ['jg-b', v => tnr = v]].forEach(([id, f]) => { const e = el.querySelector('#' + id); e.addEventListener('input', () => { f(+e.value); draw(); }); });
    function draw() {
      el.querySelector('#jg-p-v').textContent = pct(pr); el.querySelector('#jg-a-v').textContent = tpr.toFixed(2); el.querySelector('#jg-b-v').textContent = tnr.toFixed(2);
      const r = rng(31 + seed), N = 200; let tp = 0, fn = 0, fp = 0, tn = 0;
      for (let i = 0; i < N; i++) { const h = r() < pr, j = h ? r() < tpr : r() >= tnr; if (h && j) tp++; else if (h) fn++; else if (j) fp++; else tn++; }
      const agree = (tp + tn) / N, ph = (tp + fn) / N, pj = (tp + fp) / N, pe = ph * pj + (1 - ph) * (1 - pj), kappa = (agree - pe) / (1 - pe);
      const corr = clamp((pj + tnr - 1) / (tpr + tnr - 1), 0, 1);
      const cell = (v, l, hi) => `<td style="text-align:center;padding:12px;${hi ? 'background:var(--t);color:var(--t-on)' : ''}"><b style="font:700 24px var(--disp)">${v}</b><div style="font:700 10px var(--label)">${l}</div></td>`;
      el.querySelector('#jg-m').innerHTML = `<div class="lbl" style="margin-bottom:6px">200 outputs</div><div class="tw"><table><thead><tr><th></th><th style="text-align:center">Judge: pass</th><th style="text-align:center">Judge: fail</th></tr></thead><tbody><tr><th>Expert: pass</th>${cell(tp, 'AGREE', true)}${cell(fn, 'TOO STRICT')}</tr><tr><th>Expert: fail</th>${cell(fp, 'LET THROUGH')}${cell(tn, 'AGREE', true)}</tr></tbody></table></div>`;
      el.querySelector('#jg-x').innerHTML = `<div class="lbl" style="margin-bottom:6px">Pass rate</div>${bars([['Experts (truth)', ph, true], ['Judge, raw', pj], ['Judge, corrected', corr]], 1, 2)}`;
      el.querySelector('#jg-o').innerHTML = readout([['Raw agreement', pct(agree)], ["Cohen's kappa", kappa.toFixed(2), kappa > .6], ['Bad outputs caught', pct(tn / Math.max(1, fp + tn))], ['Reported pass rate off by', ((pj - ph) * 100).toFixed(1) + ' pts']]);
    }
    draw();
  }

  /* ---------- Plate 3: regression suite (real) ---------- */
  const GOLD = [['I was charged twice this month', 'billing'], ['Refund still hasn’t arrived', 'billing'], ['App crashes when I open settings', 'bug'], ['The export button does nothing', 'bug'], ['Can’t log in after resetting my password', 'account'], ['Please delete my account', 'account'], ['Where is my package?', 'shipping'], ['Delivery was left at the wrong address', 'shipping'], ['Is there a charge for express delivery?', 'shipping'], ['My card was declined at checkout', 'billing'], ['Login page shows an error 500', 'bug'], ['Change the email on my account', 'account']];
  const VER = [
    ['v1', 'First version', [['billing', ['charged', 'refund', 'invoice']], ['bug', ['crash', 'error', 'broken']], ['account', ['password', 'login', 'account']], ['shipping', ['package', 'delivery']]]],
    ['v2', 'Complaint: declined cards go to “other”. Added card, declined, charge to billing.', [['billing', ['charged', 'refund', 'invoice', 'card', 'declined', 'charge']], ['bug', ['crash', 'error', 'broken']], ['account', ['password', 'login', 'account']], ['shipping', ['package', 'delivery']]]],
    ['v3', 'Complaint: “does nothing” bugs go to “other”. Added nothing, not working to bug.', [['billing', ['charged', 'refund', 'invoice', 'card', 'declined', 'charge']], ['bug', ['crash', 'error', 'broken', 'nothing', 'not working']], ['account', ['password', 'login', 'account']], ['shipping', ['package', 'delivery']]]],
    ['v4', 'Suite caught v2’s regression. Check shipping rules before billing.', [['shipping', ['package', 'delivery']], ['billing', ['charged', 'refund', 'invoice', 'card', 'declined', 'charge']], ['bug', ['crash', 'error', 'broken', 'nothing', 'not working']], ['account', ['password', 'login', 'account']]]]];
  const route = (rules, t) => { const s = t.toLowerCase(); for (const [c, ks] of rules) if (ks.some(k => s.includes(k))) return c; return 'other'; };
  function regress(el) {
    let vi = 1;
    el.innerHTML = `<div class="ctrls" id="rg-v"></div><p id="rg-d" style="margin:0 0 10px;font:400 14.5px/1.5 var(--read)"></p><pre id="rg-r" style="margin:0 0 12px;white-space:pre-wrap;background:#111;color:#F2EFE6;padding:10px 12px;font:12px/1.5 var(--mono);border:2px solid var(--ink)"></pre><div class="tw"><table><thead><tr><th>Ticket</th><th>Expected</th>${VER.map(v => `<th style="text-align:center">${v[0]}</th>`).join('')}</tr></thead><tbody id="rg-t"></tbody></table></div><div id="rg-o"></div>`;
    el.querySelector('#rg-v').appendChild(seg(VER.map(v => v[0]), 'v2', (_, i) => { vi = i; draw(); }));
    function draw() {
      const R = VER.map(v => GOLD.map(([t]) => route(v[2], t)));
      el.querySelector('#rg-d').textContent = VER[vi][1];
      el.querySelector('#rg-r').textContent = VER[vi][2].map(([c, ks]) => `if text contains ${ks.map(k => '"' + k + '"').join(' | ')} → ${c}`).join('\n') + '\nelse → other';
      el.querySelector('#rg-t').innerHTML = GOLD.map(([t, exp], i) => `<tr><td>${esc(t)}</td><td><code>${exp}</code></td>${VER.map((v, j) => { const ok = R[j][i] === exp, nw = j > 0 && !ok && R[j - 1][i] === exp; return `<td style="text-align:center;font:700 13px var(--label);${j === vi ? (ok ? 'background:var(--t);color:var(--t-on)' : 'background:var(--ink);color:var(--paper)') : 'opacity:.55'}" title="${R[j][i]}">${ok ? '✓' : '✗ ' + R[j][i]}${nw && j === vi ? ' NEW' : ''}</td>`; }).join('')}</tr>`).join('');
      const pass = R[vi].filter((c, i) => c === GOLD[i][1]).length, newFail = vi ? R[vi].filter((c, i) => c !== GOLD[i][1] && R[vi - 1][i] === GOLD[i][1]).length : 0, newPass = vi ? R[vi].filter((c, i) => c === GOLD[i][1] && R[vi - 1][i] !== GOLD[i][1]).length : 0;
      el.querySelector('#rg-o').innerHTML = readout([['Passing', pass + ' of 12', pass === 12], ['Newly passing', newPass], ['Newly failing', newFail]]);
    }
    draw();
  }

  /* ---------- Plate 4: A/B test ---------- */
  function ab(el) {
    let pA = .4, lift = .02, n = 2000, seed = 3;
    el.innerHTML = `<div class="ctrls">${slider('ab-p', 'Version A acceptance rate', .1, .8, .01, pA)}</div><div class="ctrls">${slider('ab-l', 'True effect of B (points)', -.05, .1, .005, lift)}</div><div class="ctrls">${slider('ab-n', 'Users per arm', 200, 20000, 200, n)}</div><div class="ctrls"><button type="button" class="pbtn" id="ab-r">Run the test again</button></div><div id="ab-c"></div><div id="ab-o"></div>`;
    [['ab-p', v => pA = v], ['ab-l', v => lift = v], ['ab-n', v => n = v]].forEach(([id, f]) => { const e = el.querySelector('#' + id); e.addEventListener('input', () => { f(+e.value); draw(); }); });
    el.querySelector('#ab-r').addEventListener('click', () => { seed++; draw(); });
    function draw() {
      el.querySelector('#ab-p-v').textContent = pct(pA); el.querySelector('#ab-l-v').textContent = (lift >= 0 ? '+' : '') + (lift * 100).toFixed(1); el.querySelector('#ab-n-v').textContent = fmt(n);
      const r = rng(1000003 + seed * 99991), pB = clamp(pA + lift, .01, .99);
      const xa = Math.round(clamp(n * pA + gauss(r) * Math.sqrt(n * pA * (1 - pA)), 0, n)), xb = Math.round(clamp(n * pB + gauss(r) * Math.sqrt(n * pB * (1 - pB)), 0, n));
      const a = xa / n, b = xb / n, pp = (xa + xb) / (2 * n), se0 = Math.sqrt(pp * (1 - pp) * 2 / n), z = (b - a) / se0, p = 2 * (1 - Phi(Math.abs(z)));
      const se = Math.sqrt(a * (1 - a) / n + b * (1 - b) / n), lo = b - a - 1.96 * se, hi = b - a + 1.96 * se;
      const seT = Math.sqrt(pA * (1 - pA) / n + pB * (1 - pB) / n), power = lift === 0 ? .05 : 1 - Phi(1.96 - Math.abs(lift) / seT) + Phi(-1.96 - Math.abs(lift) / seT);
      const W = 560, H = 120, X = v => 40 + (v + .08) / .22 * (W - 60);
      el.querySelector('#ab-c').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Estimated difference with 95 percent confidence interval"><path d="M${X(0)} 10V${H - 24}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 4"/><path d="M40 ${H - 24}H${W - 20}" stroke="var(--ink)" stroke-width="2"/>${[-.05, 0, .05, .1].map(v => `<text x="${X(v)}" y="${H - 8}" text-anchor="middle" font-size="10" font-family="var(--label)" fill="var(--ink)">${v > 0 ? '+' : ''}${Math.round(v * 100)} pts</text>`).join('')}<path d="M${X(lo)} 50H${X(hi)}" stroke="var(--ink)" stroke-width="4"/><path d="M${X(lo)} 40v20M${X(hi)} 40v20" stroke="var(--ink)" stroke-width="3"/><circle cx="${X(b - a)}" cy="50" r="8" fill="var(--t)" stroke="var(--ink)" stroke-width="2.5"/><path d="M${X(lift)} 72v12" stroke="var(--ink)" stroke-width="3"/><text x="${X(lift)}" y="96" text-anchor="middle" font-size="10" font-family="var(--label)" fill="var(--ink)">TRUE</text></svg><div class="hint">Dot: measured difference B − A, with its 95% confidence interval. Dashed line: no difference.</div>`;
      el.querySelector('#ab-o').innerHTML = readout([['A accepted', pct(a, 1)], ['B accepted', pct(b, 1)], ['p-value', p < .001 ? '< 0.001' : p.toFixed(3), p < .05], ['Power at this size', pct(power)]]);
    }
    draw();
  }

  return SMK.plates({ cover, errors, judge, regress, ab });
})();
