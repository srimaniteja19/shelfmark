window.SM_PLATES = (() => {
  let stops = [];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = n => Number(n).toLocaleString('en-US');
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  function seg(items, cur, on) {
    const w = document.createElement('div'); w.className = 'seg';
    w.innerHTML = items.map((it, i) => `<button type="button" data-i="${i}" aria-pressed="${it === cur}">${esc(it)}</button>`).join('');
    w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; w.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); on(items[+b.dataset.i]); });
    return w;
  }
  function toggle(label, on) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pbtn'; b.setAttribute('aria-pressed', 'false'); b.textContent = label;
    b.addEventListener('click', () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); b.classList.toggle('go', v); on(v); });
    return b;
  }
  const later = (f, ms) => { const t = setTimeout(f, reduce.matches ? 0 : ms); stops.push(() => clearTimeout(t)); return t; };

  /* ---------- cover: one event, three subscribers ---------- */
  function cover(el) {
    const C = [['Inventory', 70], ['Email', 150], ['Shipping', 230]];
    el.innerHTML = `<svg viewBox="0 0 520 300" style="width:100%;font-family:var(--disp)" role="img" aria-label="Order service publishes OrderPlaced to a broker, which delivers it to inventory, email and shipping">
      <defs><marker id="ev-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink2)"/></marker></defs>
      <rect x="8" y="122" width="118" height="56" rx="10" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5"/><text x="67" y="148" text-anchor="middle" font-size="15" font-weight="600" fill="var(--ink)">Order service</text><text x="67" y="166" text-anchor="middle" font-size="12" fill="var(--ink2)">producer</text>
      <rect x="196" y="102" width="132" height="96" rx="12" fill="var(--t)"/><text x="262" y="132" text-anchor="middle" font-size="15" font-weight="600" fill="var(--t-on)">Broker</text><text x="262" y="150" text-anchor="middle" font-size="12" fill="var(--t-on)">topic: orders</text>
      <g id="ev-log">${[0, 1, 2, 3, 4].map(i => `<rect x="${214 + i * 20}" y="162" width="16" height="20" rx="3" fill="var(--t-on)" fill-opacity=".25"/>`).join('')}</g>
      <path d="M126 150H194" stroke="var(--ink2)" stroke-width="1.5" marker-end="url(#ev-ar)"/>
      ${C.map(([n, y]) => `<path d="M328 150C360 150 360 ${y + 22} 394 ${y + 22}" fill="none" stroke="var(--ink2)" stroke-width="1.5" marker-end="url(#ev-ar)"/><rect x="396" y="${y}" width="116" height="44" rx="10" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5"/><text x="454" y="${y + 27}" text-anchor="middle" font-size="14" font-weight="600" fill="var(--ink)">${n}</text><circle class="ev-done" cx="502" cy="${y + 8}" r="0" fill="var(--t)"/>`).join('')}
      <g id="ev-fly"></g>
      <text x="8" y="292" font-size="13" fill="var(--ink2)" id="ev-cap">OrderPlaced, delivered to every subscriber</text></svg>
      <button type="button" class="pbtn" id="ev-go">Publish again</button>`;
    const fly = el.querySelector('#ev-fly'); let n = 0;
    const card = (x, y) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = `<rect x="-46" y="-13" width="92" height="26" rx="6" fill="var(--ink)"/><text y="5" text-anchor="middle" font-size="12" font-weight="600" fill="var(--paper)">OrderPlaced</text>`; g.style.transform = `translate(${x}px,${y}px)`; g.style.transition = 'transform .8s cubic-bezier(.16,1,.3,1), opacity .4s'; fly.appendChild(g); return g; };
    const go = () => {
      fly.innerHTML = ''; el.querySelectorAll('.ev-done').forEach(c => c.setAttribute('r', 0));
      const a = card(67, 108); requestAnimationFrame(() => requestAnimationFrame(() => a.style.transform = 'translate(262px,92px)'));
      later(() => { a.remove(); const cells = el.querySelectorAll('#ev-log rect'); cells[n % 5].setAttribute('fill-opacity', '.9'); n++;
        C.forEach(([nm, y], i) => { const c = card(262, 92); requestAnimationFrame(() => requestAnimationFrame(() => c.style.transform = `translate(454px,${y - 16}px)`)); later(() => { c.style.opacity = 0; el.querySelectorAll('.ev-done')[i].setAttribute('r', 6); }, 900 + i * 120); });
      }, 850);
    };
    el.querySelector('#ev-go').addEventListener('click', go);
    later(go, 600);
  }

  /* ---------- Plate 1: sync vs async ---------- */
  function sync(el) {
    const S = { save: 40, inventory: 80, payment: 300, email: 900, shipping: 150 };
    const st = { slow: false, emailDown: false, invDown: false };
    el.innerHTML = `<div class="ctrls" id="sy-c"></div><div id="sy-out" style="display:grid;gap:22px"></div>`;
    const c = el.querySelector('#sy-c');
    c.append(toggle('Email takes +2 s', v => { st.slow = v; draw(); }), toggle('Email is down', v => { st.emailDown = v; draw(); }), toggle('Inventory is down', v => { st.invDown = v; draw(); }));
    const out = el.querySelector('#sy-out');
    function draw() {
      const email = S.email + (st.slow ? 2000 : 0);
      const down = { inventory: st.invDown, email: st.emailDown };
      // synchronous chain
      const seq = [['Save order', S.save], ['Inventory', S.inventory, 'inventory'], ['Payment', S.payment], ['Email', email, 'email']];
      let t = 0, fail = null; const rows = [];
      for (const [n, d, k] of seq) { if (fail) { rows.push([n, null, null, 'skipped']); continue; } if (k && down[k]) { rows.push([n, t, 120, 'down']); t += 120; fail = n; continue; } rows.push([n, t, d, 'ok']); t += d; }
      const syncWait = t;
      // event-driven
      const ar = [['Save order', 0, S.save, 'ok'], ['Payment (sync)', S.save, S.payment, 'ok']];
      const conf = S.save + S.payment + 10;
      ar.push(['Publish OrderPlaced', conf - 10, 10, 'ok']);
      [['Inventory', S.inventory, 'inventory'], ['Email', email, 'email'], ['Shipping', S.shipping]].forEach(([n, d, k]) => ar.push([n, conf, d, k && down[k] ? 'queued' : 'ok']));
      const span = Math.max(syncWait, conf + Math.max(S.inventory, email, S.shipping), 1400);
      const lane = (title, rows, wait, verdict) => `<div><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-family:var(--disp);margin-bottom:8px"><b style="font-size:17px">${title}</b><span>Customer waits <b class="t" style="font-size:20px;color:var(--t-ink)">${fmt(wait)} ms</b> · ${verdict}</span></div>
        <div style="display:grid;gap:5px">${rows.map(([n, s, d, k]) => `<div style="display:grid;grid-template-columns:150px minmax(0,1fr);gap:10px;align-items:center;font:14px var(--disp)"><span style="color:var(--ink2)">${n}</span><span style="position:relative;height:22px;background:var(--wash);border-radius:4px">${s == null ? '<span style="position:absolute;left:6px;top:2px;font-size:12px;color:var(--ink2)">never reached</span>' : `<i style="position:absolute;left:${100 * s / span}%;width:${Math.max(.6, 100 * d / span)}%;top:0;bottom:0;border-radius:4px;background:${k === 'down' ? 'repeating-linear-gradient(45deg,var(--ink) 0 4px,transparent 4px 8px)' : k === 'queued' ? 'transparent' : 'var(--t)'};${k === 'queued' ? 'outline:1.5px dashed var(--t);outline-offset:-1.5px' : ''}transition:all .5s var(--ease)"></i><span style="position:absolute;${k === 'queued' ? `left:calc(${100 * s / span}% + 8px)` : `left:calc(${100 * (s + d) / span}% + 6px)`};top:2px;font-size:12px;white-space:nowrap">${k === 'down' ? 'timed out' : k === 'queued' ? 'waiting in the broker' : d + ' ms'}</span>`}</span></div>`).join('')}</div></div>`;
      out.innerHTML = lane('Calling everyone', rows, syncWait, fail ? `<b>order failed</b> at ${fail}` : 'order confirmed')
        + lane('Announcing once', ar, conf, (st.invDown || st.emailDown) ? 'order confirmed; the down service catches up later' : 'order confirmed');
    }
    draw();
  }

  /* ---------- Plate 2: fan-out ---------- */
  function fanout(el) {
    const POOL = ['Inventory', 'Email', 'Shipping', 'Analytics', 'Fraud check', 'Loyalty points'];
    let subs = [{ n: 'Inventory', off: 0 }, { n: 'Email', off: 0 }, { n: 'Shipping', off: 0 }], log = 0;
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="fo-pub">Publish OrderPlaced</button><button type="button" class="pbtn" id="fo-add">Add a consumer</button><button type="button" class="pbtn" id="fo-rm">Remove one</button></div>
      <div id="fo-v"></div><div class="readout" id="fo-r"></div><p class="say" id="fo-say"></p>`;
    const v = el.querySelector('#fo-v');
    function draw(flash) {
      const H = Math.max(3, subs.length) * 58 + 20;
      v.innerHTML = `<svg viewBox="0 0 640 ${H}" style="width:100%;font-family:var(--disp)" role="img" aria-label="Producer, broker log and consumers">
        <rect x="6" y="${H / 2 - 28}" width="120" height="56" rx="10" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5"/><text x="66" y="${H / 2 + 5}" text-anchor="middle" font-size="14" font-weight="600" fill="var(--ink)">Order service</text>
        <rect x="170" y="${H / 2 - 44}" width="240" height="88" rx="12" fill="var(--t-tint)" stroke="var(--t)" stroke-width="1.5"/><text x="184" y="${H / 2 - 22}" font-size="13" font-weight="600" fill="var(--t-ink)">topic: orders (log)</text>
        ${Array.from({ length: Math.min(log, 10) }, (_, i) => { const k = log - Math.min(log, 10) + i; return `<rect x="${184 + i * 21}" y="${H / 2 - 8}" width="17" height="26" rx="3" fill="${flash && k === log - 1 ? 'var(--t)' : 'var(--ink)'}"/><text x="${192.5 + i * 21}" y="${H / 2 + 9}" text-anchor="middle" font-size="9" fill="var(--paper)">${k}</text>`; }).join('')}
        <path d="M126 ${H / 2}H168" stroke="var(--ink2)" stroke-width="1.5"/>
        ${subs.map((s, i) => { const y = 14 + i * 58; const behind = log - s.off; return `<path d="M410 ${H / 2}C440 ${H / 2} 440 ${y + 22} 468 ${y + 22}" fill="none" stroke="var(--ink2)" stroke-width="1.3"/><rect x="468" y="${y}" width="166" height="44" rx="10" fill="var(--paper)" stroke="${behind ? 'var(--t)' : 'var(--ink)'}" stroke-width="1.5"/><text x="480" y="${y + 19}" font-size="14" font-weight="600" fill="var(--ink)">${s.n}</text><text x="480" y="${y + 35}" font-size="12" fill="var(--ink2)">read ${s.off} of ${log}${behind ? ' · catching up' : ''}</text>`; }).join('')}</svg>`;
      el.querySelector('#fo-r').innerHTML = `<div><small>Events published</small><b>${log}</b></div><div><small>Subscribers</small><b>${subs.length}</b></div><div><small>Deliveries made</small><b>${subs.reduce((a, s) => a + s.off, 0)}</b></div><div><small>Changes to the producer</small><b class="t">0</b></div>`;
    }
    const catchUp = () => { const lag = subs.filter(s => s.off < log); if (!lag.length) return; lag.forEach(s => s.off++); draw(); later(catchUp, 260); };
    el.querySelector('#fo-pub').addEventListener('click', () => { log++; draw(true); el.querySelector('#fo-say').textContent = 'The broker appends the event to the log; every subscriber reads it at its own pace.'; later(catchUp, 300); });
    el.querySelector('#fo-add').addEventListener('click', () => { const n = POOL.find(p => !subs.some(s => s.n === p)); if (!n) return; subs.push({ n, off: 0 }); draw(); el.querySelector('#fo-say').innerHTML = `<b>${n}</b> subscribed without touching the order service. Kafka lets a new consumer start from the beginning of the log, so it replays the history.`; later(catchUp, 300); });
    el.querySelector('#fo-rm').addEventListener('click', () => { if (subs.length > 1) subs.pop(); draw(); });
    log = 3; subs.forEach(s => s.off = 3); draw();
  }

  /* ---------- Plate 3: thin vs fat ---------- */
  function thinfat(el) {
    let fat = false, down = false;
    el.innerHTML = `<div class="ctrls" id="tf-c"></div><div class="split"><pre id="tf-ev" style="margin:0;padding:14px;border-radius:10px;background:var(--wash);font-size:13px;white-space:pre-wrap"></pre><div id="tf-cons" style="display:grid;gap:8px"></div></div>`;
    const c = el.querySelector('#tf-c');
    c.append(seg(['Thin event', 'Fat event'], 'Thin event', v => { fat = v === 'Fat event'; draw(); }), toggle('Order service is down', v => { down = v; draw(); }));
    const thin = { type: 'OrderPlaced', eventId: 'evt_01JF8Q2W6N', orderId: 'ord_5521' };
    const full = { ...thin, customer: { id: 'cus_118', email: 'sample@example.com', tier: 'gold' }, items: [{ sku: 'BRK-PAD-F', qty: 2, price: 2399 }], total: { amount: 4799, currency: 'USD' }, shipTo: { city: 'Normal', state: 'IL' } };
    function draw() {
      const ev = fat ? full : thin, js = JSON.stringify(ev, null, 2);
      el.querySelector('#tf-ev').textContent = `// ${new Blob([JSON.stringify(ev)]).size} bytes (sample data)\n` + js;
      const C = [['Inventory', 'reserve 2 × BRK-PAD-F'], ['Email', 'send receipt to the customer'], ['Shipping', 'create label for Normal, IL']];
      el.querySelector('#tf-cons').innerHTML = C.map(([n, job]) => {
        const ok = fat || !down;
        const how = fat ? 'used the data in the event' : down ? 'GET /orders/ord_5521 timed out, retrying' : 'GET /orders/ord_5521 → 200, then';
        return `<div style="padding:12px 14px;border-radius:10px;border:1.5px solid ${ok ? 'var(--ink)' : 'var(--t)'};font-family:var(--disp);font-size:14px;background:${ok ? 'var(--paper)' : 'var(--t-tint)'}"><b style="font-size:15px">${n}</b><br><span style="color:var(--ink2)">${how}</span>${ok ? ` ${job} <b style="color:var(--t-ink)">done</b>` : ' <b style="color:var(--t-ink)">stuck</b>'}</div>`;
      }).join('') + `<p class="hint" style="margin:4px 0 0">${fat ? 'No callbacks: the producer could be offline.' : `3 callbacks to the order service for 1 event.${down ? ' Its outage has spread to every consumer.' : ''}`}</p>`;
    }
    draw();
  }

  /* ---------- Plate 4: choreography vs orchestration ---------- */
  function choreo(el) {
    let fail = false;
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="co-run">Run the order</button></div><div class="split" id="co-v"></div>`;
    const tg = toggle('Make inventory fail', v => { fail = v; reset(); }); el.querySelector('.ctrls').appendChild(tg);
    const v = el.querySelector('#co-v');
    const flows = () => ({
      'Choreography': [['Order', 'publishes OrderPlaced'], ['Payment', 'hears OrderPlaced, charges card, publishes PaymentCaptured'], ...(fail
        ? [['Inventory', 'hears PaymentCaptured, has no stock, publishes StockReservationFailed', 1], ['Payment', 'hears StockReservationFailed, refunds, publishes PaymentRefunded', 2], ['Order', 'hears PaymentRefunded, marks order cancelled', 2]]
        : [['Inventory', 'hears PaymentCaptured, reserves stock, publishes StockReserved'], ['Shipping', 'hears StockReserved, books courier, publishes ShipmentCreated'], ['Order', 'hears ShipmentCreated, marks order complete']])],
      'Orchestration': [['Orchestrator', 'starts the order workflow'], ['Payment', 'told: charge card → done'], ...(fail
        ? [['Inventory', 'told: reserve stock → failed', 1], ['Payment', 'told by orchestrator: refund (compensation) → done', 2], ['Order', 'told by orchestrator: cancel → done', 2]]
        : [['Inventory', 'told: reserve stock → done'], ['Shipping', 'told: book courier → done'], ['Order', 'told: mark complete → done']])]
    });
    function reset(k = -1) {
      const F = flows();
      v.innerHTML = Object.entries(F).map(([name, steps]) => `<div><b style="font:600 17px var(--disp)">${name}</b><p class="hint" style="margin:2px 0 10px">${name === 'Choreography' ? 'The undo logic lives in Payment and Order, each reacting to failure events.' : 'The undo logic lives in one place: the orchestrator.'}</p>
        <ol style="list-style:none;margin:0;padding:0;display:grid;gap:6px">${steps.map((s, i) => `<li style="display:grid;grid-template-columns:96px minmax(0,1fr);gap:10px;padding:8px 10px;border-radius:8px;font:14px var(--disp);transition:opacity .3s,background .3s;opacity:${i <= k ? 1 : .3};background:${i <= k ? (s[2] === 1 ? 'var(--ink)' : s[2] === 2 ? 'var(--t-tint)' : 'var(--wash)') : 'var(--wash)'};color:${i <= k && s[2] === 1 ? 'var(--paper)' : 'var(--ink)'}"><b>${s[0]}</b><span>${s[1]}</span></li>`).join('')}</ol></div>`).join('');
    }
    el.querySelector('#co-run').addEventListener('click', () => { for (let k = 0; k < 5; k++) later(() => reset(k), k * 650); });
    reset();
  }

  /* ---------- Plate 5: idempotency + DLQ ---------- */
  function idem(el) {
    let p = 15, poison = true, seed = 11;
    el.innerHTML = `<div class="ctrls"><label for="id-p">Chance of a duplicate delivery</label><input type="range" id="id-p" min="0" max="40" value="15"><b id="id-pv" style="font-family:var(--disp);min-width:3ch"></b><button type="button" class="pbtn" id="id-re">Run again</button></div><div class="ctrls" id="id-c"></div>
      <div class="split" id="id-v"></div>`;
    el.querySelector('#id-c').appendChild(Object.assign(toggle('Include a poison event', v => { poison = v; draw(); }), {}));
    el.querySelector('#id-c button').setAttribute('aria-pressed', 'true'); el.querySelector('#id-c button').classList.add('go');
    const r = el.querySelector('#id-p');
    r.addEventListener('input', () => { p = +r.value; draw(); });
    el.querySelector('#id-re').addEventListener('click', () => { seed += 101; draw(); });
    function sim(idempotent) {
      const R = rng(seed), seen = new Set(), cells = []; let deliveries = 0, charges = 0, dupIgnored = 0, dlq = 0, over = 0;
      for (let i = 0; i < 100; i++) {
        if (poison && i === 63) { deliveries += 4; dlq++; cells.push('dlq'); continue; }
        let n = 1; while (R() < p / 100 && n < 4) n++;
        deliveries += n; let c = 0;
        for (let k = 0; k < n; k++) { if (idempotent && seen.has(i)) { dupIgnored++; continue; } seen.add(i); charges++; c++; }
        if (c > 1) over++;
        cells.push(c > 1 ? 'over' : n > 1 ? 'dup' : 'ok');
      }
      return { deliveries, charges, dupIgnored, dlq, over, cells };
    }
    function draw() {
      el.querySelector('#id-pv').textContent = p + '%';
      el.querySelector('#id-v').innerHTML = [['Naive consumer', sim(false)], ['Idempotent consumer', sim(true)]].map(([t, s]) => `<div><b style="font:600 17px var(--disp)">${t}</b>
        <div style="display:grid;grid-template-columns:repeat(20,1fr);gap:3px;margin:10px 0">${s.cells.map(c => `<i title="${c}" style="aspect-ratio:1;border-radius:3px;background:${c === 'over' ? 'var(--ink)' : c === 'dlq' ? 'transparent' : c === 'dup' ? 'var(--t)' : 'var(--t-tint)'};${c === 'dlq' ? 'outline:2px solid var(--ink);outline-offset:-2px' : ''}"></i>`).join('')}</div>
        <div class="readout" style="margin-top:4px"><div><small>Deliveries</small><b>${s.deliveries}</b></div><div><small>Charges</small><b>${s.charges}</b></div><div><small>Customers overcharged</small><b class="t">${s.over}</b></div><div><small>Duplicates ignored</small><b>${s.dupIgnored}</b></div><div><small>In the DLQ</small><b>${s.dlq}</b></div></div></div>`).join('')
        + `<p class="hint" style="grid-column:1/-1;margin:0"><i class="sw tt"></i>Delivered once. <i class="sw t"></i>Delivered more than once, handled safely. <i class="sw k"></i>Charged more than once. Outlined: the poison event, moved to the dead letter queue after 3 retries so the other 99 kept flowing.</p>`;
    }
    draw();
  }

  /* ---------- Plate 6: partitions ---------- */
  function parts(el) {
    let keyed = true, seed = 5;
    const U = ['A', 'B', 'C', 'D'], COL = { A: 'var(--t)', B: 'var(--ink)', C: 'var(--green)', D: 'var(--berry)' }, SPEED = [1, 2.2, .6];
    el.innerHTML = `<div class="ctrls" id="pt-c"></div><div id="pt-v"></div>`;
    el.querySelector('#pt-c').append(seg(['Key = user ID', 'No key (spread evenly)'], 'Key = user ID', v => { keyed = v === 'Key = user ID'; draw(); }));
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pbtn'; b.textContent = 'Send a new batch'; b.addEventListener('click', () => { seed += 37; draw(); }); el.querySelector('#pt-c').appendChild(b);
    const hash = u => ({ A: 0, B: 1, C: 2, D: 0 })[u];
    function draw() {
      const R = rng(seed), next = { A: 1, B: 1, C: 1, D: 1 }, evs = [];
      while (evs.length < 20) { const u = U[Math.floor(R() * 4)]; if (next[u] > 5) continue; evs.push({ u, n: next[u]++ }); }
      const P = [[], [], []]; evs.forEach((e, i) => P[keyed ? hash(e.u) : i % 3].push(e));
      const arr = []; P.forEach((l, p) => l.forEach((e, k) => arr.push({ ...e, t: (k + 1) * SPEED[p] + p * .01 })));
      arr.sort((a, b) => a.t - b.t);
      const last = { A: 0, B: 0, C: 0, D: 0 }; let bad = 0;
      arr.forEach(e => { e.bad = e.n < last[e.u]; if (e.bad) bad++; last[e.u] = Math.max(last[e.u], e.n); });
      const chip = (e, mark) => `<span style="display:inline-grid;place-items:center;min-width:34px;height:30px;padding:0 6px;border-radius:6px;font:600 13px var(--disp);color:#fff;background:${COL[e.u]};${mark && e.bad ? 'outline:3px solid var(--ink);outline-offset:2px' : ''}">${e.u}${e.n}</span>`;
      el.querySelector('#pt-v').innerHTML = `<div style="display:grid;gap:8px">${P.map((l, p) => `<div style="display:grid;grid-template-columns:150px minmax(0,1fr);gap:10px;align-items:center;font:14px var(--disp)"><span>Partition ${p} <span style="color:var(--ink2)">· ${['normal', 'slow', 'fast'][p]} consumer</span></span><span style="display:flex;flex-wrap:wrap;gap:4px">${l.map(e => chip(e)).join('')}</span></div>`).join('')}</div>
        <div style="margin-top:16px;font-family:var(--disp)"><div class="hint" style="margin:0 0 6px">Order in which consumers finished processing</div><div style="display:flex;flex-wrap:wrap;gap:4px">${arr.map(e => chip(e, 1)).join('')}</div></div>
        <div class="readout"><div><small>Out-of-order deliveries</small><b class="t">${bad}</b></div><div><small>Partitions</small><b>3</b></div></div>
        <p class="hint">${keyed ? 'Each user always hashes to the same partition, so each user\'s events stay in order, even though partitions run at different speeds. Users A and D share a partition, which is fine.' : 'Without a key, one user\'s events are spread over partitions that run at different speeds, so later events can overtake earlier ones (outlined).'}</p>`;
    }
    draw();
  }

  /* ---------- Plate 7: outbox ---------- */
  function outbox(el) {
    let crash = 3, seed = 3;
    el.innerHTML = `<div class="ctrls"><label for="ob-p">Crash chance per order</label><input type="range" id="ob-p" min="0" max="10" value="3" step="0.5"><b id="ob-pv" style="font-family:var(--disp);min-width:4ch"></b><button type="button" class="pbtn" id="ob-re">Run again</button></div><div class="split" id="ob-v"></div>`;
    const r = el.querySelector('#ob-p');
    r.addEventListener('input', () => { crash = +r.value; draw(); });
    el.querySelector('#ob-re').addEventListener('click', () => { seed += 17; draw(); });
    function draw() {
      el.querySelector('#ob-pv').textContent = crash + '%';
      const R = rng(seed), ev = Array.from({ length: 200 }, () => ({ crashMid: R() < crash / 100, crashAfter: R() < crash / 100 }));
      const naive = ev.map(e => e.crashMid ? 'lost' : 'ok');
      const box = ev.map(e => e.crashAfter ? 'dup' : 'ok');
      const grid = (cells, title, note) => { const lost = cells.filter(c => c === 'lost').length, dup = cells.filter(c => c === 'dup').length;
        return `<div><b style="font:600 17px var(--disp)">${title}</b><div style="display:grid;grid-template-columns:repeat(25,1fr);gap:2px;margin:10px 0">${cells.map(c => `<i style="aspect-ratio:1;border-radius:2px;background:${c === 'lost' ? 'var(--ink)' : c === 'dup' ? 'var(--t)' : 'var(--t-tint)'}"></i>`).join('')}</div>
        <div class="readout" style="margin-top:4px"><div><small>Orders saved</small><b>200</b></div><div><small>Events lost</small><b class="t">${lost}</b></div><div><small>Published twice</small><b>${dup}</b></div></div><p class="hint">${note}</p></div>`; };
      el.querySelector('#ob-v').innerHTML = grid(naive, 'Write, then publish', '<i class="sw k"></i>The process crashed after saving the order and before publishing. Nobody downstream will ever know.')
        + grid(box, 'Transactional outbox', '<i class="sw t"></i>The relay crashed after publishing but before marking the row sent, so it published again. Nothing is lost; idempotent consumers absorb the repeats.');
    }
    draw();
  }

  const PL = { cover, sync, fanout, thinfat, choreo, idem, parts, outbox };
  function init(root) {
    stops.forEach(f => f()); stops = [];
    root.querySelectorAll('[data-plate]').forEach(el => { const f = PL[el.dataset.plate]; if (!f) return; try { f(el); } catch (e) { console.error('plate', el.dataset.plate, e); el.innerHTML = '<p class="hint">This plate could not start in this browser.</p>'; } });
  }
  return { init, stop() { stops.forEach(f => f()); stops = []; } };
})();
