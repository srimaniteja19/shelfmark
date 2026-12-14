window.SM_PLATES = (() => {
  const { esc, fmt, rng, clamp, seg, readout, slider } = SMK;
  const pct = v => Math.round(v * 100) + '%';
  const axis = (W, H, x0 = 40) => `<path d="M${x0} ${H - 20}H${W - 10}M${x0} ${H - 20}V8" stroke="var(--ink)" stroke-width="2"/>`;
  function poisson(r, lam) { let L = Math.exp(-lam), k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    const M = ['Large', 'Medium', 'Small'];
    el.innerHTML = `<svg viewBox="0 0 320 200" style="width:100%;max-width:380px;display:block;margin:0 auto" role="img" aria-label="Requests passing through a gateway to three models"><rect x="130" y="60" width="60" height="80" fill="var(--t)" stroke="var(--ink)" stroke-width="3"/><text x="160" y="104" text-anchor="middle" font-size="10" font-weight="700" font-family="var(--label)" fill="var(--t-on)">GATEWAY</text>${M.map((m, i) => `<rect x="240" y="${30 + i * 52}" width="70" height="36" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/><text x="275" y="${52 + i * 52}" text-anchor="middle" font-size="10" font-weight="700" font-family="var(--label)" fill="var(--ink)">${m.toUpperCase()}</text><path d="M190 100L240 ${48 + i * 52}" stroke="var(--ink)" stroke-width="2"/>`).join('')}${[0, 1, 2, 3].map(i => `<rect x="14" y="${36 + i * 34}" width="60" height="24" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/><path d="M74 ${48 + i * 34}L130 100" stroke="var(--ink)" stroke-width="2"/>`).join('')}<circle id="gc-d" r="6" fill="var(--t)" stroke="var(--ink)" stroke-width="2"/></svg>`;
    const d = el.querySelector('#gc-d'), r = rng(2); let id = null;
    const go = () => { const a = Math.floor(r() * 4), b = r() < .6 ? 2 : r() < .7 ? 1 : 0; const P = [[74, 48 + a * 34], [130, 100], [190, 100], [240, 48 + b * 52]]; let t = 0; clearInterval(id); id = setInterval(() => { t += .05; if (t >= 3) { clearInterval(id); return; } const s = Math.floor(t), f = t - s, A = P[s], B = P[s + 1]; d.setAttribute('cx', A[0] + (B[0] - A[0]) * f); d.setAttribute('cy', A[1] + (B[1] - A[1]) * f); }, 30); };
    go(); T.every(go, 2000);
  }

  /* ---------- Plate 1: gateway quotas ---------- */
  function gateway(el) {
    let mode = 0, burst = 3;
    const TEAMS = [['Support bot', .6, .8], ['Search', .4, .6], ['Batch job', 0, .3]];
    el.innerHTML = `<div class="ctrls" id="gw-m"></div><div class="ctrls">${slider('gw-b', 'Batch job requests per second', 0, 6, .5, burst)}</div><div id="gw-c"></div><div id="gw-o"></div>`;
    el.querySelector('#gw-m').appendChild(seg(['Direct to provider', 'Gateway with team quotas'], 'Direct to provider', (_, i) => { mode = i; draw(); }));
    const sb = el.querySelector('#gw-b'); sb.addEventListener('input', () => { burst = +sb.value; draw(); });
    function draw() {
      el.querySelector('#gw-b-v').textContent = burst;
      const r = rng(17), SEC = 60, PROV = 1.6; let prov = 8; const team = TEAMS.map(() => 4), ok = TEAMS.map(() => 0), tot = TEAMS.map(() => 0), fails = [];
      for (let s = 0; s < SEC; s++) {
        prov = Math.min(8, prov + PROV); TEAMS.forEach((t, i) => team[i] = Math.min(4, team[i] + t[2]));
        const reqs = []; TEAMS.forEach((t, i) => { const lam = i === 2 ? (s >= 15 ? burst : 0) : t[1]; const n = poisson(r, lam); for (let k = 0; k < n; k++) reqs.push(i); });
        for (let k = reqs.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [reqs[k], reqs[j]] = [reqs[j], reqs[k]]; }
        const f = [0, 0, 0];
        reqs.forEach(i => { tot[i]++; if (mode === 1) { if (team[i] < 1) { f[i]++; return; } team[i]--; } if (prov >= 1) { prov--; ok[i]++; } else f[i]++; });
        fails.push(f);
      }
      const W = 560, H = 140, bw = (W - 50) / SEC, mx = Math.max(4, ...fails.map(f => f[0] + f[1] + f[2]));
      let svg = axis(W, H); fails.forEach((f, s) => { let y = H - 20; [0, 1, 2].forEach(i => { const h = f[i] / mx * (H - 30); if (h > 0) svg += `<rect x="${40 + s * bw}" y="${y - h}" width="${bw - 1}" height="${h}" fill="${i === 2 ? 'var(--ink)' : i === 0 ? 'var(--t)' : 'var(--t-tint)'}" stroke="var(--ink)" stroke-width=".8"/>`; y -= h; }); });
      svg += `<text x="44" y="16" font-size="10" font-family="var(--label)" fill="var(--ink)">REJECTED REQUESTS PER SECOND</text><text x="${40 + 15 * bw}" y="${H - 6}" font-size="10" font-family="var(--label)" fill="var(--ink)">BATCH JOB STARTS</text>`;
      el.querySelector('#gw-c').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Rejected requests per second by team">${svg}</svg><div class="hint">Coloured: support bot. Light: search. Black: batch job.</div>`;
      el.querySelector('#gw-o').innerHTML = readout(TEAMS.map((t, i) => [t[0] + ' served', tot[i] ? pct(ok[i] / tot[i]) : '—', i < 2 && tot[i] && ok[i] / tot[i] > .97]));
    }
    draw();
  }

  /* ---------- Plate 2: router ---------- */
  function router(el) {
    let th = .5;
    const r = rng(8), N = 1000, REQ = Array.from({ length: N }, () => { const d = Math.pow(r(), 1.6); return { d, e: clamp(d + (r() + r() + r() - 1.5) * .18, 0, 1) }; });
    const ps = d => .97 - .78 * d * d, pl = d => .97 - .12 * d * d, CS = 1, CL = 12;
    const at = t => { let q = 0, c = 0, n = 0; REQ.forEach(x => { if (x.e < t) { q += ps(x.d); c += CS; n++; } else { q += pl(x.d); c += CL; } }); return { q: q / N, c: c / (CL * N), n: n / N }; };
    const curve = Array.from({ length: 41 }, (_, i) => at(i / 40 * 1.05)), all = at(-1);
    el.innerHTML = `<div class="ctrls">${slider('rt-t', 'Send to small model if estimated difficulty below', 0, 1.05, .01, th)}</div><div id="rt-c"></div><div id="rt-o"></div>`;
    const s = el.querySelector('#rt-t'); s.addEventListener('input', () => { th = +s.value; draw(); });
    function draw() {
      el.querySelector('#rt-t-v').textContent = th > 1 ? 'all' : th.toFixed(2);
      const cur = at(th), W = 560, H = 220, X = c => 50 + c * (W - 70), qmin = Math.min(...curve.map(p => p.q)) - .01, Y = q => 10 + (1 - (q - qmin) / (all.q + .01 - qmin)) * (H - 40);
      const path = curve.map((p, i) => `${i ? 'L' : 'M'}${X(p.c).toFixed(1)} ${Y(p.q).toFixed(1)}`).join('');
      el.querySelector('#rt-c').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Quality against cost for each threshold">${axis(W, H, 50)}<path d="${path}" fill="none" stroke="var(--ink)" stroke-width="2.5"/><circle cx="${X(cur.c)}" cy="${Y(cur.q)}" r="8" fill="var(--t)" stroke="var(--ink)" stroke-width="2.5"/><text x="${W - 12}" y="${H - 6}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">COST → (ALL-LARGE = 100%)</text><text x="54" y="18" font-size="10" font-family="var(--label)" fill="var(--ink)">↑ QUALITY</text><text x="${X(1)}" y="${Y(all.q) - 10}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">ALL LARGE</text></svg>`;
      el.querySelector('#rt-o').innerHTML = readout([['Sent to small model', pct(cur.n)], ['Cost vs all-large', pct(cur.c), cur.c < .5], ['Quality', (cur.q * 100).toFixed(1) + '%'], ['vs all-large', ((cur.q - all.q) * 100).toFixed(1) + ' pts']]);
    }
    draw();
  }

  /* ---------- Plate 3: streaming ---------- */
  const ANS = 'Short answer: yes, but only for unused items. You can return a bike within 30 days of delivery for a full refund as long as it hasn’t been ridden. If it has, the window is 14 days and there’s a 10% restocking fee, or 15% for e-bikes because the battery has to be tested. Start the return from your account page; for bikes we arrange a courier collection, so keep the original box if you can.';
  function stream(el) {
    let ttft = .8, tps = 40, raf = null;
    el.innerHTML = `<div class="ctrls">${slider('st-f', 'Time to first token (s)', .2, 3, .1, ttft)}</div><div class="ctrls">${slider('st-s', 'Tokens per second', 10, 150, 5, tps)}</div><div class="ctrls"><button type="button" class="pbtn go" id="st-p">Ask</button></div><div class="split"><div><div class="lbl" style="margin-bottom:6px">Streamed</div><div id="st-a" style="border:2px solid var(--ink);padding:12px 14px;min-height:170px;font:400 15px/1.6 var(--read)"></div></div><div><div class="lbl" style="margin-bottom:6px">Waits for the whole answer</div><div id="st-b" style="border:2px solid var(--ink);padding:12px 14px;min-height:170px;font:400 15px/1.6 var(--read)"></div></div></div><div id="st-o"></div>`;
    [['st-f', v => ttft = v], ['st-s', v => tps = v]].forEach(([id, f]) => { const e = el.querySelector('#' + id); e.addEventListener('input', () => { f(+e.value); labels(); }); });
    const toks = ANS.match(/\S+\s*/g), nT = Math.round(toks.length * 1.3);
    function labels() { el.querySelector('#st-f-v').textContent = ttft.toFixed(1) + 's'; el.querySelector('#st-s-v').textContent = tps; const total = ttft + nT / tps; el.querySelector('#st-o').innerHTML = readout([['First words visible, streamed', ttft.toFixed(1) + ' s', true], ['First words visible, not streamed', total.toFixed(1) + ' s'], ['Answer complete (both)', total.toFixed(1) + ' s']]); }
    function play() {
      cancelAnimationFrame(raf); const A = el.querySelector('#st-a'), B = el.querySelector('#st-b'), t0 = performance.now(), total = ttft + nT / tps;
      const tick = now => { if (!el.isConnected) return; const t = (now - t0) / 1000;
        const shown = t < ttft ? 0 : Math.min(toks.length, Math.floor((t - ttft) * tps / 1.3));
        A.innerHTML = shown ? esc(toks.slice(0, shown).join('')) + (shown < toks.length ? '<span style="background:var(--t);padding:0 3px">▍</span>' : '') : '<span class="hint">waiting…</span>';
        B.innerHTML = t >= total ? esc(ANS) : `<span class="hint">waiting… ${t.toFixed(1)} s</span>`;
        if (t < total + .1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }
    el.querySelector('#st-p').addEventListener('click', play);
    el.querySelector('#st-a').innerHTML = el.querySelector('#st-b').innerHTML = '<span class="hint">Press Ask.</span>';
    labels();
  }

  /* ---------- Plate 4: queue vs synchronous ---------- */
  function queue(el) {
    let W_ = 10;
    el.innerHTML = `<div class="ctrls">${slider('qu-w', 'Concurrent model calls allowed', 2, 30, 1, W_)}</div><div id="qu-c"></div><div id="qu-o"></div>`;
    const s = el.querySelector('#qu-w'); s.addEventListener('input', () => { W_ = +s.value; draw(); });
    const r = rng(12), T = 300, arr = []; for (let t = 0; t < T; t++) { const lam = t >= 120 && t < 170 ? 2.2 : .35; const n = poisson(r, lam); for (let k = 0; k < n; k++) arr.push(t + r()); }
    function sim(timeout) {
      const free = new Array(W_).fill(0), lat = [], depth = new Array(T).fill(0); let fail = 0;
      arr.forEach(a => { free.sort((x, y) => x - y); const start = Math.max(a, free[0]), wait = start - a; if (timeout && wait + 8 > 30) { fail++; return; } free[0] = start + 8; lat.push(wait + 8); for (let t = Math.ceil(a); t < Math.min(T, start); t++) depth[t]++; });
      lat.sort((x, y) => x - y); return { fail, lat, depth, p95: lat[Math.floor(lat.length * .95)] || 0 };
    }
    function draw() {
      el.querySelector('#qu-w-v').textContent = W_;
      const S = sim(true), Q = sim(false), W = 560, H = 150, mx = Math.max(5, ...Q.depth), X = t => 40 + t / T * (W - 50), Y = v => 8 + (1 - v / mx) * (H - 28);
      const path = Q.depth.map((v, t) => `${t ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
      el.querySelector('#qu-c').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Queue depth over five minutes"><rect x="${X(120)}" y="8" width="${X(170) - X(120)}" height="${H - 28}" fill="var(--t-tint)"/>${axis(W, H)}<path d="${path} L${X(T)} ${Y(0)} L40 ${Y(0)}Z" fill="var(--t)" stroke="var(--ink)" stroke-width="2"/><text x="${X(122)}" y="22" font-size="10" font-family="var(--label)" fill="var(--ink)">BURST</text><text x="36" y="14" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">${mx}</text><text x="${W - 12}" y="${H - 6}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">5 MIN</text></svg><div class="hint">Jobs waiting in the queue over time. The shaded band is the burst.</div>`;
      el.querySelector('#qu-o').innerHTML = readout([['Requests', arr.length], ['Synchronous: timed out', pct(S.fail / arr.length)], ['Queued: failed', '0%', true], ['Queued: p95 wait + work', Math.round(Q.p95) + ' s'], ['Queue peak', Math.max(...Q.depth) + ' jobs']]);
    }
    draw();
  }

  /* ---------- Plate 5: fallback ---------- */
  const STRAT = ['Primary only', 'Retry primary twice', 'Fall back to a second model', 'Fallback + circuit breaker'];
  function fallback(el) {
    let st = 2;
    el.innerHTML = `<div class="ctrls" id="fb-s"></div><div id="fb-c"></div><div id="fb-o"></div>`;
    el.querySelector('#fb-s').appendChild(seg(STRAT, STRAT[st], (_, i) => { st = i; draw(); }));
    function draw() {
      const r = rng(4), N = 1200, res = []; let hist = [], openUntil = -1;
      for (let i = 0; i < N; i++) {
        const t = i, outage = t >= 360 && t < 840, pf = outage ? .8 : .01;
        const prim = () => { const ok = r() > pf; hist.push(ok); if (hist.length > 10) hist.shift(); return ok; };
        let ok = false, lat = 0;
        const tryPrim = () => { const k = prim(); lat += k ? 2 : 5; return k; };
        const tryFb = () => { lat += 2.5; return r() > .005; };
        if (st === 0) ok = tryPrim();
        else if (st === 1) { for (let a = 0; a < 3 && !ok; a++) ok = tryPrim(); }
        else if (st === 2) { ok = tryPrim() || tryFb(); }
        else { if (t < openUntil) ok = tryFb(); else { ok = tryPrim(); if (!ok) { if (hist.filter(x => !x).length >= 5) openUntil = t + 30; ok = tryFb(); } } }
        res.push([ok, lat, outage]);
      }
      const mins = Array.from({ length: 20 }, (_, m) => { const S = res.slice(m * 60, m * 60 + 60); return S.filter(x => x[0]).length / S.length; });
      const W = 560, H = 150, X = m => 40 + m / 19 * (W - 50), Y = v => 8 + (1 - v) * (H - 28);
      el.querySelector('#fb-c').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Success rate per minute"><rect x="${X(6)}" y="8" width="${X(14) - X(6)}" height="${H - 28}" fill="var(--t-tint)"/>${axis(W, H)}<path d="${mins.map((v, m) => `${m ? 'L' : 'M'}${X(m)} ${Y(v)}`).join('')}" fill="none" stroke="var(--ink)" stroke-width="3"/>${mins.map((v, m) => `<circle cx="${X(m)}" cy="${Y(v)}" r="4" fill="var(--t)" stroke="var(--ink)" stroke-width="2"/>`).join('')}<text x="${X(6) + 4}" y="22" font-size="10" font-family="var(--label)" fill="var(--ink)">PRIMARY OUTAGE</text><text x="36" y="${Y(1) + 4}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">100%</text><text x="36" y="${Y(0) + 4}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">0%</text></svg><div class="hint">Share of requests answered, minute by minute.</div>`;
      const O = res.filter(x => x[2]), lats = O.map(x => x[1]).sort((a, b) => a - b);
      el.querySelector('#fb-o').innerHTML = readout([['Answered overall', pct(res.filter(x => x[0]).length / N)], ['Answered during outage', pct(O.filter(x => x[0]).length / O.length), O.filter(x => x[0]).length / O.length > .98], ['Average wait in outage', (lats.reduce((a, b) => a + b, 0) / lats.length).toFixed(1) + ' s'], ['p95 wait in outage', lats[Math.floor(lats.length * .95)].toFixed(1) + ' s']]);
    }
    draw();
  }

  return SMK.plates({ cover, gateway, router, stream, queue, fallback });
})();
