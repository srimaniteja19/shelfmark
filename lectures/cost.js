window.SM_PLATES = (() => {
  const { esc, fmt, rng, gauss, money, clamp, seg, readout, slider } = SMK;
  const pct = v => Math.round(v * 100) + '%';
  const DATA = {"cache": [["How do I cancel my order?", "Open Orders, choose the order and press Cancel. Orders that have shipped can't be cancelled; return them instead."], ["How do I reset my password?", "Use 'Forgot password' on the sign-in page; we'll email a reset link that works for one hour."], ["What are your opening hours?", "Stores are open 9:00 to 18:00 Monday to Saturday, and 10:00 to 16:00 on Sunday."], ["Do you ship to Canada?", "Yes. Orders to Canada take 5 to 8 business days, and duties are included in the price."], ["How long does a tune-up take?", "A standard tune-up takes two working days; the express tune-up is same day if you drop off before 10:00."]], "inc": [["How can I cancel an order?", 0, 1.0, true], ["Cancel my order please", 0, 0.924, true], ["How do I cancel my subscription?", 0, 0.744, false], ["How do I change my order?", 0, 0.816, false], ["I forgot my password, how do I reset it?", 1, 0.902, true], ["How do I change my password?", 1, 0.714, true], ["How do I reset my bike computer?", 1, 0.653, false], ["When are you open?", 2, 0.804, true], ["What time do you close on Sunday?", 2, 0.863, true], ["What are your delivery hours?", 2, 0.833, false], ["Can you ship to Canada?", 3, 1.0, true], ["Do you ship to Mexico?", 3, 0.82, false], ["How long does shipping to Canada take?", 3, 0.825, true], ["How long does a tune-up take?", 4, 1.0, true], ["How long does a wheel build take?", 4, 0.866, false], ["How much does a tune-up cost?", 4, 0.822, false]]};

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    const P = [['System', 2500], ['Tools', 3500], ['History', 6000], ['Docs', 4800], ['Answer', 2250]];
    el.innerHTML = `<div id="cc-b" style="display:flex;height:64px;border:3px solid var(--ink);max-width:420px;margin:0 auto"></div><div class="lbl" id="cc-l" style="text-align:center;margin-top:12px"></div>`;
    let on = false;
    const draw = () => { const S = P.map(([n, v], i) => [n, on && i < 2 ? v * .1 : v]), tot = S.reduce((a, b) => a + b[1], 0);
      el.querySelector('#cc-b').innerHTML = S.map(([n, v], i) => `<div style="flex:${v};background:${i < 2 ? 'var(--t)' : i === 4 ? 'var(--ink)' : 'var(--paper)'};border-right:2px solid var(--ink);display:grid;place-items:center;overflow:hidden;font:700 10px var(--label);color:${i === 4 ? 'var(--paper)' : i < 2 ? 'var(--t-on)' : 'var(--ink)'};transition:flex .8s">${v > 1200 ? n.toUpperCase() : ''}</div>`).join('');
      el.querySelector('#cc-l').textContent = on ? 'Prefix cached' : 'Full price'; on = !on; };
    draw(); T.every(draw, 2000);
  }

  /* ---------- Plate 1: token budget + caching ---------- */
  function budget(el) {
    const on = new Set(), IN = 3 / 1e6, OUT = 15 / 1e6;
    const FIX = [['trim', 'Summarise old history'], ['top3', 'Top 3 chunks, not 8'], ['cap', 'Ask for concise answers'], ['cache', 'Cache the stable prefix']];
    el.innerHTML = `<div class="ctrls" id="bu-t"></div><div id="bu-b"></div><div id="bu-o"></div>`;
    el.querySelector('#bu-t').innerHTML = FIX.map(([k, l]) => `<button type="button" class="pbtn" data-k="${k}" aria-pressed="false">${l}</button>`).join('');
    el.querySelector('#bu-t').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); b.classList.toggle('go', on.has(k)); draw(); });
    function draw() {
      const parts = [['System prompt', 2500, 'in', true], ['Tool definitions', 3500, 'in', true], ['History', on.has('trim') ? 1500 : 6000, 'in'], ['Retrieved chunks', on.has('top3') ? 1800 : 4800, 'in'], ['Question', 60, 'in'], ['Answer', on.has('cap') ? 250 : 450, 'out']];
      const cost = parts.map(([n, t, k, st]) => k === 'out' ? t * OUT : st && on.has('cache') ? t * IN * .1 : t * IN), tot = cost.reduce((a, b) => a + b, 0);
      const base = (2500 + 3500 + 6000 + 4800 + 60) * IN + 450 * OUT;
      el.querySelector('#bu-b').innerHTML = `<div class="lbl" style="margin-bottom:6px">Tokens</div><div style="display:flex;border:2px solid var(--ink);height:40px">${parts.map(([n, t, k, st], i) => `<div title="${n}: ${fmt(t)}" style="flex:${t};background:${k === 'out' ? 'var(--ink)' : st && on.has('cache') ? 'var(--t-tint)' : 'var(--t)'};border-right:2px solid var(--ink);transition:flex .5s"></div>`).join('')}</div><div class="lbl" style="margin:12px 0 6px">Cost</div><div style="display:flex;border:2px solid var(--ink);height:40px">${parts.map(([n, t, k, st], i) => `<div title="${n}: ${money(cost[i])}" style="flex:${cost[i] * 1e6};background:${k === 'out' ? 'var(--ink)' : st && on.has('cache') ? 'var(--t-tint)' : 'var(--t)'};border-right:2px solid var(--ink);transition:flex .5s"></div>`).join('')}</div><div class="tw" style="margin-top:12px"><table><thead><tr><th>Part</th><th style="text-align:right">Tokens</th><th style="text-align:right">Cost</th></tr></thead><tbody>${parts.map(([n, t, k, st], i) => `<tr><td>${n}${st && on.has('cache') ? ' (cache read)' : ''}${k === 'out' ? ' (output)' : ''}</td><td style="text-align:right">${fmt(t)}</td><td style="text-align:right">${money(cost[i])}</td></tr>`).join('')}</tbody></table></div>`;
      el.querySelector('#bu-o').innerHTML = readout([['Per request', '$' + tot.toFixed(4)], ['Per million requests', '$' + fmt(tot * 1e6)], ['Saved', pct(1 - tot / base), tot < base * .6]]);
    }
    draw();
  }

  /* ---------- Plate 2: semantic cache ---------- */
  function semcache(el) {
    let th = .8;
    el.innerHTML = `<div class="ctrls">${slider('sc-t', 'Similarity threshold', .6, 1, .01, th)}</div><div id="sc-l" style="display:grid;gap:4px"></div><div id="sc-o"></div>`;
    const s = el.querySelector('#sc-t'); s.addEventListener('input', () => { th = +s.value; draw(); });
    const INC = [...DATA.inc].sort((a, b) => b[2] - a[2]);
    function draw() {
      el.querySelector('#sc-t-v').textContent = th.toFixed(2);
      let good = 0, bad = 0;
      el.querySelector('#sc-l').innerHTML = INC.map(([q, ci, sim, ok]) => { const hit = sim >= th; if (hit) ok ? good++ : bad++;
        return `<div style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) 54px 100px;gap:8px;align-items:center;border:2px solid var(--ink);padding:5px 9px;font:400 13.5px/1.35 var(--read);${hit ? (ok ? 'background:var(--t);color:var(--t-on)' : 'background:var(--ink);color:var(--paper)') : ''}"><span>${esc(q)}</span><span style="opacity:.8">≈ ${esc(DATA.cache[ci][0])}</span><span style="font:700 12px var(--label);text-align:right">${sim.toFixed(2)}</span><span style="font:700 11px var(--label);text-transform:uppercase;text-align:right">${hit ? (ok ? 'right hit' : 'wrong hit') : 'call model'}</span></div>`; }).join('');
      el.querySelector('#sc-o').innerHTML = readout([['Cache hits', good + bad + ' of ' + INC.length], ['Right answers from cache', good], ['Wrong answers served', bad, bad === 0], ['Model calls saved', pct((good + bad) / INC.length)]]);
    }
    draw();
  }

  /* ---------- Plate 3: cost per user ---------- */
  function peruser(el) {
    let mean = 300, cpq = .01, price = 20;
    el.innerHTML = `<div class="ctrls">${slider('pu-m', 'Average queries per user per month', 50, 2000, 50, mean)}</div><div class="ctrls">${slider('pu-c', 'Cost per query (cents)', .1, 5, .1, cpq * 100)}</div><div class="ctrls">${slider('pu-p', 'Plan price per month ($)', 5, 50, 1, price)}</div><div id="pu-g"></div><div id="pu-o"></div>`;
    [['pu-m', v => mean = v], ['pu-c', v => cpq = v / 100], ['pu-p', v => price = v]].forEach(([id, f]) => { const e = el.querySelector('#' + id); e.addEventListener('input', () => { f(+e.value); draw(); }); });
    const r = rng(6), Z = Array.from({ length: 10000 }, () => gauss(r)).sort((a, b) => a - b), SIG = 1.5;
    function draw() {
      el.querySelector('#pu-m-v').textContent = fmt(mean); el.querySelector('#pu-c-v').textContent = (cpq * 100).toFixed(1) + '¢'; el.querySelector('#pu-p-v').textContent = '$' + price;
      const mu = Math.log(mean) - SIG * SIG / 2, C = Z.map(z => Math.exp(mu + SIG * z) * cpq), tot = C.reduce((a, b) => a + b, 0), N = C.length;
      const loss = C.filter(c => c > price).length, top1 = C.slice(-100).reduce((a, b) => a + b, 0), margin = N * price - tot;
      let acc = 0;
      const W = 560, H = 170, X = i => 40 + i / N * (W - 50), Y = v => 10 + (1 - v) * (H - 30); let d = 'M40 ' + Y(0);
      for (let i = 0; i < N; i += 50) { for (let j = i; j < i + 50; j++) acc += C[j]; d += `L${X(i + 50).toFixed(1)} ${Y(acc / tot).toFixed(1)}`; }
      const be = C.findIndex(c => c > price);
      el.querySelector('#pu-g').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Cumulative share of cost against share of users"><path d="M40 ${Y(0)}H${W - 10}M40 ${Y(0)}V10" stroke="var(--ink)" stroke-width="2"/><path d="M40 ${Y(0)}L${X(N)} ${Y(1)}" stroke="var(--ink)" stroke-width="1" stroke-dasharray="4 4"/>${be >= 0 ? `<rect x="${X(be)}" y="10" width="${X(N) - X(be)}" height="${H - 30}" fill="var(--ink)" opacity=".12"/>` : ''}<path d="${d}" fill="none" stroke="var(--t)" stroke-width="5"/><path d="${d}" fill="none" stroke="var(--ink)" stroke-width="1"/><text x="44" y="22" font-size="10" font-family="var(--label)" fill="var(--ink)">SHARE OF TOTAL COST ↑</text><text x="${W - 12}" y="${H - 6}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">USERS, LIGHTEST → HEAVIEST</text></svg><div class="hint">The shaded band is users who cost more than they pay. The dashed line is what even usage would look like.</div>`;
      el.querySelector('#pu-o').innerHTML = readout([['Average cost per user', money(tot / N)], ['Users who cost more than they pay', pct(loss / N)], ['Cost from the top 1% of users', pct(top1 / tot)], ['Monthly margin, 10k users', (margin < 0 ? '−$' : '$') + fmt(Math.abs(margin)), margin > 0]]);
    }
    draw();
  }

  /* ---------- Plate 4: speculative decoding ---------- */
  function spec(el) {
    let a = .75, k = 4, c = .08;
    el.innerHTML = `<div class="ctrls">${slider('sd-a', 'Acceptance rate α', .3, .95, .05, a)}</div><div class="ctrls">${slider('sd-k', 'Tokens drafted per step k', 1, 10, 1, k)}</div><div class="ctrls">${slider('sd-c', 'Draft model cost per token (× target pass)', .02, .3, .01, c)}</div><div id="sd-s" style="display:flex;flex-wrap:wrap;gap:3px;margin-top:6px"></div><div class="hint">One simulated run: each group is one target pass. Coloured = accepted draft tokens, black = the target's own token.</div><div id="sd-o"></div>`;
    [['sd-a', v => a = v], ['sd-k', v => k = v], ['sd-c', v => c = v]].forEach(([id, f]) => { const e = el.querySelector('#' + id); e.addEventListener('input', () => { f(+e.value); draw(); }); });
    const E = (a, k) => (1 - Math.pow(a, k + 1)) / (1 - a), sp = (a, k, c) => E(a, k) / (1 + k * c);
    function draw() {
      el.querySelector('#sd-a-v').textContent = a.toFixed(2); el.querySelector('#sd-k-v').textContent = k; el.querySelector('#sd-c-v').textContent = c.toFixed(2);
      const r = rng(3); let html = '', n = 0, passes = 0;
      while (n < 60) { let acc = 0; while (acc < k && r() < a) acc++; passes++; html += `<span style="display:inline-flex;gap:2px;padding:2px;border:2px solid var(--ink)">${'<i style="width:10px;height:16px;background:var(--t);display:block"></i>'.repeat(acc)}<i style="width:10px;height:16px;background:var(--ink);display:block"></i></span>`; n += acc + 1; }
      el.querySelector('#sd-s').innerHTML = html;
      let best = 1; for (let j = 1; j <= 10; j++) if (sp(a, j, c) > sp(a, best, c)) best = j;
      el.querySelector('#sd-o').innerHTML = readout([['Tokens per target pass', E(a, k).toFixed(2)], ['Speed-up', sp(a, k, c).toFixed(2) + '×', sp(a, k, c) > 1.5], ['Best k here', best], ['Passes this run', passes + ' for ' + n + ' tokens']]);
    }
    draw();
  }

  /* ---------- Plate 5: quantisation ---------- */
  function quant(el) {
    let bits = 4, grp = 1;
    const r = rng(14), Wt = Float64Array.from({ length: 4096 }, () => { const w = gauss(r) * .02; return r() < .005 ? w * 12 : w; });
    const sd = Math.sqrt(Wt.reduce((a, w) => a + w * w, 0) / Wt.length);
    el.innerHTML = `<div class="ctrls" id="qz-b"></div><div class="ctrls" id="qz-g"></div><div id="qz-h"></div><div id="qz-o"></div>`;
    el.querySelector('#qz-b').appendChild(seg(['8-bit', '6-bit', '4-bit', '3-bit', '2-bit'], '4-bit', v => { bits = parseInt(v); draw(); }));
    el.querySelector('#qz-g').appendChild(seg(['One scale per tensor', 'One scale per 64 weights'], 'One scale per 64 weights', (_, i) => { grp = i; draw(); }));
    function q(ws) { const L = Math.pow(2, bits - 1) - 1, out = new Float64Array(ws.length), G = grp ? 64 : ws.length;
      for (let s = 0; s < ws.length; s += G) { let m = 0; for (let i = s; i < Math.min(ws.length, s + G); i++) m = Math.max(m, Math.abs(ws[i])); const sc = m / L || 1; for (let i = s; i < Math.min(ws.length, s + G); i++) out[i] = Math.round(ws[i] / sc) * sc; } return out; }
    function draw() {
      const Q = q(Wt); let e = 0; for (let i = 0; i < Wt.length; i++) e += (Wt[i] - Q[i]) ** 2; const rel = Math.sqrt(e / Wt.length) / sd;
      const W = 560, H = 140, lo = -.08, hi = .08, B = 80, hist = new Array(B).fill(0), hq = new Array(B).fill(0);
      Wt.forEach(w => { const b = Math.floor((w - lo) / (hi - lo) * B); if (b >= 0 && b < B) hist[b]++; }); Q.forEach(w => { const b = Math.floor((w - lo) / (hi - lo) * B); if (b >= 0 && b < B) hq[b]++; });
      const mx = Math.max(...hist, ...hq), bw = (W - 20) / B;
      el.querySelector('#qz-h').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Histogram of original and quantised weights">${hist.map((v, i) => `<rect x="${10 + i * bw}" y="${H - 18 - v / mx * (H - 28)}" width="${bw - 1}" height="${v / mx * (H - 28)}" fill="var(--t)" stroke="var(--ink)" stroke-width=".6"/>`).join('')}${hq.map((v, i) => v ? `<rect x="${10 + i * bw + bw * .3}" y="${H - 18 - v / mx * (H - 28)}" width="${bw * .4}" height="${v / mx * (H - 28)}" fill="var(--ink)"/>` : '').join('')}<path d="M10 ${H - 18}H${W - 10}" stroke="var(--ink)" stroke-width="2"/><text x="10" y="${H - 4}" font-size="10" font-family="var(--label)" fill="var(--ink)">−0.08</text><text x="${W - 10}" y="${H - 4}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">+0.08 (OUTLIERS BEYOND)</text></svg><div class="hint">Coloured: original weights. Black: where they land after quantisation. With one scale per tensor, the outliers stretch the scale and most weights collapse onto a few levels.</div>`;
      const eff = bits + (grp ? 16 / 64 : 0);
      el.querySelector('#qz-o').innerHTML = readout([['Levels available', Math.pow(2, bits) - 1], ['Relative error', (rel * 100).toFixed(1) + '%', rel < .1], ['Bits per weight incl. scales', eff.toFixed(2)], ['70B model weights', Math.round(70 * eff / 8) + ' GB (16-bit: 140 GB)']]);
    }
    draw();
  }

  /* ---------- Plate 6: load shedding ---------- */
  const POL = ['Accept everything', 'Bounded queue', 'Shed low priority first'];
  function shed(el) {
    let p = 0;
    el.innerHTML = `<div class="ctrls" id="sh-p"></div><div id="sh-c"></div><div id="sh-o"></div>`;
    el.querySelector('#sh-p').appendChild(seg(POL, POL[0], (_, i) => { p = i; draw(); }));
    function draw() {
      const r = rng(19), T = 300, CAP = 10, TO = 15; let Q = [], retry = [], done = [], wasted = 0, rej = 0; const depth = [];
      let total = 0, hiTot = 0;
      for (let t = 0; t < T; t++) {
        const lam = t >= 60 && t < 180 ? 20 : 7, n = Math.round(lam + (r() - .5) * 4), arrivals = [];
        for (let i = 0; i < n; i++) { const hi = r() < 1 / 3; arrivals.push({ t, hi, first: t }); total++; if (hi) hiTot++; }
        retry = retry.filter(x => { if (x.at <= t) { arrivals.push({ t, hi: x.hi, first: x.first, retried: true }); return false; } return true; });
        arrivals.forEach(a => {
          if (p === 1 && Q.length >= 60) { rej++; if (!a.retried) retry.push({ at: t + 5, hi: a.hi, first: a.first }); return; }
          if (p === 2 && ((Q.length >= 30 && !a.hi) || Q.length >= 100)) { rej++; if (!a.retried && a.hi) retry.push({ at: t + 5, hi: a.hi, first: a.first }); return; }
          Q.push(a); });
        if (p === 2) Q.sort((x, y) => (y.hi - x.hi) || (x.t - y.t));
        let served = 0;
        while (served < CAP && Q.length) { const a = Q.shift(); const waited = t - a.t; if (waited > TO) { if (p === 0) { wasted++; served++; } continue; } served++; done.push({ ok: t - a.first <= TO + 6, hi: a.hi, lat: t - a.first + 1 }); }
        if (p === 0) { /* clients that gave up retry once */ Q.forEach(a => { if (t - a.t === TO && !a.retried) retry.push({ at: t + 2, hi: a.hi, first: a.first }); }); }
        depth.push(Q.length);
      }
      const W = 560, H = 140, mx = Math.max(20, ...depth), X = t => 40 + t / T * (W - 50), Y = v => 8 + (1 - v / mx) * (H - 28);
      el.querySelector('#sh-c').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Queue length over time"><rect x="${X(60)}" y="8" width="${X(180) - X(60)}" height="${H - 28}" fill="var(--t-tint)"/><path d="M40 ${Y(0)}H${W - 10}M40 ${Y(0)}V8" stroke="var(--ink)" stroke-width="2"/><path d="${depth.map((v, t) => `${t ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v).toFixed(1)}`).join('')} L${X(T)} ${Y(0)} L40 ${Y(0)}Z" fill="var(--t)" stroke="var(--ink)" stroke-width="2"/><text x="${X(62)}" y="22" font-size="10" font-family="var(--label)" fill="var(--ink)">2× TRAFFIC</text><text x="36" y="16" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">${mx}</text></svg><div class="hint">Requests waiting in the queue. Clients give up after ${TO} seconds.</div>`;
      const ok = done.filter(d => d.lat <= TO), hiOk = ok.filter(d => d.hi).length;
      el.querySelector('#sh-o').innerHTML = readout([['Answered in time', pct(ok.length / total)], ['High priority answered in time', pct(hiOk / hiTot), hiOk / hiTot > .9], ['Rejected quickly', fmt(rej)], ['Capacity wasted on abandoned requests', fmt(wasted)]]);
    }
    draw();
  }

  return SMK.plates({ cover, budget, semcache, peruser, spec, quant, shed });
})();
