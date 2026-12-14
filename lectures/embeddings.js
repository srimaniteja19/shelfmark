window.SM_PLATES = (() => {
  let stops = [];
  const D = {"products":["toothbrush","toothpaste","dental floss","mouthwash","electric toothbrush","coffee beans","coffee grinder","coffee filters","coffee mug","yoga mat","water bottle","resistance bands"],"carts":[[0,1,2,3],[1,2,3,4],[5,6],[5,7,8],[9,10,11],[0,1,2,3],[1,4],[5,6,7,8],[5,7],[9,10],[0,1,2,3],[1,2,3,4],[5,6],[5,7,8],[9,10],[0,1,3],[1,2,3,4],[5,6,7],[5,7],[9,10,11],[0,1,2],[1,2,3,4],[5,6,7,8],[5,7,8],[0,9,10],[0,1,3],[1,3,4],[5,6,7,8],[5,7,8],[9,10,11],[0,1,2,3],[1,2,4],[5,6,9],[5,7,8],[9,10,11],[0,1,3],[1,2,3,4],[5,6],[5,7,8],[9,10,11],[0,1,2],[1,2,3,4],[5,6,8],[5,7],[9,10],[0,1,2,3,6],[1,2,4],[4,5,6,7,8],[5,7,8],[9,10,11],[0,1,2,3],[1,4],[5,6],[5,7],[9,10,11],[0,1],[1,2,4],[5,6],[5,7],[9,10,11]],"mf":[[1.0,0.515,0.182,0.24,-0.449,-0.065,0.067,0.056,0.019,0.116,0.147,-0.136],[0.515,1.0,0.414,0.383,0.522,-0.14,0.04,0.145,-0.046,0.037,0.076,-0.159],[0.182,0.414,1.0,0.24,0.242,0.149,-0.058,-0.2,0.058,0.036,-0.016,-0.041],[0.24,0.383,0.24,1.0,0.128,0.028,0.03,-0.014,-0.041,-0.124,-0.116,0.261],[-0.449,0.522,0.242,0.128,1.0,-0.06,0.07,0.104,0.034,-0.008,0.007,0.037],[-0.065,-0.14,0.149,0.028,-0.06,1.0,0.378,0.655,0.21,0.117,-0.032,-0.033],[0.067,0.04,-0.058,0.03,0.07,0.378,1.0,-0.047,0.108,0.127,-0.037,-0.076],[0.056,0.145,-0.2,-0.014,0.104,0.655,-0.047,1.0,0.411,-0.017,0.026,-0.06],[0.019,-0.046,0.058,-0.041,0.034,0.21,0.108,0.411,1.0,-0.15,0.0,0.152],[0.116,0.037,0.036,-0.124,-0.008,0.117,0.127,-0.017,-0.15,1.0,0.96,0.731],[0.147,0.076,-0.016,-0.116,0.007,-0.032,-0.037,0.026,0.0,0.96,1.0,0.797],[-0.136,-0.159,-0.041,0.261,0.037,-0.033,-0.076,-0.06,0.152,0.731,0.797,1.0]],"text":[[1.0,0.5960000157356262,0.37299999594688416,0.46000000834465027,0.7239999771118164,0.2840000092983246,0.4449999928474426,0.2919999957084656,0.32600000500679016,0.13099999725818634,0.2529999911785126,-0.08900000154972076],[0.5960000157356262,1.0,0.3319999873638153,0.5889999866485596,0.44999998807907104,0.3499999940395355,0.33899998664855957,0.38600000739097595,0.29600000381469727,0.03799999877810478,0.38999998569488525,-0.07100000232458115],[0.37299999594688416,0.3319999873638153,1.0,0.3370000123977661,0.29899999499320984,0.1509999930858612,0.23999999463558197,0.2619999945163727,0.1850000023841858,0.2809999883174896,0.1679999977350235,0.0729999989271164],[0.46000000834465027,0.5889999866485596,0.3370000123977661,1.0,0.2639999985694885,0.11800000071525574,0.18700000643730164,0.19900000095367432,0.20600000023841858,0.09200000017881393,0.2669999897480011,-0.1080000028014183],[0.7239999771118164,0.44999998807907104,0.29899999499320984,0.2639999985694885,1.0,0.2930000126361847,0.4339999854564667,0.3869999945163727,0.25699999928474426,0.14000000059604645,0.4490000009536743,0.1860000044107437],[0.2840000092983246,0.3499999940395355,0.1509999930858612,0.11800000071525574,0.2930000126361847,1.0,0.8019999861717224,0.753000020980835,0.7770000100135803,0.12999999523162842,0.5889999866485596,0.1809999942779541],[0.4449999928474426,0.33899998664855957,0.23999999463558197,0.18700000643730164,0.4339999854564667,0.8019999861717224,1.0,0.7429999709129333,0.7960000038146973,0.25999999046325684,0.5189999938011169,0.1770000010728836],[0.2919999957084656,0.38600000739097595,0.2619999945163727,0.19900000095367432,0.3869999945163727,0.753000020980835,0.7429999709129333,1.0,0.7889999747276306,0.20999999344348907,0.6389999985694885,0.3019999861717224],[0.32600000500679016,0.29600000381469727,0.1850000023841858,0.20600000023841858,0.25699999928474426,0.7770000100135803,0.7960000038146973,0.7889999747276306,1.0,0.164000004529953,0.5720000267028809,0.125],[0.13099999725818634,0.03799999877810478,0.2809999883174896,0.09200000017881393,0.14000000059604645,0.12999999523162842,0.25999999046325684,0.20999999344348907,0.164000004529953,1.0,0.2329999953508377,0.20100000500679016],[0.2529999911785126,0.38999998569488525,0.1679999977350235,0.2669999897480011,0.4490000009536743,0.5889999866485596,0.5189999938011169,0.6389999985694885,0.5720000267028809,0.2329999953508377,1.0,0.3240000009536743],[-0.08900000154972076,-0.07100000232458115,0.0729999989271164,-0.1080000028014183,0.1860000044107437,0.1809999942779541,0.1770000010728836,0.3019999861717224,0.125,0.20100000500679016,0.3240000009536743,1.0]],"V8":[[0.423,0.579,-0.543,0.11,-0.541,-0.547,0.206,-0.547],[0.13,0.681,-0.014,-0.356,0.373,-0.32,-0.026,-0.913],[-0.065,0.309,-0.781,0.311,0.633,0.16,-0.51,-0.435],[1.009,0.229,0.03,0.009,0.601,-0.461,-0.237,0.014],[-0.285,0.127,0.529,-0.396,0.965,0.262,-0.067,-0.483],[0.038,0.251,-0.763,-0.414,0.412,0.308,0.568,0.683],[0.409,0.65,0.148,0.244,0.056,0.82,0.724,0.083],[-0.05,-0.146,-0.396,-0.911,0.21,-0.243,0.677,0.136],[0.27,-0.804,-0.431,-0.011,0.224,0.239,0.696,-0.477],[-0.509,0.366,0.028,0.57,0.251,-0.458,0.514,0.165],[-0.476,0.14,0.062,0.526,0.222,-0.579,0.516,-0.008],[-0.051,-0.206,0.167,0.583,0.475,-0.507,0.349,0.202]]};
  const P = D.products, NP = P.length;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const later = (f, ms) => { const t = setTimeout(f, reduce.matches ? 0 : ms); stops.push(() => clearTimeout(t)); return t; };
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const GROUP = [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2], GCOL = ['var(--t)', 'var(--acc3)', 'var(--acc2)'], GNAME = ['Oral care', 'Coffee', 'Fitness'];
  function seg(items, cur, on) {
    const w = document.createElement('div'); w.className = 'seg';
    w.innerHTML = items.map((it, i) => `<button type="button" data-i="${i}" aria-pressed="${it === cur}">${esc(it)}</button>`).join('');
    w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; w.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); on(items[+b.dataset.i]); });
    return w;
  }
  const bars = (rows, max = 1) => `<div class="bars">${rows.map(([l, v, hi]) => `<div class="r${hi ? ' hi' : ''}"><span>${esc(l)}</span><span class="tr"><i style="width:${Math.max(0, v) / max * 100}%"></i></span><span class="v">${v.toFixed(2)}</span></div>`).join('')}</div>`;

  /* weighted ALS with k = 2, run in the browser */
  const R = Array.from({ length: D.carts.length }, (_, i) => { const r = new Array(NP).fill(0); D.carts[i].forEach(j => r[j] = 1); return r; });
  function solve2(A, b) { const [a, c, d] = [A[0], A[1], A[3]], det = a * d - c * c; return [(d * b[0] - c * b[1]) / det, (a * b[1] - c * b[0]) / det]; }
  function als(iters = 10, seed = 3) {
    const r = rng(seed), U = R.map(() => [r() - .5, r() - .5]), V = P.map(() => [r() - .5, r() - .5]), lam = .1, hist = [];
    const w = (i, j) => R[i][j] ? 1 : .15;
    const loss = () => { let s = 0; R.forEach((row, i) => row.forEach((x, j) => { const p = U[i][0] * V[j][0] + U[i][1] * V[j][1]; s += w(i, j) * (x - p) ** 2; })); return s / R.length; };
    hist.push({ V: V.map(v => [...v]), U: U.map(u => [...u]), loss: loss() });
    for (let it = 0; it < iters; it++) {
      U.forEach((u, i) => { const A = [lam, 0, 0, lam], b = [0, 0]; V.forEach((v, j) => { const wi = w(i, j); A[0] += wi * v[0] * v[0]; A[1] += wi * v[0] * v[1]; A[3] += wi * v[1] * v[1]; b[0] += wi * R[i][j] * v[0]; b[1] += wi * R[i][j] * v[1]; }); A[2] = A[1]; U[i] = solve2(A, b); });
      V.forEach((v, j) => { const A = [lam, 0, 0, lam], b = [0, 0]; U.forEach((u, i) => { const wi = w(i, j); A[0] += wi * u[0] * u[0]; A[1] += wi * u[0] * u[1]; A[3] += wi * u[1] * u[1]; b[0] += wi * R[i][j] * u[0]; b[1] += wi * R[i][j] * u[1]; }); A[2] = A[1]; V[j] = solve2(A, b); });
      hist.push({ V: V.map(v => [...v]), U: U.map(u => [...u]), loss: loss() });
    }
    return hist;
  }
  const HIST = als();
  const scatter = (V, W = 420, H = 300, labels = true) => {
    const xs = V.map(v => v[0]), ys = V.map(v => v[1]), mx = Math.max(...xs.map(Math.abs), ...ys.map(Math.abs), .1) * 1.15;
    const X = x => W / 2 + x / mx * (W / 2 - 20), Y = y => H / 2 - y / mx * (H / 2 - 20);
    const pts = V.map((v, j) => ({ j, x: X(v[0]), y: Y(v[1]), ly: Y(v[1]) + 4 }));
    if (labels) { const by = [...pts].sort((a, b) => a.y - b.y), placed = [];
      for (const p of by) { for (const q of placed) if (Math.abs(q.x - p.x) < 110 && Math.abs(q.ly - p.ly) < 14) p.ly = q.ly + 14; placed.push(p); } }
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;font-family:var(--disp);overflow:visible" role="img" aria-label="Product vectors"><path d="M${W / 2} 10V${H - 10}M10 ${H / 2}H${W - 10}" stroke="var(--rule)"/>${pts.map(p => `<g><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="${GCOL[GROUP[p.j]]}" stroke="var(--paper)" stroke-width="1.5"/>${labels ? (Math.abs(p.ly - p.y - 4) > 3 ? `<path d="M${p.x + 5} ${p.y}L${p.x + 14} ${p.ly - 4}" stroke="var(--ink2)" stroke-width="1"/>` : '') + `<text x="${(p.x + 16).toFixed(1)}" y="${p.ly.toFixed(1)}" font-size="12" fill="var(--ink)">${P[p.j]}</text>` : ''}</g>`).join('')}</svg>`;
  };

  /* ---------- cover ---------- */
  function cover(el) {
    el.innerHTML = `<div id="ec-s"></div><div style="display:flex;justify-content:space-between;gap:12px;font:14px var(--disp);color:var(--ink2);border-top:1px solid var(--rule);padding-top:10px"><span id="ec-cap"></span><span>${GNAME.map((g, i) => `<i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${GCOL[i]};margin:0 4px 0 10px"></i>${g}`).join('')}</span></div><button type="button" class="pbtn" id="ec-go" style="margin-top:10px">Train again</button>`;
    const s = el.querySelector('#ec-s'), cap = el.querySelector('#ec-cap');
    const run = () => HIST.forEach((h, k) => later(() => { s.innerHTML = scatter(h.V, 460, 290); cap.textContent = k ? `Round ${k} of ${HIST.length - 1}: loss ${h.loss.toFixed(3)}` : 'Random start: positions mean nothing'; }, k * 420));
    el.querySelector('#ec-go').addEventListener('click', run); run();
  }

  /* ---------- Plate 1: one-hot ---------- */
  function onehot(el) {
    let n = 5;
    const v0 = D.V8[0], v1 = D.V8[1];
    el.innerHTML = `<div class="ctrls"><label for="oh-n">Catalogue size</label><input type="range" id="oh-n" min="3" max="7" step=".5" value="5"><b id="oh-nv" style="font-family:var(--disp)"></b></div><div class="split" id="oh-v"></div>`;
    const r = el.querySelector('#oh-n'); r.addEventListener('input', () => { n = +r.value; draw(); });
    const strip = (vals, hiIdx) => `<div style="display:flex;gap:2px;align-items:center;height:44px">${vals.map((v, i) => `<i style="flex:1;height:${hiIdx != null ? (i === hiIdx ? 40 : 3) : Math.abs(v) / 1.2 * 40 + 2}px;border-radius:2px;background:${hiIdx != null ? (i === hiIdx ? 'var(--t)' : 'var(--rule)') : v > 0 ? 'var(--t)' : 'var(--ink)'}"></i>`).join('')}</div>`;
    function draw() {
      const N = Math.round(10 ** n); el.querySelector('#oh-nv').textContent = fmt(N) + ' products';
      el.querySelector('#oh-v').innerHTML = `<div style="font-family:var(--disp)"><b style="font-size:17px">One-hot</b><p class="hint" style="margin:4px 0 8px">${fmt(N)} numbers per product, one of them 1. First 32 slots shown.</p>
        <div style="font-size:13px">toothbrush</div>${strip(new Array(32).fill(0), 3)}<div style="font-size:13px;margin-top:6px">toothpaste</div>${strip(new Array(32).fill(0), 17)}
        <div class="readout"><div><small>Similarity</small><b>0.00</b></div><div><small>Dense storage per vector</small><b>${N * 4 >= 1e6 ? (N * 4 / 1e6).toFixed(1) + ' MB' : fmt(N * 4 / 1000) + ' KB'}</b></div></div></div>
        <div style="font-family:var(--disp)"><b style="font-size:17px">Embedding</b><p class="hint" style="margin:4px 0 8px">8 learned numbers per product, whatever the catalogue size.</p>
        <div style="font-size:13px">toothbrush</div>${strip(v0)}<div style="font-size:13px;margin-top:6px">toothpaste</div>${strip(v1)}
        <div class="readout"><div><small>Similarity</small><b class="t">${D.mf[0][1].toFixed(2)}</b></div><div><small>Storage per vector</small><b>32 bytes</b></div></div></div>`;
    }
    draw();
  }

  /* ---------- Plate 2: matrix factorization ---------- */
  function mf(el) {
    let k = 0, timer = null;
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="mf-go">Train</button><button type="button" class="pbtn" id="mf-st">One round</button><button type="button" class="pbtn" id="mf-r">Reset</button><span class="hint" id="mf-l" style="margin:0"></span></div>
      <div class="split" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div><div class="hint" style="margin:0 0 4px">Purchases (products × carts)</div><div id="mf-a"></div><div class="hint" style="margin:10px 0 4px">Reconstruction U V<sup>T</sup></div><div id="mf-b"></div></div><div id="mf-s"></div></div>`;
    const heat = M => { const W = 7, Hh = 9; return `<svg viewBox="0 0 ${M[0].length * W} ${M.length * Hh}" style="width:100%;display:block" preserveAspectRatio="none" aria-hidden="true">${M.map((row, j) => row.map((x, i) => `<rect x="${i * W}" y="${j * Hh}" width="${W - 1}" height="${Hh - 1}" fill="var(--t)" fill-opacity="${Math.max(0, Math.min(1, x)).toFixed(2)}"/>`).join('')).join('')}</svg>`; };
    const RT = P.map((_, j) => R.map(r => r[j]));
    el.querySelector('#mf-a').innerHTML = heat(RT);
    function draw() {
      const h = HIST[k], rec = P.map((_, j) => h.U.map(u => u[0] * h.V[j][0] + u[1] * h.V[j][1]));
      el.querySelector('#mf-b').innerHTML = heat(rec); el.querySelector('#mf-s').innerHTML = scatter(h.V);
      el.querySelector('#mf-l').textContent = `Round ${k} of ${HIST.length - 1} · weighted loss per cart ${h.loss.toFixed(3)}`;
    }
    const stop = () => { clearInterval(timer); timer = null; };
    el.querySelector('#mf-go').addEventListener('click', () => { stop(); if (k >= HIST.length - 1) k = 0; draw(); timer = setInterval(() => { if (k >= HIST.length - 1) return stop(); k++; draw(); }, reduce.matches ? 50 : 500); });
    el.querySelector('#mf-st').addEventListener('click', () => { stop(); k = Math.min(HIST.length - 1, k + 1); draw(); });
    el.querySelector('#mf-r').addEventListener('click', () => { stop(); k = 0; draw(); });
    stops.push(stop); draw();
  }

  /* ---------- Plate 3: objective ---------- */
  function objective(el) {
    let p = 0;
    el.innerHTML = `<div class="ctrls"><label for="ob-p">Product</label><select id="ob-p" class="inp" style="max-width:260px;font-family:var(--disp)">${P.map((x, i) => `<option value="${i}">${x}</option>`).join('')}</select></div><div class="split" id="ob-v"></div>`;
    const s = el.querySelector('#ob-p'); s.addEventListener('change', () => { p = +s.value; draw(); });
    function draw() {
      const top = M => M[p].map((v, j) => [P[j], v, j]).filter(x => x[2] !== p).sort((a, b) => b[1] - a[1]).slice(0, 5);
      el.querySelector('#ob-v').innerHTML = `<div><b style="font:600 17px var(--disp)">Trained on carts</b><p class="hint" style="margin:2px 0 8px">Close means bought together</p>${bars(top(D.mf).map(([n, v], i) => [n, v, i === 0]))}</div>
        <div><b style="font:600 17px var(--disp)">From product names</b><p class="hint" style="margin:2px 0 8px">Close means described alike</p>${bars(top(D.text).map(([n, v], i) => [n, v, i === 0]))}</div>`;
    }
    draw();
  }

  /* ---------- Plate 4: InfoNCE ---------- */
  function infonce(el) {
    const C = ['Anna: toothbrush, floss', 'Ben: beans, filters', 'Sai: yoga mat, bottle', 'Dee: brush, mouthwash'];
    const POS = ['toothpaste', 'coffee grinder', 'resistance bands', 'dental floss'];
    let q, p, hard, steps, tau = .5;
    const reset = () => { const r = rng(21); const a = () => { const t = r() * Math.PI * 2; return [Math.cos(t), Math.sin(t)]; }; q = C.map(a); p = POS.map(a); hard = [p[0][0] * .9 + .1, p[0][1] * .9]; steps = 0; draw(); };
    let useHard = false;
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="in-s">Train 5 steps</button><button type="button" class="pbtn" id="in-r">Reset</button></div><div class="ctrls" id="in-h"></div>
      <div class="split" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)"><div id="in-m"></div><div id="in-g"></div></div><div class="readout" id="in-l"></div>`;
    el.querySelector('#in-h').appendChild(seg(['In-batch negatives only', 'Add a hard negative: whitening toothpaste'], 'In-batch negatives only', v => { useHard = v.startsWith('Add'); draw(); }));
    const norm = v => { const n = Math.hypot(...v) || 1; return [v[0] / n, v[1] / n]; };
    function probs() {
      const items = useHard ? [...p, hard] : p;
      return q.map(qi => { const s = items.map(pj => (qi[0] * pj[0] + qi[1] * pj[1]) / tau), m = Math.max(...s), e = s.map(x => Math.exp(x - m)), z = e.reduce((a, b) => a + b, 0); return e.map(x => x / z); });
    }
    function step() {
      const items = useHard ? [...p, hard] : p, Pm = probs(), B = q.length, lr = .6;
      const gq = q.map(() => [0, 0]), gp = items.map(() => [0, 0]);
      for (let i = 0; i < B; i++) for (let j = 0; j < items.length; j++) { const d = (Pm[i][j] - (i === j ? 1 : 0)) / tau / B; gq[i][0] += d * items[j][0]; gq[i][1] += d * items[j][1]; gp[j][0] += d * q[i][0]; gp[j][1] += d * q[i][1]; }
      q = q.map((v, i) => norm([v[0] - lr * gq[i][0], v[1] - lr * gq[i][1]]));
      p = p.map((v, j) => norm([v[0] - lr * gp[j][0], v[1] - lr * gp[j][1]]));
      if (useHard) hard = norm([hard[0] - lr * gp[4][0], hard[1] - lr * gp[4][1]]);
      steps++;
    }
    function draw() {
      const Pm = probs(), cols = useHard ? [...POS, 'whitening toothpaste'] : POS;
      const loss = -Pm.reduce((a, r, i) => a + Math.log(r[i]), 0) / Pm.length;
      el.querySelector('#in-m').innerHTML = `<div class="tw" style="margin:0"><table style="font-size:13px"><thead><tr><th></th>${cols.map(c => `<th style="font-size:12px">${c}</th>`).join('')}</tr></thead><tbody>${Pm.map((r, i) => `<tr><td style="white-space:nowrap">${C[i].split(':')[0]}</td>${r.map((x, j) => `<td class="num" style="background:color-mix(in oklab,var(--t) ${Math.round(x * 85)}%,transparent);${i === j ? 'font-weight:700;outline:2px solid var(--ink);outline-offset:-2px' : ''}">${x.toFixed(2)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="hint">Softmax of each row. The outlined diagonal is the true pair.</p>`;
      const negs = Pm[0].map((x, j) => [cols[j], x, j === 4]).filter((_, j) => j !== 0);
      el.querySelector('#in-g').innerHTML = `<b style="font:600 15px var(--disp)">Gradient from each negative in Anna's row</b><p class="hint" style="margin:2px 0 8px">Proportional to the probability the model gives it</p>${bars(negs, Math.max(.05, ...negs.map(n => n[1])))}`;
      el.querySelector('#in-l').innerHTML = `<div><small>Steps</small><b>${steps}</b></div><div><small>InfoNCE loss</small><b class="t">${loss.toFixed(3)}</b></div><div><small>Anna: P(toothpaste)</small><b>${Pm[0][0].toFixed(2)}</b></div>`;
    }
    el.querySelector('#in-s').addEventListener('click', () => { for (let i = 0; i < 5; i++) step(); draw(); });
    el.querySelector('#in-r').addEventListener('click', reset);
    reset();
  }

  /* ---------- Plate 5: triplet ---------- */
  function triplet(el) {
    let pos = [105, -45], neg = [-90, 70], m = .2, drag = null;
    el.innerHTML = `<div class="ctrls"><label for="tr-m">Margin</label><input type="range" id="tr-m" min="0" max="0.6" step="0.05" value="0.2"><b id="tr-mv" style="font-family:var(--disp)"></b></div>
      <div class="split" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)"><svg id="tr-s" viewBox="-220 -130 440 260" style="width:100%;background:var(--wash);border-radius:12px;touch-action:none;font-family:var(--disp)" role="img" aria-label="Anchor, positive and negative points"></svg><div><div class="readout" id="tr-r" style="margin-top:0"></div><p class="say" id="tr-say"></p></div></div>`;
    const svg = el.querySelector('#tr-s'), S = 200;
    const mr = el.querySelector('#tr-m'); mr.addEventListener('input', () => { m = +mr.value; draw(); });
    function draw() {
      el.querySelector('#tr-mv').textContent = m.toFixed(2);
      const dp = Math.hypot(...pos) / S, dn = Math.hypot(...neg) / S, L = Math.max(0, dp - dn + m);
      const arrow = (pt, dir) => { const n = Math.hypot(...pt) || 1, k = dir * 36; return `<path d="M${pt[0]} ${pt[1]}L${pt[0] + pt[0] / n * k} ${pt[1] + pt[1] / n * k}" stroke="var(--ink)" stroke-width="2.5" marker-end="url(#tr-a)"/>`; };
      svg.innerHTML = `<defs><marker id="tr-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs>
        <circle r="${Math.max(0, dn - m) * S}" fill="var(--t-tint)" stroke="var(--t)" stroke-dasharray="4 4"/>
        <line x1="0" y1="0" x2="${pos[0]}" y2="${pos[1]}" stroke="var(--t)" stroke-width="2"/><line x1="0" y1="0" x2="${neg[0]}" y2="${neg[1]}" stroke="var(--ink2)" stroke-width="2" stroke-dasharray="5 4"/>
        ${L > 0 ? arrow(pos, -1) + arrow(neg, 1) : ''}
        <rect x="-11" y="-11" width="22" height="22" rx="4" fill="var(--ink)"/><text x="16" y="-14" font-size="13" fill="var(--ink)">Anna's cart</text>
        <circle data-h="pos" cx="${pos[0]}" cy="${pos[1]}" r="13" fill="var(--t)" style="cursor:grab"/><text x="${pos[0] + (pos[0] > 90 ? -18 : 18)}" y="${pos[1] + (pos[0] > 90 ? -16 : 5)}" text-anchor="${pos[0] > 90 ? 'end' : 'start'}" font-size="13" fill="var(--ink)">toothpaste</text>
        <circle data-h="neg" cx="${neg[0]}" cy="${neg[1]}" r="13" fill="var(--ink2)" style="cursor:grab"/><text x="${neg[0] + (neg[0] > 90 ? -18 : 18)}" y="${neg[1] + (neg[0] > 90 ? -16 : 5)}" text-anchor="${neg[0] > 90 ? 'end' : 'start'}" font-size="13" fill="var(--ink)">yoga mat</text>`;
      el.querySelector('#tr-r').innerHTML = `<div><small>d(anchor, positive)</small><b>${dp.toFixed(2)}</b></div><div><small>d(anchor, negative)</small><b>${dn.toFixed(2)}</b></div><div><small>Loss</small><b class="t">${L.toFixed(2)}</b></div>`;
      el.querySelector('#tr-say').textContent = L > 0 ? 'The positive must sit inside the shaded circle: closer than the negative by the margin. The arrows show the gradient pulling the positive in and pushing the negative out.' : 'Satisfied: loss and gradient are exactly zero, so this triplet stops consuming training effort.';
    }
    const pt = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 440 - 220, (e.clientY - r.top) / r.height * 260 - 130]; };
    svg.addEventListener('pointerdown', e => { const h = e.target.dataset?.h; if (h) { drag = h; svg.setPointerCapture(e.pointerId); } });
    svg.addEventListener('pointermove', e => { if (!drag) return; const v = pt(e); if (drag === 'pos') pos = v; else neg = v; draw(); });
    svg.addEventListener('pointerup', () => drag = null);
    draw();
  }

  /* ---------- Plate 6: versions ---------- */
  function versions(el) {
    const N = 500, d = 64, r = rng(77), gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return u - 3; };
    const cent = Array.from({ length: 25 }, () => Array.from({ length: d }, gauss));
    const norm = v => { const n = Math.hypot(...v); return v.map(x => x / n); };
    const v1 = Array.from({ length: N }, (_, i) => norm(cent[i % 25].map(x => x + gauss() * .9)));
    // a random rotation: Gram-Schmidt on random vectors
    const Q = []; for (let i = 0; i < d; i++) { let v = Array.from({ length: d }, gauss); for (const q of Q) { const p = v.reduce((a, x, k) => a + x * q[k], 0); v = v.map((x, k) => x - p * q[k]); } Q.push(norm(v)); }
    const rot = v => Q.map(q => q.reduce((a, x, k) => a + x * v[k], 0));
    const v2 = v1.map(v => norm(rot(v).map(x => x + gauss() * .02)));
    const dot = (a, b) => a.reduce((s, x, k) => s + x * b[k], 0);
    const topk = (qv, idx, k, skip) => idx.map((v, i) => [dot(qv, v), i]).filter(x => x[1] !== skip).sort((a, b) => b[0] - a[0]).slice(0, k).map(x => x[1]);
    const queries = Array.from({ length: 60 }, (_, i) => i * 8);
    const truth = queries.map(qi => new Set(topk(v1[qi], v1, 10, qi)));
    const recall = (qs, idx) => queries.reduce((a, qi, n) => a + topk(qs[qi], idx, 10, qi).filter(x => truth[n].has(x)).length / 10, 0) / queries.length;
    const res = { 'v1 query → v1 index': recall(v1, v1), 'v2 query → v1 index': recall(v2, v1), 'v2 query → re-embedded v2 index': recall(v2, v2) };
    let cur = 'v2 query → v1 index';
    el.innerHTML = `<div class="ctrls" id="vs-c"></div><div id="vs-v"></div>`;
    el.querySelector('#vs-c').appendChild(seg(Object.keys(res), cur, v => { cur = v; draw(); }));
    function draw() {
      el.querySelector('#vs-v').innerHTML = bars(Object.entries(res).map(([k, v]) => [k, v, k === cur])) + `<p class="say">${cur.startsWith('v2 query → v1') ? `<b>Recall@10 ${res[cur].toFixed(2)}.</b> Results still come back, with no error, but they are close to random: about what picking 10 of 500 items blindly would give.` : `<b>Recall@10 ${res[cur].toFixed(2)}.</b> Query and index come from the same model version, so the geometry matches.`}</p>`;
    }
    draw();
  }

  /* ---------- Plate 7: cold start ---------- */
  function cold(el) {
    let n = 0; const me = 4;
    el.innerHTML = `<div class="ctrls"><label for="cs-n">Purchases so far</label><input type="range" id="cs-n" min="0" max="200" value="0"><b id="cs-nv" style="font-family:var(--disp)"></b></div><div id="cs-v"></div>`;
    const r = el.querySelector('#cs-n'); r.addEventListener('input', () => { n = +r.value; draw(); });
    function draw() {
      const w = n / (n + 20); el.querySelector('#cs-nv').textContent = `${n} (behaviour weight ${w.toFixed(2)})`;
      const s = P.map((name, j) => [name, (1 - w) * D.text[me][j] + w * D.mf[me][j], j]).filter(x => x[2] !== me).sort((a, b) => b[1] - a[1]).slice(0, 5);
      el.querySelector('#cs-v').innerHTML = `<b style="font:600 16px var(--disp)">Upsell neighbours for a new electric toothbrush</b>` + bars(s.map(([a, v], i) => [a, v, i === 0]), 1) + `<p class="say">${w < .3 ? 'Content leads: the plain toothbrush, a substitute, ranks high only because the names are alike. That is a poor upsell.' : w < .7 ? 'Handing over: purchase behaviour is starting to pull complements up.' : 'Mostly behaviour: toothpaste and floss, what people actually buy with it.'}</p>`;
    }
    draw();
  }

  const PL = { cover, onehot, mf, objective, infonce, triplet, versions, cold };
  function init(root) {
    stops.forEach(f => f()); stops = [];
    root.querySelectorAll('[data-plate]').forEach(el => { const f = PL[el.dataset.plate]; if (!f) return; try { f(el); } catch (e) { console.error('plate', el.dataset.plate, e); el.innerHTML = '<p class="hint">This plate could not start in this browser.</p>'; } });
  }
  return { init, stop() { stops.forEach(f => f()); stops = []; } };
})();
