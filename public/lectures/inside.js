window.SM_PLATES = (() => {
  const { esc, fmt, clamp, seg, bars, readout, slider } = SMK;
  const sci = v => { if (!isFinite(v)) return '∞'; const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return e < 4 ? fmt(v) : `${m.toFixed(1)} × 10<sup>${e}</sup>`; };
  const bytes = b => b >= 1e12 ? (b / 1e12).toFixed(1) + ' TB' : b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : b >= 1e3 ? (b / 1e3).toFixed(0) + ' KB' : b + ' B';
  const logSlider = (v, lo, hi) => Math.round(1000 * (Math.log10(v) - lo) / (hi - lo));
  const fromLog = (s, lo, hi) => 10 ** (lo + (hi - lo) * s / 1000);

  /* ---------- toy attention ---------- */
  const TOK = [['The', [0, 0, 1, 0, 0], [0, 0, 0, 0, 0]], ['animal', [2, 0, 0, 0, 0], [0, 0, .5, 0, 0]], ['didn\'t', [0, 0, .5, 1, 0], [1, 0, 0, 0, 0]], ['cross', [0, .3, 0, 1.5, 0], [.8, .8, 0, 0, 0]], ['the', [0, 0, 1, 0, 0], [0, 0, 0, 0, 0]], ['street', [0, 2, 0, 0, 0], [0, 0, .5, 1, 0]],
    ['because', [0, 0, 1, 0, 0], [0, 0, 0, 1, 0]], ['it', [.6, .6, 0, 0, 0], [1.3, 1.3, 0, 0, 0]], ['was', [0, 0, .6, .8, 0], [0, 0, 0, 0, 0]], ['too', [0, 0, .6, 0, .5], [0, 0, 0, 0, 0]]];
  const LAST = { tired: [[0, 0, 0, 0, 1], [3.2, 0, 0, 0, 0]], wide: [[0, 0, 0, 0, 1], [0, 3.2, 0, 0, 0]] };
  const toks = adj => [...TOK, [adj, ...LAST[adj]]];
  function attend(T, i) { const q = T[i][2], s = T.slice(0, i + 1).map(t => t[1].reduce((a, v, k) => a + v * q[k], 0)), m = Math.max(...s), e = s.map(x => Math.exp(x - m)), z = e.reduce((a, b) => a + b, 0); return e.map(x => x / z); }
  function arcs(T, i, w, W = 640) {
    const step = W / T.length, X = k => step * (k + .5);
    return `<svg viewBox="0 0 ${W} 150" style="width:100%;font-family:var(--disp)" role="img" aria-label="Attention weights from ${esc(T[i][0])}">
      ${w.map((v, k) => k === i ? '' : `<path d="M${X(i)} 100 Q ${(X(i) + X(k)) / 2} ${100 - Math.abs(X(i) - X(k)) * .45} ${X(k)} 100" fill="none" stroke="var(--t)" stroke-width="${(1 + v * 16).toFixed(1)}" opacity="${(.25 + v * .75).toFixed(2)}"/>`).join('')}
      ${T.map((t, k) => `<text x="${X(k)}" y="126" text-anchor="middle" font-size="${k === i ? 17 : 14}" font-weight="${k === i ? 700 : 500}" fill="${k > i ? 'var(--rule)' : 'var(--ink)'}">${esc(t[0])}</text><text x="${X(k)}" y="145" text-anchor="middle" font-size="10" font-family="var(--label)" fill="var(--ink2)">${k <= i ? (w[k] * 100).toFixed(0) + '%' : ''}</text>`).join('')}</svg>`;
  }

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    el.innerHTML = `<div class="lbl" style="margin-bottom:6px">Attention from the last word</div><div id="ic-a"></div><p class="say" id="ic-s" style="min-height:0"></p>`;
    let adj = 'tired';
    const draw = () => { const t = toks(adj), i = t.length - 1, w = attend(t, i); el.querySelector('#ic-a').innerHTML = arcs(t, i, w); el.querySelector('#ic-s').innerHTML = `"${adj}" looks hardest at <b>${t[w.indexOf(Math.max(...w.slice(0, i)))][0]}</b>.`; };
    draw(); T.every(() => { adj = adj === 'tired' ? 'wide' : 'tired'; draw(); }, 2400);
  }

  /* ---------- Plate 1: tensor ---------- */
  function tensor(el) {
    const v = { b: 8, s: 4096, d: 4096 }; let prec = '16-bit';
    const PB = { '32-bit': 4, '16-bit': 2, '8-bit': 1, '4-bit': .5 };
    el.innerHTML = `<div class="ctrls">${slider('ts-b', 'Batch', 1, 64, 1, v.b)}</div><div class="ctrls">${slider('ts-s', 'Tokens per sequence', 128, 32768, 128, v.s)}</div><div class="ctrls">${slider('ts-d', 'Features per token', 512, 16384, 512, v.d)}</div><div class="ctrls" id="ts-p"></div><div class="split"><svg id="ts-g" viewBox="0 0 320 220" style="width:100%;max-width:380px"></svg><div><div id="ts-r"></div><p class="say" id="ts-say"></p></div></div>`;
    el.querySelector('#ts-p').appendChild(seg(Object.keys(PB), prec, x => { prec = x; draw(); }));
    [['ts-b', 'b'], ['ts-s', 's'], ['ts-d', 'd']].forEach(([id, k]) => el.querySelector('#' + id).addEventListener('input', e => { v[k] = +e.target.value; draw(); }));
    function draw() {
      const n = v.b * v.s * v.d, by = n * PB[prec];
      const w = 40 + Math.log2(v.s / 64) / 9 * 130, h = 30 + Math.log2(v.d / 256) / 6 * 110, dpt = 6 + Math.log2(v.b) * 9, ox = 60, oy = 200;
      el.querySelector('#ts-g').innerHTML = `<polygon points="${ox},${oy - h} ${ox + dpt},${oy - h - dpt * .7} ${ox + w + dpt},${oy - h - dpt * .7} ${ox + w},${oy - h}" fill="var(--p1)" stroke="var(--ink)" stroke-width="2"/><polygon points="${ox + w},${oy} ${ox + w},${oy - h} ${ox + w + dpt},${oy - h - dpt * .7} ${ox + w + dpt},${oy - dpt * .7}" fill="var(--p2)" stroke="var(--ink)" stroke-width="2"/><rect x="${ox}" y="${oy - h}" width="${w}" height="${h}" fill="var(--t)" stroke="var(--ink)" stroke-width="2"/>
        <text x="${ox + w / 2}" y="${oy + 16}" text-anchor="middle" font-size="11" font-family="var(--label)" fill="var(--ink)">${fmt(v.s)} tokens</text><text x="${ox - 8}" y="${oy - h / 2}" text-anchor="end" font-size="11" font-family="var(--label)" fill="var(--ink)">${fmt(v.d)}</text><text x="${ox + w + dpt + 4}" y="${oy - h - dpt * .7}" font-size="11" font-family="var(--label)" fill="var(--ink)">batch ${v.b}</text>`;
      el.querySelector('#ts-r').innerHTML = readout([['Shape', `[${v.b}, ${fmt(v.s)}, ${fmt(v.d)}]`], ['Numbers', sci(n)], ['Memory', bytes(by), true]]);
      el.querySelector('#ts-say').textContent = `One layer's activations for this batch take ${bytes(by)}. A model has dozens of layers, and training must keep many of these around for the backward pass, which is why activation memory is a real constraint.`;
      ['b', 's', 'd'].forEach(k => el.querySelector(`#ts-${k}-v`).textContent = fmt(v[k]));
    }
    draw();
  }

  /* ---------- Plate 2: attention ---------- */
  function attention(el) {
    let adj = 'tired', i = 10;
    el.innerHTML = `<div class="ctrls"><span class="lbl">Last word</span><span id="at-adj"></span></div><div class="lbl" style="margin:4px 0 6px">Click a word to make it the query</div><div id="at-w" style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px"></div><div id="at-a"></div><div class="split" style="margin-top:8px"><div id="at-b"></div><p class="say" id="at-say" style="margin-top:0"></p></div>`;
    el.querySelector('#at-adj').appendChild(seg(['tired', 'wide'], adj, x => { adj = x; draw(); }));
    function draw() {
      const T = toks(adj), w = attend(T, i);
      el.querySelector('#at-w').innerHTML = T.map((t, k) => `<button type="button" class="pbtn" data-k="${k}" aria-pressed="${k === i}" style="${k === i ? 'background:var(--t);color:var(--t-on)' : ''}">${esc(t[0])}</button>`).join('');
      el.querySelectorAll('#at-w button').forEach(b => b.addEventListener('click', () => { i = +b.dataset.k; draw(); }));
      el.querySelector('#at-a').innerHTML = arcs(T, i, w);
      const top = w.map((v, k) => [T[k][0], v, k]).filter(x => x[2] !== i).sort((a, b) => b[1] - a[1]).slice(0, 4);
      el.querySelector('#at-b').innerHTML = bars(top.map(([t, v], j) => [t, v, j === 0]), Math.max(.3, top[0] ? top[0][1] : 1));
      const name = T[i][0];
      el.querySelector('#at-say').innerHTML = i === 10 ? `"${adj}" describes something. Its query asks for ${adj === 'tired' ? 'something alive' : 'something with a width'}, which best matches the key of <b>${adj === 'tired' ? 'animal' : 'street'}</b>. Switch the word and watch the attention move.` : name === 'it' ? 'At "it", the sentence hasn\'t yet said which noun is meant, and attention is split between "animal" and "street". Causal attention can\'t peek ahead; the later word resolves it.' : i === 0 ? 'The first token can only attend to itself.' : `"${esc(name)}" spreads its attention according to how well its query matches each earlier key. Later words are greyed out: a language model may only look back.`;
    }
    draw();
  }

  /* ---------- Plate 3: KV cache ---------- */
  function kvcache(el) {
    const M = { '8B, grouped (32 layers, 8 KV heads)': [8, 32, 8], '70B, grouped (80 layers, 8 KV heads)': [70, 80, 8], '70B, no grouping (64 KV heads)': [70, 80, 64], '405B, grouped (126 layers, 8 KV heads)': [405, 126, 8] };
    let m = Object.keys(M)[1], ctx = 32000, users = 16, prec = '16-bit';
    el.innerHTML = `<div class="ctrls" id="kv-m"></div><div class="ctrls">${slider('kv-c', 'Context length', 0, 1000, 1, logSlider(ctx, 3, 5.1))}</div><div class="ctrls">${slider('kv-u', 'Conversations served at once', 1, 64, 1, users)}<span id="kv-p"></span></div><div id="kv-v"></div><div id="kv-r"></div><p class="say" id="kv-say"></p>`;
    el.querySelector('#kv-m').appendChild(seg(Object.keys(M), m, x => { m = x; draw(); }));
    el.querySelector('#kv-p').appendChild(seg(['16-bit', '8-bit'], prec, x => { prec = x; draw(); }));
    el.querySelector('#kv-c').addEventListener('input', e => { ctx = Math.round(fromLog(+e.target.value, 3, 5.1) / 1000) * 1000; draw(); });
    el.querySelector('#kv-u').addEventListener('input', e => { users = +e.target.value; draw(); });
    function draw() {
      const [p, L, H] = M[m], b = prec === '16-bit' ? 2 : 1, perTok = 2 * L * H * 128 * b, conv = perTok * ctx, cache = conv * users, wts = p * 1e9 * b, tot = cache + wts, gpus = Math.ceil(tot / 80e9);
      el.querySelector('#kv-c-v').textContent = fmt(ctx); el.querySelector('#kv-u-v').textContent = users;
      const W = 600, sc = W / Math.max(tot, 1);
      el.querySelector('#kv-v').innerHTML = `<div class="lbl" style="margin:6px 0">GPU memory needed (one row is ${gpus} × 80 GB)</div><div style="display:flex;height:34px;border:2px solid var(--ink)"><div style="width:${wts / tot * 100}%;background:var(--ink);color:var(--paper);font:700 11px var(--label);display:grid;place-items:center;text-transform:uppercase;overflow:hidden;white-space:nowrap">weights</div><div style="flex:1;background:var(--t);color:var(--t-on);font:700 11px var(--label);display:grid;place-items:center;text-transform:uppercase;overflow:hidden;white-space:nowrap">KV cache</div></div>`;
      el.querySelector('#kv-r').innerHTML = readout([['Per token', bytes(perTok)], ['Per conversation', bytes(conv)], ['All conversations', bytes(cache), true], ['Weights', bytes(wts)], ['80 GB GPUs needed', gpus]]);
      el.querySelector('#kv-say').textContent = cache > wts ? 'The cache now outweighs the model itself. This is why long contexts and many simultaneous users are expensive: the limit is memory, not arithmetic.' : m.includes('no grouping') ? 'Without grouped-query attention each layer keeps 64 sets of keys and values instead of 8: an eight-times bigger cache.' : 'Try a longer context or more conversations and watch the cache overtake the weights.';
    }
    draw();
  }

  /* ---------- Plate 4: mixture of experts ---------- */
  function moe(el) {
    const S = 'The router sends each token to its best experts only'.split(' ');
    let mode = 'Mixture of experts (top 2 of 8)';
    const score = (t, e) => { let h = 2166136261; for (const c of t + '|' + e + '|' + t.length) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
    el.innerHTML = `<div class="ctrls" id="mo-m"></div><div id="mo-g" style="overflow-x:auto"></div><div id="mo-r"></div><p class="say" id="mo-say"></p>`;
    el.querySelector('#mo-m').appendChild(seg(['Dense (one big feed-forward layer)', 'Mixture of experts (top 2 of 8)'], mode, x => { mode = x; draw(); }));
    function draw() {
      const dense = mode.startsWith('Dense'), E = 8, load = new Array(E).fill(0);
      const rows = S.map(t => { const sc = Array.from({ length: E }, (_, e) => score(t.toLowerCase(), 'e' + e)); const top = dense ? [...Array(E).keys()] : sc.map((v, e) => [v, e]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1]); top.forEach(e => load[e]++); return [t, top]; });
      el.querySelector('#mo-g').innerHTML = `<table style="min-width:520px"><thead><tr><th>Token</th>${Array.from({ length: E }, (_, e) => `<th style="text-align:center">E${e + 1}</th>`).join('')}</tr></thead><tbody>${rows.map(([t, top]) => `<tr><td style="font-weight:700">${esc(t)}</td>${Array.from({ length: E }, (_, e) => `<td style="text-align:center;background:${top.includes(e) ? (dense ? 'var(--t-tint)' : 'var(--t)') : 'transparent'};color:${top.includes(e) && !dense ? 'var(--t-on)' : 'var(--ink)'}">${top.includes(e) ? '●' : ''}</td>`).join('')}</tr>`).join('')}<tr><td class="lbl">Load</td>${load.map(l => `<td style="text-align:center;font:700 13px var(--label)">${l}</td>`).join('')}</tr></tbody></table>`;
      const total = 47, active = dense ? 47 : 13;
      el.querySelector('#mo-r').innerHTML = readout([['Total parameters', total + 'B'], ['Active per token', active + 'B', true], ['Compute per token', `~${2 * active} GFLOPs`], ['Memory for weights (16-bit)', `~${total * 2} GB`]]);
      el.querySelector('#mo-say').textContent = dense ? 'Every token goes through all of the feed-forward weights. Simple, but compute per token grows with the whole model.' : 'Each token uses only its two highest-scoring experts. Compute per token falls to about a quarter, but all eight experts must still sit in memory. Uneven loads (look at the bottom row) are why routers are trained to balance work. The routing here is a stand-in hash, not a trained router.';
    }
    draw();
  }

  /* ---------- Plate 5: training run ---------- */
  function train(el) {
    const PRE = { '7B on 2T tokens': [7e9, 2e12, 1024], '70B on 15T tokens': [70e9, 15e12, 8192], '405B on 15.6T tokens': [405e9, 15.6e12, 16384] };
    let N = 70e9, D = 15e12, G = 8192;
    el.innerHTML = `<div class="ctrls" id="tn-p"></div><div class="ctrls">${slider('tn-n', 'Parameters', 0, 1000, 1, logSlider(N, 9, 12))}</div><div class="ctrls">${slider('tn-d', 'Training tokens', 0, 1000, 1, logSlider(D, 11, 13.5))}</div><div class="ctrls">${slider('tn-g', 'GPUs', 0, 1000, 1, logSlider(G, 1.5, 5))}</div><div id="tn-r"></div><p class="say" id="tn-say"></p>`;
    el.querySelector('#tn-p').appendChild(seg(Object.keys(PRE), Object.keys(PRE)[1], x => { [N, D, G] = PRE[x]; sync(); draw(); }));
    const sync = () => { el.querySelector('#tn-n').value = logSlider(N, 9, 12); el.querySelector('#tn-d').value = logSlider(D, 11, 13.5); el.querySelector('#tn-g').value = logSlider(G, 1.5, 5); };
    el.querySelector('#tn-n').addEventListener('input', e => { N = fromLog(+e.target.value, 9, 12); draw(); });
    el.querySelector('#tn-d').addEventListener('input', e => { D = fromLog(+e.target.value, 11, 13.5); draw(); });
    el.querySelector('#tn-g').addEventListener('input', e => { G = Math.round(fromLog(+e.target.value, 1.5, 5)); draw(); });
    function draw() {
      const F = 6 * N * D, gpuDays = F / (4e14 * 86400), days = gpuDays / G, mem = 16 * N, minG = Math.ceil(mem / 80e9);
      el.querySelector('#tn-n-v').textContent = N >= 1e12 ? (N / 1e12).toFixed(1) + 'T' : (N / 1e9).toFixed(N < 1e10 ? 1 : 0) + 'B';
      el.querySelector('#tn-d-v').textContent = (D / 1e12).toFixed(D < 1e12 ? 2 : 1) + 'T';
      el.querySelector('#tn-g-v').textContent = fmt(G);
      el.querySelector('#tn-r').innerHTML = readout([['Training FLOPs', sci(F), true], ['GPU-days', fmt(gpuDays)], ['Wall-clock days', days < 1 ? (days * 24).toFixed(1) + ' hours' : fmt(days)], ['Training state', bytes(mem)], ['GPUs just to hold it', fmt(minG)], ['Tokens per parameter', fmt(D / N)]]);
      el.querySelector('#tn-say').textContent = G < minG ? `Not enough GPUs: the training state alone needs at least ${fmt(minG)} cards of 80 GB, before activations.` : days > 365 ? 'This would take more than a year on these GPUs. Labs add GPUs, but communication overhead grows too.' : `About ${fmt(days)} days on ${fmt(G)} GPUs, if nothing breaks. At this scale, hardware failures during the run are routine and must be planned for.`;
    }
    draw();
  }

  /* ---------- Plate 6: scaling laws ---------- */
  function scaling(el) {
    const E = 1.82, A = 482.01, B = 2085.43, al = .3478, be = .3658, L = (n, d) => E + A / n ** al + B / d ** be;
    let C = 1e24, n = 3e10;
    el.innerHTML = `<div class="ctrls">${slider('sc-c', 'Compute budget (FLOPs)', 0, 1000, 1, logSlider(C, 20, 26))}</div><div class="ctrls">${slider('sc-n', 'Spend it on a model of', 0, 1000, 1, 500)}</div><svg id="sc-g" viewBox="0 0 560 240" style="width:100%;border:2px solid var(--ink);background:var(--paper)"></svg><div id="sc-r"></div><p class="say" id="sc-say"></p>`;
    const nRange = () => [Math.log10(Math.sqrt(C / 6 / 1e4)), Math.log10(Math.sqrt(C / 6 / .1))];
    el.querySelector('#sc-c').addEventListener('input', e => { C = fromLog(+e.target.value, 20, 26); draw(); });
    el.querySelector('#sc-n').addEventListener('input', () => draw());
    function draw() {
      const [lo, hi] = nRange(); n = 10 ** (lo + (hi - lo) * (+el.querySelector('#sc-n').value) / 1000);
      const pts = []; let best = null;
      for (let i = 0; i <= 200; i++) { const nn = 10 ** (lo + (hi - lo) * i / 200), dd = C / (6 * nn), l = L(nn, dd); pts.push([nn, l]); if (!best || l < best[1]) best = [nn, l]; }
      const ls = pts.map(p => p[1]), ymin = Math.min(...ls), ymax = Math.min(Math.max(...ls), ymin + 1.2);
      const X = v => 30 + (Math.log10(v) - lo) / (hi - lo) * 510, Y = v => 220 - (clamp(v, ymin, ymax) - ymin) / (ymax - ymin) * 200;
      const d = C / (6 * n);
      el.querySelector('#sc-g').innerHTML = `<path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('')}" fill="none" stroke="var(--ink)" stroke-width="3"/><circle cx="${X(best[0])}" cy="${Y(best[1])}" r="7" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/><circle cx="${X(n)}" cy="${Y(L(n, d))}" r="9" fill="var(--t)" stroke="var(--ink)" stroke-width="2.5"/>
        <text x="30" y="236" font-size="11" font-family="var(--label)" fill="var(--ink2)">smaller model, more data</text><text x="540" y="236" text-anchor="end" font-size="11" font-family="var(--label)" fill="var(--ink2)">bigger model, less data</text><text x="${X(best[0])}" y="${Y(best[1]) + 26}" text-anchor="middle" font-size="11" font-family="var(--label)" fill="var(--ink)">optimum</text>`;
      const fmtN = v => v >= 1e12 ? (v / 1e12).toFixed(1) + 'T' : v >= 1e9 ? (v / 1e9).toFixed(1) + 'B' : (v / 1e6).toFixed(0) + 'M';
      el.querySelector('#sc-c-v').innerHTML = sci(C); el.querySelector('#sc-n-v').textContent = fmtN(n);
      el.querySelector('#sc-r').innerHTML = readout([['Parameters', fmtN(n)], ['Tokens', fmtN(d)], ['Tokens per parameter', fmt(d / n)], ['Predicted loss', L(n, d).toFixed(3), true], ['Best possible at this budget', best[1].toFixed(3)], ['Optimal tokens per parameter', fmt(C / (6 * best[0]) / best[0])]]);
      el.querySelector('#sc-say').textContent = Math.abs(Math.log10(n / best[0])) < .15 ? 'Near the bottom of the curve: the budget is split close to the compute-optimal balance.' : n > best[0] ? 'Too big for the budget: the model is starved of data, so it can\'t use its size.' : 'Too small: lots of data, but not enough capacity to learn from it.';
    }
    draw();
  }

  return SMK.plates({ cover, tensor, attention, kvcache, moe, train, scaling });
})();
