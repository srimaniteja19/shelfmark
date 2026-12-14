window.SM_PLATES = (() => {
  const { esc, fmt, clamp, seg, bars, readout, slider, money } = SMK;

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    const M = [['Tiny', 1, 52, 'var(--paper)'], ['Small', 8, 68, 'var(--p1)'], ['Mid', 70, 80, 'var(--p2)'], ['Frontier', 900, 90, 'var(--t)']];
    el.innerHTML = `<div class="lbl" style="margin-bottom:8px">Quality against cost (illustrative)</div><svg viewBox="0 0 420 250" style="width:100%;font-family:var(--label)" id="lc-g"></svg>`;
    let k = 0;
    const draw = () => { const X = c => 40 + Math.log10(c) / 3 * 360, Y = q => 220 - (q - 40) / 55 * 200;
      el.querySelector('#lc-g').innerHTML = `<path d="M40 220H410M40 20V220" stroke="var(--ink)" stroke-width="2"/><text x="410" y="240" text-anchor="end" font-size="11" fill="var(--ink2)">COST PER TOKEN →</text><text x="44" y="16" font-size="11" fill="var(--ink2)">QUALITY ↑</text>
        ${M.map(([n, c, q, f], i) => `<g style="opacity:${i <= k ? 1 : .15};transition:opacity .4s"><circle cx="${X(c)}" cy="${Y(q)}" r="${10 + i * 5}" fill="${f}" stroke="var(--ink)" stroke-width="2.5"/><text x="${X(c)}" y="${Y(q) + 30 + i * 4}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink)">${n.toUpperCase()}</text></g>`).join('')}`; };
    draw(); T.every(() => { k = (k + 1) % (M.length + 2); draw(); }, 900);
  }

  /* ---------- Plate 1: openness ---------- */
  function openness(el) {
    const Q = [['w', 'Weights are downloadable'], ['i', 'Code to run the model is published'], ['t', 'Training code is published'], ['d', 'Training data, or a detailed description of it, is published'], ['c', 'The licence allows commercial use'], ['r', 'The licence has no user caps or field-of-use restrictions'], ['o', 'Outputs may be used to train other models']];
    const on = new Set(['w', 'i', 'c']);
    el.innerHTML = `<div id="op-q" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:4px 18px"></div><div id="op-v" style="margin-top:16px"></div>`;
    el.querySelector('#op-q').innerHTML = Q.map(([k, q]) => `<label class="check" style="font-family:var(--disp);font-size:15px"><input type="checkbox" data-k="${k}" ${on.has(k) ? 'checked' : ''}><span>${q}</span></label>`).join('');
    el.querySelectorAll('#op-q input').forEach(c => c.addEventListener('change', () => { c.checked ? on.add(c.dataset.k) : on.delete(c.dataset.k); draw(); }));
    function draw() {
      const h = k => on.has(k);
      const [t, d] = !h('w') ? ['Closed', 'You can only use it through the provider\'s service, on their terms. No self-hosting, no fine-tuning beyond what they offer.'] : h('t') && h('d') && h('c') && h('r') ? ['Fully open (open source)', 'Weights, code and data: you can run, study, modify, rebuild and share it for any purpose. This meets the spirit of the OSI definition.'] : h('c') && h('r') ? ['Open weights, permissive', 'Run, fine-tune and ship it commercially. You can\'t fully audit or rebuild it, because the training code or data isn\'t public.'] : ['Open weights, restricted', 'You can download and run it, but the licence limits who may use it or for what. Read the terms before building a product on it.'];
      const can = [['Run it on your own hardware', h('w')], ['Fine-tune it', h('w')], ['Ship it in a commercial product', h('w') && h('c')], ['Audit or rebuild the training', h('t') && h('d')], ['Distill it into your own model', h('w') && h('o')]];
      el.querySelector('#op-v').innerHTML = `<div style="border:var(--bw) solid var(--ink);padding:14px 16px;background:var(--t);color:var(--t-on)"><b style="font:700 22px var(--disp);text-transform:uppercase;letter-spacing:-.02em">${t}</b><p style="margin:6px 0 0;font:500 15px/1.45 var(--disp)">${d}</p></div><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">${can.map(([l, ok]) => `<span class="chip" style="${ok ? 'background:var(--ink);color:var(--paper)' : 'opacity:.5;text-decoration:line-through'}">${l}</span>`).join('')}</div>`;
    }
    draw();
  }

  /* ---------- Plate 2: local ---------- */
  function local(el) {
    const MOD = { '3B': [3, 56], '8B': [8, 128], '14B': [14, 192], '32B': [32, 256], '70B': [70, 320] };
    const FMT = { '16-bit': 2, '8-bit': 1.06, '4-bit': .56 };
    const DEV = { 'Laptop, 16 GB, ~100 GB/s': [16, 100], 'Laptop, 36 GB unified, ~300 GB/s': [36, 300], 'Desktop GPU, 24 GB, ~1,000 GB/s': [24, 1000], 'Workstation, 128 GB unified, ~550 GB/s': [128, 550], 'Server GPU, 80 GB, ~3,300 GB/s': [80, 3300] };
    let m = '8B', f = '4-bit', d = Object.keys(DEV)[0], ctx = 8000;
    el.innerHTML = `<div class="ctrls"><span class="lbl">Model</span><span id="lo-m"></span></div><div class="ctrls"><span class="lbl">Format</span><span id="lo-f"></span>${slider('lo-c', 'Context', 1000, 128000, 1000, ctx)}</div><div class="ctrls" id="lo-d"></div><div id="lo-b"></div><div id="lo-r"></div><p class="say" id="lo-say"></p>`;
    el.querySelector('#lo-m').appendChild(seg(Object.keys(MOD), m, x => { m = x; draw(); }));
    el.querySelector('#lo-f').appendChild(seg(Object.keys(FMT), f, x => { f = x; draw(); }));
    el.querySelector('#lo-d').appendChild(seg(Object.keys(DEV), d, x => { d = x; draw(); }));
    el.querySelector('#lo-c').addEventListener('input', e => { ctx = +e.target.value; draw(); });
    function draw() {
      const [p, kv] = MOD[m], w = p * FMT[f], cache = kv * ctx / 1e6, tot = w * 1.1 + cache, [mem, bw] = DEV[d], fits = tot <= mem * .9, tps = bw / w;
      el.querySelector('#lo-c-v').textContent = fmt(ctx);
      el.querySelector('#lo-b').innerHTML = `<div class="lbl" style="margin:8px 0 6px">Memory: ${tot.toFixed(1)} GB needed of ${mem} GB</div><div style="height:30px;border:2px solid var(--ink);position:relative;background:var(--paper)"><div style="position:absolute;inset:0 auto 0 0;width:${clamp(w * 1.1 / mem, 0, 1) * 100}%;background:var(--ink)"></div><div style="position:absolute;top:0;bottom:0;left:${clamp(w * 1.1 / mem, 0, 1) * 100}%;width:${clamp(cache / mem, 0, 1 - clamp(w * 1.1 / mem, 0, 1)) * 100}%;background:var(--t)"></div>${tot > mem ? '<div style="position:absolute;right:6px;top:4px;font:700 12px var(--label);color:var(--paper)">DOES NOT FIT</div>' : ''}</div><p class="hint"><i class="sw k"></i>Weights and overhead <i class="sw t" style="margin-left:10px"></i>KV cache</p>`;
      el.querySelector('#lo-r').innerHTML = readout([['Weights', w.toFixed(1) + ' GB'], ['KV cache', cache.toFixed(1) + ' GB'], ['Fits', fits ? 'Yes' : 'No', true], ['Speed ceiling', fits ? fmt(tps) + ' tokens/s' : '—']]);
      el.querySelector('#lo-say').textContent = !fits ? 'Too big for this machine. Try a smaller model, a lower-bit format, or a shorter context.' : tps < 8 ? 'It fits, but slowly: under about 8 tokens a second feels sluggish for chat.' : 'It fits, with a usable speed. Quantization to 4 bits is what makes most local setups practical.';
    }
    draw();
  }

  /* ---------- Plate 3: routing ---------- */
  function routing(el) {
    let easy = 70, racc = 85;
    const S = { easy: .95, hard: .45, price: .001, lat: .4 }, L = { easy: .98, hard: .9, price: .02, lat: 2.5 };
    el.innerHTML = `<div class="ctrls">${slider('ro-e', 'Share of easy requests', 0, 100, 5, easy)}</div><div class="ctrls">${slider('ro-r', 'Router accuracy', 50, 100, 1, racc)}</div><div id="ro-v"></div><p class="say" id="ro-say"></p>`;
    el.querySelector('#ro-e').addEventListener('input', e => { easy = +e.target.value; draw(); });
    el.querySelector('#ro-r').addEventListener('input', e => { racc = +e.target.value; draw(); });
    function draw() {
      const e = easy / 100, h = 1 - e, a = racc / 100;
      const small = { q: e * S.easy + h * S.hard, c: S.price, l: S.lat }, large = { q: e * L.easy + h * L.hard, c: L.price, l: L.lat };
      const eS = e * a, eL = e * (1 - a), hL = h * a, hS = h * (1 - a);
      const route = { q: eS * S.easy + eL * L.easy + hL * L.hard + hS * S.hard, c: (eS + hS) * S.price + (eL + hL) * L.price + .0001, l: (eS + hS) * S.lat + (eL + hL) * L.lat };
      const rows = [['All small', small], ['All large', large], ['Route', route]], best = rows.reduce((b, r) => r[1].q / r[1].c > b[1].q / b[1].c ? r : b);
      el.querySelector('#ro-v').innerHTML = `<table><thead><tr><th>Strategy</th><th class="num">Success rate</th><th class="num">Cost per 1,000 requests</th><th class="num">Average wait</th></tr></thead><tbody>${rows.map(([n, r]) => `<tr><td><b>${n}</b></td><td class="num">${(r.q * 100).toFixed(1)}%</td><td class="num">${money(r.c * 1000)}</td><td class="num">${r.l.toFixed(1)} s</td></tr>`).join('')}</tbody></table>`;
      el.querySelector('#ro-e-v').textContent = easy + '%'; el.querySelector('#ro-r-v').textContent = racc + '%';
      el.querySelector('#ro-say').textContent = route.q > large.q - .02 ? `Routing gets within ${((large.q - route.q) * 100).toFixed(1)} points of the large model's success rate for ${Math.round((1 - route.c / large.c) * 100)}% less cost.` : 'With a poor router, hard requests go to the small model and fail. Routing only pays when the router is accurate.';
    }
    draw();
  }

  /* ---------- Plate 4: distillation ---------- */
  function distill(el) {
    const C = [['husky', 5], ['wolf', 3.6], ['malamute', 3.1], ['fox', 1.4], ['cat', -1], ['car', -4]];
    let t = 1;
    el.innerHTML = `<div class="ctrls">${slider('ds-t', 'Temperature', .5, 6, .1, t)}</div><div class="split"><div><div class="lbl" style="margin-bottom:6px">Hard label</div><div id="ds-h"></div></div><div><div class="lbl" style="margin-bottom:6px">Teacher's soft label</div><div id="ds-s"></div></div></div><p class="say" id="ds-say"></p>`;
    el.querySelector('#ds-t').addEventListener('input', e => { t = +e.target.value; draw(); });
    function draw() {
      const ex = C.map(([, z]) => Math.exp(z / t)), s = ex.reduce((a, b) => a + b, 0);
      el.querySelector('#ds-h').innerHTML = bars(C.map(([n], i) => [n, i === 0 ? 1 : 0, i === 0]), 1);
      el.querySelector('#ds-s').innerHTML = bars(C.map(([n], i) => [n, ex[i] / s, i === 0]), 1);
      el.querySelector('#ds-t-v').textContent = t.toFixed(1);
      el.querySelector('#ds-say').textContent = t < 1.2 ? 'At normal temperature the teacher is fairly sure it is a husky, and you can just see that wolf and malamute come next.' : 'Raising the temperature softens the distribution so the student can see the teacher\'s sense of similarity: wolf and malamute are close, a car is nothing like it. The hard label hides all of this.';
    }
    draw();
  }

  /* ---------- Plate 5: benchmarks ---------- */
  function bench(el) {
    let a = 84, b = 82, n = 300;
    el.innerHTML = `<div class="ctrls">${slider('bn-a', 'Model A score', 50, 99, .5, a)}</div><div class="ctrls">${slider('bn-b', 'Model B score', 50, 99, .5, b)}</div><div class="ctrls">${slider('bn-n', 'Questions in the benchmark', 50, 5000, 50, n)}</div><svg id="bn-g" viewBox="0 0 560 120" style="width:100%;border:2px solid var(--ink);background:var(--paper)"></svg><div id="bn-r"></div><p class="say" id="bn-say"></p>`;
    ['a', 'b', 'n'].forEach(k => el.querySelector('#bn-' + k).addEventListener('input', e => { ({ a: () => a = +e.target.value, b: () => b = +e.target.value, n: () => n = +e.target.value })[k](); draw(); }));
    function draw() {
      const me = p => 1.96 * Math.sqrt(p / 100 * (1 - p / 100) / n) * 100, ma = me(a), mb = me(b), lo = Math.min(a - ma, b - mb) - 3, hi = Math.max(a + ma, b + mb) + 3, X = v => 30 + (v - lo) / (hi - lo) * 500;
      const row = (y, s, m, l, f) => `<line x1="${X(s - m)}" y1="${y}" x2="${X(s + m)}" y2="${y}" stroke="var(--ink)" stroke-width="3"/><line x1="${X(s - m)}" y1="${y - 10}" x2="${X(s - m)}" y2="${y + 10}" stroke="var(--ink)" stroke-width="3"/><line x1="${X(s + m)}" y1="${y - 10}" x2="${X(s + m)}" y2="${y + 10}" stroke="var(--ink)" stroke-width="3"/><circle cx="${X(s)}" cy="${y}" r="9" fill="${f}" stroke="var(--ink)" stroke-width="2.5"/><text x="${X(s - m) - 8}" y="${y + 5}" text-anchor="end" font-size="13" font-family="var(--label)" fill="var(--ink)">${l}</text>`;
      el.querySelector('#bn-g').innerHTML = row(38, a, ma, 'A', 'var(--t)') + row(82, b, mb, 'B', 'var(--p1)');
      const diff = a - b, se = Math.sqrt((a / 100 * (1 - a / 100) + b / 100 * (1 - b / 100)) / n) * 100, z = diff / se;
      el.querySelector('#bn-r').innerHTML = readout([['A', `${a}% ± ${ma.toFixed(1)}`], ['B', `${b}% ± ${mb.toFixed(1)}`], ['Gap', `${diff.toFixed(1)} points`], ['Likely real?', Math.abs(z) > 1.96 ? 'Probably' : 'Can\'t tell', true]]);
      ['a', 'b', 'n'].forEach(k => el.querySelector(`#bn-${k}-v`).textContent = { a: a + '%', b: b + '%', n: fmt(n) }[k]);
      el.querySelector('#bn-say').textContent = Math.abs(z) > 1.96 ? 'The gap is larger than sampling noise would usually produce. It still might not hold on your tasks, or under different settings.' : 'This gap is within the noise. A rerun or a slightly different question set could flip the order. (This compares independent samples; models scored on the same questions can be compared a little more precisely with paired tests.)';
    }
    draw();
  }

  /* ---------- Plate 6: primes ---------- */
  function primes(el) {
    const MAX = 1000000, sieve = new Uint8Array(MAX + 1); const cum = new Uint32Array(MAX + 1);
    for (let i = 2; i * i <= MAX; i++) if (!sieve[i]) for (let j = i * i; j <= MAX; j += i) sieve[j] = 1;
    let c = 0; for (let i = 0; i <= MAX; i++) { if (i >= 2 && !sieve[i]) c++; cum[i] = c; }
    const li = x => { let s = 1.04516, a = Math.log(2), b = Math.log(x), N = 400; for (let i = 0; i < N; i++) { const u = a + (b - a) * (i + .5) / N; s += Math.exp(u) / u * (b - a) / N; } return s; };
    let ex = 4;
    el.innerHTML = `<div class="ctrls">${slider('pr-x', 'Count up to', 2, 6, .05, ex)}</div><svg id="pr-g" viewBox="0 0 560 260" style="width:100%;border:2px solid var(--ink);background:var(--paper)"></svg><p class="hint"><i class="sw k"></i>π(x), the real count <i class="sw t" style="margin-left:10px"></i>li(x) <span style="display:inline-block;width:.85em;height:.85em;background:var(--p1);border:1.5px solid var(--ink);margin:0 .4em 0 10px;vertical-align:-.08em"></span>x / ln x</p><div id="pr-r"></div><p class="say" id="pr-say"></p>`;
    el.querySelector('#pr-x').addEventListener('input', e => { ex = +e.target.value; draw(); });
    function draw() {
      const X0 = Math.round(10 ** ex), N = 160, xs = Array.from({ length: N }, (_, i) => Math.max(3, Math.round(X0 * (i + 1) / N)));
      const ymax = li(X0) * 1.05, X = x => 30 + x / X0 * 515, Y = y => 240 - y / ymax * 220;
      const path = (f, c, w) => `<path d="${xs.map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`).join('')}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
      el.querySelector('#pr-g').innerHTML = `<path d="M30 240H545M30 20V240" stroke="var(--rule)"/>${path(x => x / Math.log(x), 'var(--p1)', 3)}${path(li, 'var(--t)', 3)}${path(x => cum[x], 'var(--ink)', 2)}<text x="545" y="256" text-anchor="end" font-size="11" font-family="var(--label)" fill="var(--ink2)">${fmt(X0)}</text>`;
      const p = cum[X0], L = li(X0), naive = X0 / Math.log(X0), bound = Math.sqrt(X0) * Math.log(X0);
      el.querySelector('#pr-r').innerHTML = readout([['Primes up to x', fmt(p), true], ['li(x) estimate', fmt(L)], ['x / ln x estimate', fmt(naive)], ['Error of li(x)', fmt(Math.abs(L - p))], ['√x · ln x', fmt(bound)]]);
      el.querySelector('#pr-x-v').textContent = fmt(X0);
      el.querySelector('#pr-say').textContent = `li(x) misses the true count by ${fmt(Math.abs(L - p))}, far inside √x · ln x = ${fmt(bound)}. The Riemann Hypothesis says the error never grows beyond that kind of size, for every x, forever: something no computer search can check, only a proof.`;
    }
    draw();
  }

  return SMK.plates({ cover, openness, local, routing, distill, bench, primes });
})();
