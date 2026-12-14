window.SM_PLATES = (() => {
  const { esc, fmt, rng, gauss, clamp, seg, bars, readout, slider, col, canvas } = SMK;
  const sig = z => 1 / (1 + Math.exp(-z));
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

  /* draw a probability field and points on a canvas over [0,1]^2 */
  function field(cv, probAt, pts, A, B, K, res = 48) {
    const { x, w, h } = cv; x.clearRect(0, 0, w, h);
    const cw = w / res, ch = h / res;
    for (let i = 0; i < res; i++) for (let j = 0; j < res; j++) { const p = probAt((i + .5) / res, 1 - (j + .5) / res); x.fillStyle = rgba(mix(A, B, p), .32); x.fillRect(i * cw, j * ch, cw + .5, ch + .5); }
    pts.forEach(([px, py, c]) => { x.beginPath(); x.arc(px * w, (1 - py) * h, 4.5, 0, 7); x.fillStyle = rgba(c ? B : A, 1); x.fill(); x.lineWidth = 1.5; x.strokeStyle = rgba(K, 1); x.stroke(); });
  }

  /* ---------- a tiny 2-layer network, shared by the cover and Plate 8 ---------- */
  function makeNet(H, seed) {
    const r = rng(seed); const n = () => (r() - .5) * 2;
    return { H, W1: Array.from({ length: H }, () => [n() * 2, n() * 2]), b1: Array.from({ length: H }, () => n()), W2: Array.from({ length: H }, () => n()), b2: 0 };
  }
  function fwd(N, a, b) { const h = N.W1.map((w, i) => Math.tanh(w[0] * a + w[1] * b + N.b1[i])); return [sig(h.reduce((s, v, i) => s + v * N.W2[i], N.b2)), h]; }
  function step(N, pts, lr) {
    const gW1 = N.W1.map(() => [0, 0]), gb1 = N.b1.map(() => 0), gW2 = N.W2.map(() => 0); let gb2 = 0, loss = 0;
    for (const [x0, y0, c] of pts) {
      const a = (x0 - .5) * 4, b = (y0 - .5) * 4, [p, h] = fwd(N, a, b), d = p - c;
      loss += -(c * Math.log(p + 1e-9) + (1 - c) * Math.log(1 - p + 1e-9)); gb2 += d;
      for (let i = 0; i < N.H; i++) { gW2[i] += d * h[i]; const dh = d * N.W2[i] * (1 - h[i] * h[i]); gW1[i][0] += dh * a; gW1[i][1] += dh * b; gb1[i] += dh; }
    }
    const m = pts.length;
    for (let i = 0; i < N.H; i++) { N.W2[i] -= lr * gW2[i] / m; N.W1[i][0] -= lr * gW1[i][0] / m; N.W1[i][1] -= lr * gW1[i][1] / m; N.b1[i] -= lr * gb1[i] / m; }
    N.b2 -= lr * gb2 / m; return loss / m;
  }
  function dataset(kind, n, seed) {
    const r = rng(seed), pts = [];
    for (let i = 0; i < n; i++) {
      if (kind === 'Ring') { const c = i % 2, rad = c ? .32 + r() * .1 : r() * .17, t = r() * 6.283; pts.push([.5 + rad * Math.cos(t), .5 + rad * Math.sin(t), c]); }
      else if (kind === 'XOR') { const qx = r() < .5, qy = r() < .5; pts.push([(qx ? .72 : .28) + gauss(r) * .09, (qy ? .72 : .28) + gauss(r) * .09, qx !== qy ? 1 : 0]); }
      else if (kind === 'Spiral') { const c = i % 2, t = r() * 3.2 + .3, rad = t / 3.6 * .45; const a = t * 2.1 + c * Math.PI; pts.push([.5 + rad * Math.cos(a) + gauss(r) * .015, .5 + rad * Math.sin(a) + gauss(r) * .015, c]); }
      else { const c = i % 2; pts.push([(c ? .66 : .36) + gauss(r) * .1, (c ? .62 : .38) + gauss(r) * .1, c]); }
    }
    return pts;
  }

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    el.innerHTML = `<div id="mc-c"></div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:12px"><span class="lbl" id="mc-l"></span><button type="button" class="pbtn" id="mc-go">Train again</button></div>`;
    const cv = canvas(el.querySelector('#mc-c'), 420, 300, 'A neural network learning to separate a ring of points'), A = col(el, '--t'), B = col(el, '--p1'), K = col(el, '--ink');
    const pts = dataset('Ring', 160, 3); let N, it, tm;
    const draw = () => field(cv, (a, b) => fwd(N, (a - .5) * 4, (b - .5) * 4)[0], pts, A, B, K, 40);
    function run() { T.clear(tm); N = makeNet(6, 5); it = 0; draw(); tm = T.every(() => { let l; for (let k = 0; k < 15; k++) l = step(N, pts, .9); it += 15; draw(); el.querySelector('#mc-l').textContent = `Step ${it} · loss ${l.toFixed(3)}`; if (it >= 900) T.clear(tm); }, 40); }
    el.querySelector('#mc-go').addEventListener('click', run); run();
  }

  /* ---------- Plate 1: linear regression ---------- */
  function linreg(el, root, T) {
    const r = rng(4), P = Array.from({ length: 40 }, () => { const x = r() * 10; return [x, 2.1 * x + 3 + gauss(r) * 3]; });
    let w, b, lr = .01, hist, tm;
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="lr-t">Train 60 steps</button><button type="button" class="pbtn" id="lr-s">One step</button><button type="button" class="pbtn" id="lr-r">Reset</button>${slider('lr-lr', 'Learning rate', .002, .04, .002, lr)}</div>
      <div class="split" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)"><svg id="lr-p" viewBox="0 0 420 280" style="width:100%;border:2px solid var(--ink);background:var(--paper)"></svg><div><div class="lbl" style="margin-bottom:6px">Mean squared error by step</div><svg id="lr-l" viewBox="0 0 300 150" style="width:100%;border:2px solid var(--ink);background:var(--paper)"></svg><div id="lr-r2"></div><p class="say" id="lr-say"></p></div></div>`;
    const mse = () => P.reduce((s, [x, y]) => s + (w * x + b - y) ** 2, 0) / P.length;
    const reset = () => { T.clear(tm); w = 0; b = 0; hist = [mse()]; draw(); };
    function one() { let dw = 0, db = 0; P.forEach(([x, y]) => { const e = w * x + b - y; dw += 2 * e * x; db += 2 * e; }); w -= lr * dw / P.length; b -= lr * db / P.length; const m = mse(); hist.push(isFinite(m) ? m : 1e9); }
    function draw() {
      const X = x => 20 + x / 10 * 390, Y = y => 260 - (y + 5) / 35 * 250, m = mse();
      el.querySelector('#lr-p').innerHTML = `<path d="M20 260H410M20 10V260" stroke="var(--rule)"/>${P.map(([x, y]) => `<line x1="${X(x)}" y1="${Y(y)}" x2="${X(x)}" y2="${Y(clamp(w * x + b, -20, 60))}" stroke="var(--rule)"/><circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="var(--t)" stroke="var(--ink)" stroke-width="1.5"/>`).join('')}<line x1="${X(0)}" y1="${Y(clamp(b, -50, 90))}" x2="${X(10)}" y2="${Y(clamp(w * 10 + b, -50, 90))}" stroke="var(--ink)" stroke-width="3"/>`;
      const mx = Math.max(...hist.slice(0, 1).concat(10)), L = hist.slice(-120);
      el.querySelector('#lr-l').innerHTML = `<path d="${L.map((v, i) => `${i ? 'L' : 'M'}${(i / Math.max(1, L.length - 1) * 290 + 5).toFixed(1)} ${(145 - clamp(v / mx, 0, 1.05) * 135).toFixed(1)}`).join('')}" fill="none" stroke="var(--t)" stroke-width="3"/>`;
      el.querySelector('#lr-r2').innerHTML = readout([['Slope w', isFinite(w) ? w.toFixed(2) : '∞'], ['Intercept b', isFinite(b) ? b.toFixed(2) : '∞'], ['MSE', isFinite(m) && m < 1e6 ? m.toFixed(1) : 'exploded', true]]);
      el.querySelector('#lr-say').textContent = !isFinite(m) || m > 5000 ? 'The learning rate is too large: each step overshoots further than the last and the error explodes. Lower it and reset.' : hist.length < 3 ? 'Press train. The line starts flat at zero.' : m < 10.5 ? 'Converged: the line sits close to the true slope of 2.1 and intercept of 3. The remaining error is noise.' : 'Each step tilts and lifts the line towards lower error.';
      el.querySelector('#lr-lr-v').textContent = lr.toFixed(3);
    }
    el.querySelector('#lr-t').addEventListener('click', () => { T.clear(tm); let k = 0; tm = T.every(() => { one(); draw(); if (++k >= 60) T.clear(tm); }, 35); });
    el.querySelector('#lr-s').addEventListener('click', () => { one(); draw(); });
    el.querySelector('#lr-r').addEventListener('click', reset);
    el.querySelector('#lr-lr').addEventListener('input', e => { lr = +e.target.value; draw(); });
    reset();
  }

  /* ---------- Plate 2: logistic regression ---------- */
  function logreg(el, root, T) {
    const pts = dataset('Blobs', 120, 8); let w = [0, 0], b = 0, th = .5, tm, steps = 0;
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="lg-t">Train</button><button type="button" class="pbtn" id="lg-r">Reset</button>${slider('lg-th', 'Threshold', .05, .95, .05, th)}</div><div class="split" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)"><div id="lg-c"></div><div><div id="lg-r2"></div><p class="say" id="lg-say"></p></div></div>`;
    const cv = canvas(el.querySelector('#lg-c'), 420, 320, 'Two classes of points and a learned straight boundary'), A = col(el, '--t'), B = col(el, '--p1'), K = col(el, '--ink');
    const pr = (x, y) => sig(w[0] * (x - .5) * 6 + w[1] * (y - .5) * 6 + b);
    function trainStep() { let g0 = 0, g1 = 0, gb = 0; pts.forEach(([x, y, c]) => { const d = pr(x, y) - c; g0 += d * (x - .5) * 6; g1 += d * (y - .5) * 6; gb += d; }); w[0] -= .5 * g0 / pts.length; w[1] -= .5 * g1 / pts.length; b -= .5 * gb / pts.length; steps++; }
    function draw() {
      field(cv, pr, pts, A, B, K);
      const { x, w: W, h: H } = cv; x.strokeStyle = rgba(K, 1); x.lineWidth = 3; x.beginPath();
      if (Math.abs(w[1]) > 1e-6) { const z = Math.log(th / (1 - th)); const yAt = xx => .5 + (z - b - w[0] * (xx - .5) * 6) / (w[1] * 6); x.moveTo(0, (1 - yAt(0)) * H); x.lineTo(W, (1 - yAt(1)) * H); x.stroke(); }
      let tp = 0, fp = 0, fn = 0, tn = 0; pts.forEach(([a, bb, c]) => { const yes = pr(a, bb) >= th; if (yes && c) tp++; else if (yes) fp++; else if (c) fn++; else tn++; });
      el.querySelector('#lg-r2').innerHTML = readout([['Steps', steps], ['Accuracy', ((tp + tn) / pts.length * 100).toFixed(0) + '%', true], ['Flagged as the light class', tp + fp]]);
      el.querySelector('#lg-say').innerHTML = steps === 0 ? 'Untrained: every point gets probability 0.5. Press train.' : `The boundary is the line where the probability equals the threshold. Moving the threshold slides the line without changing the model: lower it to catch more of the light class at the cost of more mistakes on the dark one.`;
      el.querySelector('#lg-th-v').textContent = th.toFixed(2);
    }
    el.querySelector('#lg-t').addEventListener('click', () => { T.clear(tm); let k = 0; tm = T.every(() => { for (let i = 0; i < 5; i++) trainStep(); draw(); if (++k > 40) T.clear(tm); }, 40); });
    el.querySelector('#lg-r').addEventListener('click', () => { T.clear(tm); w = [0, 0]; b = 0; steps = 0; draw(); });
    el.querySelector('#lg-th').addEventListener('input', e => { th = +e.target.value; draw(); });
    draw();
  }

  /* ---------- Plate 3: overfitting ---------- */
  function overfit(el) {
    const f = x => Math.sin(2.6 * x) + .3 * x, r = rng(12);
    const tr = Array.from({ length: 15 }, (_, i) => { const x = -1 + 2 * (i + r() * .8) / 15; return [x, f(x) + gauss(r) * .22]; });
    const va = Array.from({ length: 60 }, () => { const x = -1 + 2 * r(); return [x, f(x) + gauss(r) * .22]; });
    function fit(d) {
      const n = d + 1, A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
      tr.forEach(([x, y]) => { const p = Array.from({ length: n }, (_, i) => x ** i); for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] += p[i] * p[j]; A[i][n] += p[i] * y; } });
      for (let i = 0; i < n; i++) A[i][i] += 1e-9;
      for (let c = 0; c < n; c++) { let m = c; for (let i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[m][c])) m = i; [A[c], A[m]] = [A[m], A[c]]; for (let i = 0; i < n; i++) if (i !== c) { const k = A[i][c] / A[c][c]; for (let j = c; j <= n; j++) A[i][j] -= k * A[c][j]; } }
      const co = A.map((row, i) => row[n] / row[i]); return x => co.reduce((s, c, i) => s + c * x ** i, 0);
    }
    const err = (g, D) => D.reduce((s, [x, y]) => s + (g(x) - y) ** 2, 0) / D.length;
    const ALL = Array.from({ length: 13 }, (_, d) => { const g = fit(d); return { g, t: err(g, tr), v: err(g, va) }; });
    let d = 1;
    el.innerHTML = `<div class="ctrls">${slider('of-d', 'Polynomial degree', 0, 12, 1, d)}</div><div class="split" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)"><svg id="of-p" viewBox="0 0 420 280" style="width:100%;border:2px solid var(--ink);background:var(--paper)"></svg><div><div class="lbl" style="margin-bottom:6px">Error by degree (log scale)</div><svg id="of-e" viewBox="0 0 300 170" style="width:100%;border:2px solid var(--ink);background:var(--paper)"></svg><p class="hint"><i class="sw k"></i>Training error <i class="sw t" style="margin-left:10px"></i>Validation error</p><div id="of-r"></div><p class="say" id="of-say"></p></div></div>`;
    function draw() {
      const { g, t, v } = ALL[d], X = x => 210 + x * 200, Y = y => 140 - y * 80;
      let path = ''; for (let i = 0; i <= 200; i++) { const x = -1 + i / 100; path += `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${clamp(Y(g(x)), -20, 300).toFixed(1)}`; }
      let truth = ''; for (let i = 0; i <= 100; i++) { const x = -1 + i / 50; truth += `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`; }
      el.querySelector('#of-p').innerHTML = `<path d="${truth}" fill="none" stroke="var(--ink2)" stroke-dasharray="4 5" stroke-width="1.5"/>${va.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="2.5" fill="var(--rule)"/>`).join('')}<path d="${path}" fill="none" stroke="var(--ink)" stroke-width="3"/>${tr.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="var(--t)" stroke="var(--ink)" stroke-width="1.5"/>`).join('')}`;
      const lx = i => 15 + i / 12 * 275, ly = e => 160 - (Math.log10(clamp(e, 1e-4, 10)) + 4) / 5 * 150;
      el.querySelector('#of-e').innerHTML = `<path d="${ALL.map((a, i) => `${i ? 'L' : 'M'}${lx(i)} ${ly(a.t)}`).join('')}" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="${ALL.map((a, i) => `${i ? 'L' : 'M'}${lx(i)} ${ly(a.v)}`).join('')}" fill="none" stroke="var(--t)" stroke-width="3"/><line x1="${lx(d)}" y1="5" x2="${lx(d)}" y2="165" stroke="var(--ink)" stroke-dasharray="3 4"/>`;
      el.querySelector('#of-r').innerHTML = readout([['Training error', t.toFixed(3)], ['Validation error', v > 99 ? '>99' : v.toFixed(3), true]]);
      el.querySelector('#of-say').textContent = d <= 1 ? 'Underfitting: a line can\'t follow the curve, so both errors are high.' : d <= 5 ? 'About right: the curve follows the trend and validation error is near its lowest.' : 'Overfitting: the curve bends to hit the training points, noise included. Training error keeps falling; validation error climbs.';
      el.querySelector('#of-d-v').textContent = d;
    }
    el.querySelector('#of-d').addEventListener('input', e => { d = +e.target.value; draw(); }); draw();
  }

  /* ---------- Plate 4: metrics ---------- */
  function metrics(el) {
    const r = rng(31), neg = Array.from({ length: 950 }, () => clamp(.3 + gauss(r) * .13, 0, 1)), pos = Array.from({ length: 50 }, () => clamp(.66 + gauss(r) * .15, 0, 1));
    const cnt = t => { const tp = pos.filter(s => s >= t).length, fp = neg.filter(s => s >= t).length; return { tp, fp, fn: 50 - tp, tn: 950 - fp }; };
    const roc = Array.from({ length: 101 }, (_, i) => { const c = cnt(1 - i / 100); return [c.fp / 950, c.tp / 50]; });
    let auc = 0; for (let i = 1; i < roc.length; i++) auc += (roc[i][0] - roc[i - 1][0]) * (roc[i][1] + roc[i - 1][1]) / 2;
    let t = .5;
    el.innerHTML = `<div class="ctrls">${slider('mt-t', 'Flag payments scoring at least', .05, .95, .01, t)}</div><div class="split"><div><div id="mt-h"></div><div id="mt-m" style="margin-top:12px"></div></div><div><div class="lbl" style="margin-bottom:6px">ROC curve · AUC ${auc.toFixed(3)}</div><svg id="mt-roc" viewBox="0 0 220 220" style="width:100%;max-width:260px;border:2px solid var(--ink);background:var(--paper)"></svg><div id="mt-r"></div></div></div><p class="say" id="mt-say"></p>`;
    function draw() {
      const c = cnt(t), P = c.tp + c.fp ? c.tp / (c.tp + c.fp) : 0, R = c.tp / 50, F = P + R ? 2 * P * R / (P + R) : 0, acc = (c.tp + c.tn) / 1000;
      const bins = 40, hn = new Array(bins).fill(0), hp = new Array(bins).fill(0); neg.forEach(s => hn[Math.min(bins - 1, Math.floor(s * bins))]++); pos.forEach(s => hp[Math.min(bins - 1, Math.floor(s * bins))]++);
      const mx = Math.max(...hn), bw = 400 / bins;
      el.querySelector('#mt-h').innerHTML = `<svg viewBox="0 0 400 130" style="width:100%;border:2px solid var(--ink);background:var(--paper)">${hn.map((v, i) => `<rect x="${i * bw}" y="${110 - v / mx * 100}" width="${bw - 1}" height="${v / mx * 100}" fill="var(--rule)"/>`).join('')}${hp.map((v, i) => `<rect x="${i * bw}" y="${110 - v / mx * 100 * 6}" width="${bw - 1}" height="${v / mx * 100 * 6}" fill="var(--t)" stroke="var(--ink)"/>`).join('')}<line x1="${t * 400}" y1="0" x2="${t * 400}" y2="120" stroke="var(--ink)" stroke-width="3"/><text x="${t * 400 + 4}" y="12" font-size="10" font-family="var(--label)" fill="var(--ink)">FLAG →</text></svg><p class="hint"><i class="sw t"></i>Fraud (height ×6) <span style="display:inline-block;width:.85em;height:.85em;background:var(--rule);margin:0 .4em 0 10px;vertical-align:-.08em"></span>Legitimate</p>`;
      const cell = (l, v, hi) => `<div style="border:2px solid var(--ink);padding:10px;background:${hi ? 'var(--t)' : 'var(--paper)'};color:${hi ? 'var(--t-on)' : 'var(--ink)'}"><span class="lbl">${l}</span><b style="display:block;font:700 26px var(--disp)">${v}</b></div>`;
      el.querySelector('#mt-m').innerHTML = `<div style="display:grid;grid-template-columns:auto 1fr 1fr;gap:4px;align-items:stretch"><span></span><span class="lbl">Actually fraud</span><span class="lbl">Actually fine</span><span class="lbl" style="align-self:center">Flagged</span>${cell('True positive', c.tp, 1)}${cell('False alarm', c.fp)}<span class="lbl" style="align-self:center">Not flagged</span>${cell('Missed', c.fn)}${cell('True negative', c.tn)}</div>`;
      const X = v => 10 + v * 200, Y = v => 210 - v * 200, k = Math.round((1 - t) * 100);
      el.querySelector('#mt-roc').innerHTML = `<path d="M10 210L210 10" stroke="var(--rule)" stroke-dasharray="4 4"/><path d="${roc.map(([a, b], i) => `${i ? 'L' : 'M'}${X(a)} ${Y(b)}`).join('')}" fill="none" stroke="var(--ink)" stroke-width="2.5"/><circle cx="${X(roc[k][0])}" cy="${Y(roc[k][1])}" r="7" fill="var(--t)" stroke="var(--ink)" stroke-width="2"/>`;
      el.querySelector('#mt-r').innerHTML = readout([['Precision', P.toFixed(2)], ['Recall', R.toFixed(2)], ['F1', F.toFixed(2), true], ['Accuracy', (acc * 100).toFixed(1) + '%']]);
      el.querySelector('#mt-say').textContent = t > .8 ? 'A high bar: few false alarms (high precision), but most fraud slips through (low recall). Accuracy still looks excellent, which is the trap.' : t < .4 ? 'A low bar: nearly all fraud is caught, but legitimate payments are flagged by the dozen. Precision collapses.' : 'Somewhere in the middle, F1 peaks. Where to sit depends on what a miss costs compared with a false alarm.';
      el.querySelector('#mt-t-v').textContent = t.toFixed(2);
    }
    el.querySelector('#mt-t').addEventListener('input', e => { t = +e.target.value; draw(); }); draw();
  }

  /* ---------- Plate 5: decision tree ---------- */
  function tree(el) {
    const gen = (n, s) => { const r = rng(s); return Array.from({ length: n }, () => { const x = r(), y = r(); let c = (x - .5) * (y - .5) > 0 ? 1 : 0; if (Math.hypot(x - .5, y - .5) < .14) c = 1 - c; if (r() < .08) c = 1 - c; return [x, y, c]; }); };
    const tr = gen(220, 41), te = gen(500, 77);
    const gini = a => { if (!a.length) return 0; const p = a.filter(q => q[2]).length / a.length; return 2 * p * (1 - p); };
    function grow(D, depth) {
      const p = D.filter(q => q[2]).length / (D.length || 1);
      if (depth === 0 || D.length < 4 || p === 0 || p === 1) return { leaf: true, p };
      let best = null;
      for (const ax of [0, 1]) { const vs = [...new Set(D.map(q => +q[ax].toFixed(2)))].sort((a, b) => a - b); for (let i = 1; i < vs.length; i++) { const t = (vs[i - 1] + vs[i]) / 2, L = D.filter(q => q[ax] < t), R = D.filter(q => q[ax] >= t); const g = (L.length * gini(L) + R.length * gini(R)) / D.length; if (!best || g < best.g) best = { ax, t, g, L, R }; } }
      if (!best || best.g >= gini(D) - 1e-9) return { leaf: true, p };
      return { ax: best.ax, t: best.t, l: grow(best.L, depth - 1), r: grow(best.R, depth - 1) };
    }
    const pred = (n, x, y) => n.leaf ? n.p : pred([x, y][n.ax] < n.t ? n.l : n.r, x, y);
    const leaves = n => n.leaf ? 1 : leaves(n.l) + leaves(n.r);
    const TREES = Array.from({ length: 9 }, (_, d) => grow(tr, d));
    let d = 3;
    el.innerHTML = `<div class="ctrls">${slider('tr-d', 'Maximum depth', 0, 8, 1, d)}</div><div class="split" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)"><div id="tr-c"></div><div><div id="tr-r"></div><div class="lbl" style="margin:14px 0 6px">Accuracy by depth</div><div id="tr-b"></div><p class="say" id="tr-say"></p></div></div>`;
    const cv = canvas(el.querySelector('#tr-c'), 420, 320, 'Decision tree regions over two-class data'), A = col(el, '--t'), B = col(el, '--p1'), K = col(el, '--ink');
    const acc = (n, D) => D.filter(([x, y, c]) => (pred(n, x, y) >= .5 ? 1 : 0) === c).length / D.length;
    function draw() {
      const n = TREES[d]; field(cv, (x, y) => pred(n, x, y) >= .5 ? 1 : 0, tr, A, B, K, 80);
      el.querySelector('#tr-r').innerHTML = readout([['Leaves', leaves(n)], ['Training accuracy', (acc(n, tr) * 100).toFixed(0) + '%'], ['Fresh-data accuracy', (acc(n, te) * 100).toFixed(0) + '%', true]]);
      el.querySelector('#tr-b').innerHTML = bars(TREES.map((t, i) => [`Depth ${i}`, acc(t, te) * 100, i === d]), 100, 0);
      el.querySelector('#tr-say').textContent = d < 2 ? 'Too shallow: a couple of straight cuts can\'t capture the checkerboard.' : d <= 4 ? 'Each split is a horizontal or vertical cut. A few levels capture the pattern.' : 'Deeper trees carve tiny boxes around individual noisy points. Training accuracy keeps rising; fresh-data accuracy stalls or drops.';
      el.querySelector('#tr-d-v').textContent = d;
    }
    el.querySelector('#tr-d').addEventListener('input', e => { d = +e.target.value; draw(); }); draw();
  }

  /* ---------- Plate 6: k-means ---------- */
  function kmeans(el) {
    const r0 = rng(5), C0 = [[.25, .3], [.72, .25], [.3, .75], [.75, .72]];
    const P = Array.from({ length: 150 }, (_, i) => { const c = C0[i % 4]; return [clamp(c[0] + gauss(r0) * .07, .02, .98), clamp(c[1] + gauss(r0) * .07, .02, .98)]; });
    let k = 4, seed = 2, cen, asg, phase, it;
    const COLS = ['var(--t)', 'var(--p1)', 'var(--p2)', 'var(--yellow)', 'var(--pink)', 'var(--mint)', 'var(--cyan)'];
    el.innerHTML = `<div class="ctrls">${slider('km-k', 'k', 2, 7, 1, k)}<button type="button" class="pbtn go" id="km-s">Next step</button><button type="button" class="pbtn" id="km-run">Run to the end</button><button type="button" class="pbtn" id="km-n">New random start</button></div><div class="split" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)"><svg id="km-p" viewBox="0 0 400 320" style="width:100%;border:2px solid var(--ink);background:var(--paper)"></svg><div><div id="km-r"></div><p class="say" id="km-say"></p></div></div>`;
    function reset() { const r = rng(seed); cen = Array.from({ length: k }, () => [.1 + r() * .8, .1 + r() * .8]); asg = P.map(() => -1); phase = 'assign'; it = 0; draw(); }
    function stepK() {
      if (phase === 'assign') { const old = asg.join(); asg = P.map(([x, y]) => { let b = 0, bd = 9; cen.forEach(([a, c], i) => { const dd = (x - a) ** 2 + (y - c) ** 2; if (dd < bd) { bd = dd; b = i; } }); return b; }); phase = old === asg.join() && it > 0 ? 'done' : 'update'; }
      else if (phase === 'update') { cen = cen.map((c, i) => { const m = P.filter((_, j) => asg[j] === i); return m.length ? [m.reduce((s, p) => s + p[0], 0) / m.length, m.reduce((s, p) => s + p[1], 0) / m.length] : c; }); phase = 'assign'; it++; }
      draw();
    }
    function draw() {
      const X = v => v * 400, Y = v => 320 - v * 320;
      el.querySelector('#km-p').innerHTML = P.map(([x, y], i) => `<circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="${asg[i] < 0 ? 'var(--rule)' : COLS[asg[i]]}" stroke="var(--ink)" stroke-width="1"/>`).join('') + cen.map(([x, y], i) => `<g><rect x="${X(x) - 9}" y="${Y(y) - 9}" width="18" height="18" fill="${COLS[i]}" stroke="var(--ink)" stroke-width="3" transform="rotate(45 ${X(x)} ${Y(y)})"/></g>`).join('');
      const inertia = asg[0] < 0 ? null : P.reduce((s, [x, y], i) => s + (x - cen[asg[i]][0]) ** 2 + (y - cen[asg[i]][1]) ** 2, 0);
      el.querySelector('#km-r').innerHTML = readout([['Iterations', it], ['Within-cluster spread', inertia === null ? '—' : inertia.toFixed(2), true]]);
      el.querySelector('#km-say').textContent = phase === 'done' ? `Converged: assignments stopped changing. ${k === 4 ? 'With k = 4 it finds the four blobs (usually; try a few random starts).' : k < 4 ? 'Too few centres: separate blobs get merged.' : 'Too many centres: real blobs get split. k-means always returns k groups, whether or not they are real.'}` : phase === 'assign' ? (it === 0 && asg[0] < 0 ? 'Centres placed at random. Next: assign each point to its nearest centre.' : 'Next: reassign points to the nearest centre.') : 'Next: move each centre to the middle of its points.';
      el.querySelector('#km-k-v').textContent = k;
    }
    el.querySelector('#km-k').addEventListener('input', e => { k = +e.target.value; reset(); });
    el.querySelector('#km-s').addEventListener('click', () => { if (phase !== 'done') stepK(); });
    el.querySelector('#km-run').addEventListener('click', () => { let g = 0; while (phase !== 'done' && g++ < 100) stepK(); });
    el.querySelector('#km-n').addEventListener('click', () => { seed += 7; reset(); });
    reset();
  }

  /* ---------- Plate 7: Q-learning ---------- */
  function rl(el) {
    const W = 6, H = 5, START = [0, 4], GOAL = [5, 0], PITS = ['2,1', '3,1', '2,3', '4,3'], A = [[0, -1], [1, 0], [0, 1], [-1, 0]], ARW = ['↑', '→', '↓', '←'];
    let Q, eps = .2, eps0, r, hist;
    const reset = () => { Q = {}; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) Q[x + ',' + y] = [0, 0, 0, 0]; eps0 = 0; r = rng(13); hist = []; draw(); };
    function episode() {
      let [x, y] = START, steps = 0, res = 'timeout';
      while (steps < 60) {
        const s = x + ',' + y, a = r() < eps ? Math.floor(r() * 4) : Q[s].indexOf(Math.max(...Q[s]));
        const nx = clamp(x + A[a][0], 0, W - 1), ny = clamp(y + A[a][1], 0, H - 1), ns = nx + ',' + ny;
        let rew = -.1, done = false;
        if (nx === GOAL[0] && ny === GOAL[1]) { rew = 10; done = true; res = 'goal'; } else if (PITS.includes(ns)) { rew = -10; done = true; res = 'pit'; }
        Q[s][a] += .5 * (rew + (done ? 0 : .95 * Math.max(...Q[ns])) - Q[s][a]);
        x = nx; y = ny; steps++; if (done) break;
      }
      eps0++; hist.push([res, steps]);
    }
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="rl-1">Train 10 episodes</button><button type="button" class="pbtn" id="rl-2">Train 200</button><button type="button" class="pbtn" id="rl-r">Reset</button>${slider('rl-e', 'Exploration (epsilon)', 0, .6, .05, eps)}</div><div class="split" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)"><div id="rl-g" style="display:grid;grid-template-columns:repeat(${W},1fr);gap:3px"></div><div><div id="rl-rd"></div><p class="say" id="rl-say"></p></div></div>`;
    function greedyPath() { let [x, y] = START; const seen = new Set(), path = []; for (let i = 0; i < 30; i++) { const s = x + ',' + y; if (seen.has(s)) break; seen.add(s); path.push(s); if (x === GOAL[0] && y === GOAL[1]) break; if (PITS.includes(s)) break; const a = Q[s].indexOf(Math.max(...Q[s])); x = clamp(x + A[a][0], 0, W - 1); y = clamp(y + A[a][1], 0, H - 1); } return path; }
    function draw() {
      const path = greedyPath(), mx = Math.max(.01, ...Object.values(Q).map(q => Math.max(...q)));
      let html = ''; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const s = x + ',' + y, isG = x === GOAL[0] && y === GOAL[1], isP = PITS.includes(s), isS = x === START[0] && y === START[1], v = Math.max(...Q[s]), a = Q[s].indexOf(v), on = path.includes(s);
        html += `<div style="aspect-ratio:1;border:2px solid var(--ink);display:grid;place-items:center;font:700 clamp(14px,2vw,22px)/1 var(--disp);background:${isG ? 'var(--t)' : isP ? 'var(--ink)' : `color-mix(in oklab,var(--t) ${Math.round(clamp(v / mx, 0, 1) * 45)}%,var(--paper))`};color:${isG ? 'var(--t-on)' : isP ? 'var(--paper)' : 'var(--ink)'};${on && !isG ? 'box-shadow:inset 0 0 0 3px var(--p2)' : ''}">${isG ? 'GOAL' : isP ? 'PIT' : (eps0 ? ARW[a] : '·')}${isS ? '<small class="lbl" style="font-size:9px;display:block">start</small>' : ''}</div>`;
      }
      el.querySelector('#rl-g').innerHTML = html;
      const last = hist.slice(-20), succ = last.filter(h => h[0] === 'goal').length;
      el.querySelector('#rl-rd').innerHTML = readout([['Episodes', eps0], ['Reached goal, last 20', last.length ? succ + ' / ' + last.length : '—', true], ['Average steps, last 20', last.length ? (last.reduce((s, h) => s + h[1], 0) / last.length).toFixed(1) : '—']]);
      el.querySelector('#rl-say').textContent = eps0 === 0 ? 'Nothing learned yet. Each episode the agent wanders from the start, and rewards slowly flow back through its value estimates.' : eps === 0 && succ < last.length / 2 ? 'With no exploration the agent repeats whatever it currently believes, and can get stuck with a poor route it never questions.' : 'The highlighted squares show the route the agent would take now if it always chose its best-known action. Shading shows how valuable each square looks.';
      el.querySelector('#rl-e-v').textContent = eps.toFixed(2);
    }
    el.querySelector('#rl-1').addEventListener('click', () => { for (let i = 0; i < 10; i++) episode(); draw(); });
    el.querySelector('#rl-2').addEventListener('click', () => { for (let i = 0; i < 200; i++) episode(); draw(); });
    el.querySelector('#rl-r').addEventListener('click', reset);
    el.querySelector('#rl-e').addEventListener('input', e => { eps = +e.target.value; draw(); });
    reset();
  }

  /* ---------- Plate 8: neural network ---------- */
  function nn(el, root, T) {
    let kind = 'Ring', Hn = 4, pts, N, it, tm, loss = 0;
    el.innerHTML = `<div class="ctrls" id="nn-d"></div><div class="ctrls"><button type="button" class="pbtn go" id="nn-t">Train</button><button type="button" class="pbtn" id="nn-r">Reset weights</button>${slider('nn-h', 'Hidden neurons', 1, 10, 1, Hn)}</div><div class="split" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)"><div id="nn-c"></div><div><div id="nn-rd"></div><div class="lbl" style="margin:12px 0 6px">The network</div><svg id="nn-g" viewBox="0 0 240 200" style="width:100%;max-width:300px"></svg><p class="say" id="nn-say"></p></div></div>`;
    el.querySelector('#nn-d').appendChild(seg(['Blobs', 'XOR', 'Ring', 'Spiral'], kind, v => { kind = v; reset(); }));
    const cv = canvas(el.querySelector('#nn-c'), 420, 320, 'A neural network decision boundary'), A = col(el, '--t'), B = col(el, '--p1'), K = col(el, '--ink');
    function reset() { T.clear(tm); pts = dataset(kind, kind === 'Spiral' ? 240 : 180, 6); N = makeNet(Hn, 9); it = 0; loss = 0; draw(); }
    function draw() {
      field(cv, (a, b) => fwd(N, (a - .5) * 4, (b - .5) * 4)[0], pts, A, B, K, 44);
      const acc = pts.filter(([a, b, c]) => (fwd(N, (a - .5) * 4, (b - .5) * 4)[0] >= .5 ? 1 : 0) === c).length / pts.length;
      el.querySelector('#nn-rd').innerHTML = readout([['Steps', it], ['Loss', it ? loss.toFixed(3) : '—'], ['Accuracy', (acc * 100).toFixed(0) + '%', true]]);
      const iy = [70, 130], hy = i => 20 + (i + .5) * 160 / Hn, mxw = Math.max(.1, ...N.W1.flat().map(Math.abs), ...N.W2.map(Math.abs));
      let g = ''; N.W1.forEach((w, i) => w.forEach((v, j) => { g += `<line x1="30" y1="${iy[j]}" x2="120" y2="${hy(i)}" stroke="${v > 0 ? 'var(--t)' : 'var(--ink)'}" stroke-width="${(.5 + Math.abs(v) / mxw * 4).toFixed(1)}" opacity=".85"/>`; }));
      N.W2.forEach((v, i) => { g += `<line x1="120" y1="${hy(i)}" x2="210" y2="100" stroke="${v > 0 ? 'var(--t)' : 'var(--ink)'}" stroke-width="${(.5 + Math.abs(v) / mxw * 4).toFixed(1)}" opacity=".85"/>`; });
      g += iy.map(y => `<circle cx="30" cy="${y}" r="9" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>`).join('') + N.W1.map((_, i) => `<circle cx="120" cy="${hy(i)}" r="8" fill="var(--p1)" stroke="var(--ink)" stroke-width="2.5"/>`).join('') + `<circle cx="210" cy="100" r="10" fill="var(--t)" stroke="var(--ink)" stroke-width="2.5"/>`;
      el.querySelector('#nn-g').innerHTML = g;
      el.querySelector('#nn-say').textContent = it === 0 ? 'Random starting weights. Press train: each step runs backpropagation over all the points.' : Hn === 1 && kind !== 'Blobs' ? 'One hidden neuron can only make one bend: not enough for this shape. Add neurons and reset.' : acc > .95 ? 'Solved. Line thickness shows weight size; coloured lines are positive weights, dark ones negative.' : 'Still learning. Harder shapes need more neurons and more steps.';
      el.querySelector('#nn-h-v').textContent = Hn;
    }
    el.querySelector('#nn-t').addEventListener('click', () => { T.clear(tm); let k = 0; tm = T.every(() => { for (let i = 0; i < 20; i++) loss = step(N, pts, kind === 'Spiral' ? 1.2 : .9); it += 20; draw(); if (++k >= 60) T.clear(tm); }, 30); });
    el.querySelector('#nn-r').addEventListener('click', reset);
    el.querySelector('#nn-h').addEventListener('input', e => { Hn = +e.target.value; reset(); });
    reset();
  }

  return SMK.plates({ cover, linreg, logreg, overfit, metrics, tree, kmeans, rl, nn });
})();
