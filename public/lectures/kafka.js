window.SM_PLATES = (() => {
  let stops = [];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const later = (f, ms) => { const t = setTimeout(f, reduce.matches ? 0 : ms); stops.push(() => clearTimeout(t)); return t; };
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  function seg(items, cur, on) {
    const w = document.createElement('div'); w.className = 'seg';
    w.innerHTML = items.map((it, i) => `<button type="button" data-i="${i}" aria-pressed="${it === cur}">${esc(it)}</button>`).join('');
    w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; w.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); on(items[+b.dataset.i]); });
    return w;
  }
  const box = (bg, fg, bd) => `padding:10px 12px;border-radius:10px;font:14px var(--disp);background:${bg};color:${fg};border:1.5px solid ${bd}`;
  const cell = (txt, bg, fg, extra = '') => `<span style="display:inline-grid;place-items:center;min-width:34px;height:34px;padding:0 6px;border-radius:7px;font:600 13px var(--disp);background:${bg};color:${fg};transition:all .3s;${extra}">${txt}</span>`;

  /* ---------- cover ---------- */
  function cover(el) {
    el.innerHTML = `<div class="split" style="font-family:var(--disp)">
      <div><b style="font-size:17px">RabbitMQ queue</b><p class="hint" style="margin:2px 0 10px">Read, acknowledged, deleted</p><div id="kc-q" style="display:flex;gap:5px;min-height:40px;flex-wrap:wrap"></div><p class="hint" id="kc-qn" style="margin-top:8px"></p></div>
      <div><b style="font-size:17px">Kafka topic</b><p class="hint" style="margin:2px 0 10px">Appended, kept; each group has its own offset</p><div id="kc-l" style="display:flex;gap:5px;min-height:40px;flex-wrap:wrap"></div><div id="kc-o" style="margin-top:8px;display:grid;gap:4px;font-size:14px"></div></div></div>
      <button type="button" class="pbtn" id="kc-go" style="margin-top:14px">Run again</button>`;
    const q = el.querySelector('#kc-q'), l = el.querySelector('#kc-l'), o = el.querySelector('#kc-o'), qn = el.querySelector('#kc-qn');
    let mine = [];
    const at = (f, ms) => mine.push(later(f, ms));
    function run() {
      mine.forEach(clearTimeout); mine = [];
      let queue = [], log = [], done = 0, a = 0, b = 0, n = 0;
      const paint = () => {
        q.innerHTML = queue.map(x => cell('m' + x, 'var(--t)', 'var(--t-on)')).join('') || '<span class="hint" style="margin:0">empty</span>';
        qn.textContent = `${done} handled and gone`;
        l.innerHTML = log.map(x => cell(x, x < a && x < b ? 'var(--t-tint)' : 'var(--t)', x < a && x < b ? 'var(--ink)' : 'var(--t-on)')).join('');
        o.innerHTML = [['Billing', a, 'var(--ink)'], ['Analytics', b, 'var(--acc3)']].map(([g, v, c]) => `<span><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c};margin-right:6px"></i>${g} group at offset <b>${v}</b></span>`).join('');
      };
      paint();
      for (let k = 0; k < 10; k++) at(() => { queue.push(n); log.push(n); n++; paint(); }, 300 + k * 520);
      for (let k = 0; k < 10; k++) at(() => { queue.shift(); done++; a++; paint(); }, 600 + k * 560);
      for (let k = 0; k < 10; k++) at(() => { b++; paint(); }, 1600 + k * 640);
    }
    el.querySelector('#kc-go').addEventListener('click', run); run();
  }

  /* ---------- Plate 1: buffer ---------- */
  function buffer(el) {
    let mult = 4, cap = 100;
    el.innerHTML = `<div class="ctrls"><label for="bf-m">Flash sale traffic</label><input type="range" id="bf-m" min="1" max="8" step=".5" value="4"><b id="bf-mv" style="font-family:var(--disp)"></b><label for="bf-c">Inventory capacity</label><input type="range" id="bf-c" min="60" max="300" step="10" value="100"><b id="bf-cv" style="font-family:var(--disp)"></b></div>
      <div class="split" id="bf-v"></div>`;
    const m = el.querySelector('#bf-m'), c = el.querySelector('#bf-c');
    m.addEventListener('input', () => { mult = +m.value; draw(); }); c.addEventListener('input', () => { cap = +c.value; draw(); });
    function draw() {
      el.querySelector('#bf-mv').textContent = mult + '× usual'; el.querySelector('#bf-cv').textContent = cap + ' / s';
      const T = 120, inc = Array.from({ length: T }, (_, t) => (t >= 15 && t < 35 ? 60 * mult : 60));
      let depth = 0, failed = 0, maxD = 0, drainEnd = null; const D = [], served = [];
      inc.forEach((x, t) => { failed += Math.max(0, x - cap); depth += x; const s = Math.min(depth, cap); depth -= s; served.push(s); D.push(depth); maxD = Math.max(maxD, depth); if (t >= 35 && depth === 0 && drainEnd === null) drainEnd = t; });
      const W = 300, H = 140, ymax = Math.max(...inc, cap, 60) * 1.1, X = t => 10 + t / T * (W - 20), Y = v => H - 18 - v / ymax * (H - 30);
      const path = arr => arr.map((v, t) => `${t ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
      const capLine = `<path d="M10 ${Y(cap)}H${W - 10}" stroke="var(--ink)" stroke-dasharray="4 4"/><text x="${W - 12}" y="${Y(cap) - 4}" text-anchor="end" font-size="11" fill="var(--ink)">capacity</text>`;
      const axis = `<path d="M10 ${H - 18}H${W - 10}" stroke="var(--rule)"/><text x="10" y="${H - 4}" font-size="11" fill="var(--ink2)">0 s</text><text x="${W - 10}" y="${H - 4}" text-anchor="end" font-size="11" fill="var(--ink2)">${T} s</text>`;
      const dropped = inc.map(v => Math.max(0, v - cap));
      const direct = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;font-family:var(--disp)" role="img" aria-label="Direct calls">${axis}<path d="${path(inc)}" fill="none" stroke="var(--ink2)" stroke-width="1.5"/>${inc.map((v, t) => dropped[t] ? `<rect x="${X(t)}" y="${Y(v)}" width="${(W - 20) / T + .5}" height="${Y(cap) - Y(v)}" fill="var(--ink)"/>` : '').join('')}${capLine}</svg>`;
      const dmax = Math.max(maxD, 1), Yd = v => H - 18 - v / dmax * (H - 30);
      const queued = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;font-family:var(--disp)" role="img" aria-label="Queue depth">${axis}<path d="${D.map((v, t) => `${t ? 'L' : 'M'}${X(t).toFixed(1)} ${Yd(v).toFixed(1)}`).join('')}L${X(T - 1)} ${H - 18}L10 ${H - 18}Z" fill="var(--t-tint)" stroke="var(--t)" stroke-width="2"/></svg>`;
      el.querySelector('#bf-v').innerHTML = `<div><b style="font:600 16px var(--disp)">Direct call</b><p class="hint" style="margin:2px 0 6px"><i class="sw k"></i>Requests above capacity, failed</p>${direct}<div class="readout"><div><small>Failed orders</small><b class="t">${fmt(failed)}</b></div></div></div>
        <div><b style="font:600 16px var(--disp)">With a queue</b><p class="hint" style="margin:2px 0 6px">Messages waiting in the queue</p>${queued}<div class="readout"><div><small>Failed orders</small><b>0</b></div><div><small>Deepest backlog</small><b>${fmt(maxD)}</b></div><div><small>Longest wait</small><b>${maxD ? '~' + Math.ceil(maxD / cap) + ' s' : '0 s'}</b></div><div><small>Drained</small><b>${maxD === 0 ? 'never backed up' : drainEnd === null ? 'not within 120 s' : drainEnd + ' s'}</b></div></div></div>`;
    }
    draw();
  }

  /* ---------- Plate 2: routing ---------- */
  function routing(el) {
    const Q = [['email-jobs', 'order.placed.*'], ['eu-warehouse', 'order.*.eu'], ['refunds', 'order.refund.#'], ['payment-alerts', 'payment.failed.eu'], ['audit', '#']];
    const KEYS = ['order.placed.eu', 'order.placed.us', 'order.refund.issued.us', 'payment.failed.eu'];
    let type = 'topic', key = KEYS[0]; const counts = Q.map(() => 0); let unroutable = 0;
    const topic = (pat, k) => { const p = pat.split('.'), w = k.split('.'); const go = (i, j) => { if (i === p.length) return j === w.length; if (p[i] === '#') { for (let x = j; x <= w.length; x++) if (go(i + 1, x)) return true; return false; } if (j === w.length) return false; return (p[i] === '*' || p[i] === w[j]) && go(i + 1, j + 1); }; return go(0, 0); };
    const match = b => type === 'fanout' ? true : type === 'direct' ? b === key : topic(b, key);
    el.innerHTML = `<div class="ctrls" id="rq-t"></div><div class="ctrls" id="rq-k"></div><div class="ctrls"><button type="button" class="pbtn go" id="rq-p">Publish</button><button type="button" class="pbtn" id="rq-r">Empty the queues</button></div><div id="rq-v"></div>`;
    el.querySelector('#rq-t').appendChild(seg(['direct', 'topic', 'fanout'], type, v => { type = v; draw(); }));
    el.querySelector('#rq-k').appendChild(seg(KEYS, key, v => { key = v; draw(); }));
    el.querySelector('#rq-p').addEventListener('click', () => { const m = Q.map(([, b]) => match(b)); if (!m.some(Boolean)) unroutable++; m.forEach((x, i) => x && counts[i]++); draw(true); });
    el.querySelector('#rq-r').addEventListener('click', () => { counts.fill(0); unroutable = 0; draw(); });
    function draw(pulse) {
      const m = Q.map(([, b]) => match(b));
      el.querySelector('#rq-v').innerHTML = `<div style="display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.6fr);gap:14px;align-items:center;font-family:var(--disp)">
        <div style="${box('var(--ink)', 'var(--paper)', 'var(--ink)')};text-align:center"><small style="opacity:.7">${type} exchange "orders"</small><br><b style="font-size:16px;overflow-wrap:anywhere">${esc(key)}</b></div>
        <div style="display:grid;gap:6px">${Q.map(([q, b], i) => `<div style="${box(m[i] ? 'var(--t)' : 'var(--wash)', m[i] ? 'var(--t-on)' : 'var(--ink)', m[i] ? 'var(--t)' : 'transparent')};display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;${pulse && m[i] ? 'animation:arrive .4s var(--ease)' : ''}"><span><b>${q}</b> <span style="opacity:.75">${type === 'fanout' ? 'bound' : 'binding ' + esc(b)}</span></span><span>${counts[i]} msg</span></div>`).join('')}</div></div>
        <p class="say">${!m.some(Boolean) ? `No binding matches, so the message is <b>dropped</b> unless the publisher set the mandatory flag or the exchange has an alternate exchange. ${type === 'direct' ? 'A direct exchange compares keys literally: * and # are just characters here.' : ''}` : type === 'fanout' ? 'Fanout ignores the key and copies the message to every bound queue.' : type === 'direct' ? 'Direct exchanges route on an exact key match.' : '<code>*</code> matches exactly one word and <code>#</code> zero or more. Each matching queue gets its own copy.'}${unroutable ? ` Unroutable so far: ${unroutable}.` : ''}</p>`;
    }
    draw();
  }

  /* ---------- Plate 3: queue vs log ---------- */
  function models(el) {
    let n, rq, aq, log, bill, ana, anaQ, note;
    const reset = () => { n = 5; rq = [0, 1, 2, 3, 4]; aq = null; log = [0, 1, 2, 3, 4]; bill = 0; ana = null; note = 'Five orders published. Try consuming from both sides.'; draw(); };
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="md-p">Publish an order</button><button type="button" class="pbtn" id="md-b">Billing reads one</button><button type="button" class="pbtn" id="md-w">Rewind Billing</button><button type="button" class="pbtn" id="md-a">Add Analytics</button><button type="button" class="pbtn" id="md-ar">Analytics reads one</button><button type="button" class="pbtn" id="md-r">Reset</button></div>
      <div class="split" id="md-v" style="font-family:var(--disp)"></div><p class="say" id="md-say"></p>`;
    const $ = s => el.querySelector(s);
    $('#md-p').addEventListener('click', () => { rq.push(n); if (aq) aq.push(n); log.push(n); note = `Order o${n} published: one copy into each RabbitMQ queue, one append to the Kafka log.`; n++; draw(); });
    $('#md-b').addEventListener('click', () => { const msgs = []; if (rq.length) msgs.push(`RabbitMQ deleted o${rq.shift()} after the ack`); if (bill < log.length) msgs.push(`Kafka Billing committed offset ${++bill}; o${bill - 1} stays in the log`); note = msgs.join('. ') + '.'; draw(); });
    $('#md-w').addEventListener('click', () => { bill = 0; note = 'Kafka: Billing\'s offset is back at 0, so it will reprocess everything still retained. RabbitMQ: nothing to rewind; acknowledged messages are gone.'; draw(); });
    $('#md-a').addEventListener('click', () => { aq = []; ana = 0; note = 'Analytics joins later. Its new RabbitMQ queue starts empty: it only sees orders published from now on. Its new Kafka group starts at the earliest offset and can read the whole history.'; draw(); });
    $('#md-ar').addEventListener('click', () => { const msgs = []; if (aq && aq.length) msgs.push(`RabbitMQ: Analytics took o${aq.shift()}`); else if (aq) msgs.push('RabbitMQ: Analytics\' queue is empty'); if (ana !== null && ana < log.length) msgs.push(`Kafka: Analytics read o${ana++}`); note = msgs.join('. ') + '.'; draw(); });
    function draw() {
      const qrow = (label, arr) => `<div style="margin:8px 0"><div class="hint" style="margin:0 0 4px">${label}</div><div style="display:flex;gap:4px;flex-wrap:wrap;min-height:34px">${arr.map(x => cell('o' + x, 'var(--t)', 'var(--t-on)')).join('') || '<span class="hint" style="margin:0;align-self:center">empty</span>'}</div></div>`;
      const marker = (v, c, label) => v === null ? '' : `<div style="display:flex;gap:6px;align-items:center;font-size:13px;margin-top:4px"><i style="width:10px;height:10px;border-radius:50%;background:${c}"></i>${label} offset <b>${v}</b>${v >= log.length ? ' (caught up)' : ''}</div>`;
      $('#md-v').innerHTML = `<div><b style="font-size:17px">RabbitMQ</b>${qrow('queue: billing', rq)}${aq ? qrow('queue: analytics', aq) : ''}</div>
        <div><b style="font-size:17px">Kafka topic: orders</b><div style="display:flex;gap:4px;flex-wrap:wrap;margin:30px 0 6px">${log.map((x, i) => `<span style="display:grid;justify-items:center;gap:2px">${cell('o' + x, i < bill && (ana === null || i < ana) ? 'var(--t-tint)' : 'var(--t)', i < bill && (ana === null || i < ana) ? 'var(--ink)' : 'var(--t-on)', i === bill ? 'outline:2.5px solid var(--ink);outline-offset:1px' : i === ana ? 'outline:2.5px solid var(--acc3);outline-offset:1px' : '')}<small style="font-size:11px;color:var(--ink2)">${i}</small></span>`).join('')}</div>${marker(bill, 'var(--ink)', 'Billing')}${marker(ana, 'var(--acc3)', 'Analytics')}</div>`;
      $('#md-say').textContent = note;
      $('#md-w').disabled = bill === 0; $('#md-a').disabled = ana !== null; $('#md-ar').disabled = ana === null;
    }
    reset();
    $('#md-r').addEventListener('click', reset);
  }

  /* ---------- Plate 4: ordering ---------- */
  function ordering(el) {
    const CUST = ['A', 'B', 'C'], STEP = ['created', 'paid', 'shipped', 'delivered'], CC = ['var(--t)', 'var(--acc3)', 'var(--acc2)'];
    const msgs = []; { const r = rng(5); const next = [0, 0, 0]; while (msgs.length < 12) { const c = Math.floor(r() * 3); if (next[c] < 4) msgs.push({ c, s: next[c]++, d: 1 + Math.floor(r() * 3) }); } }
    let mode = 'Kafka: keyed by customer', nc = 3;
    el.innerHTML = `<div class="ctrls" id="or-m"></div><div class="ctrls"><label for="or-n">Consumers</label><input type="range" id="or-n" min="1" max="4" value="3"><b id="or-nv" style="font-family:var(--disp)"></b></div><div id="or-v"></div>`;
    el.querySelector('#or-m').appendChild(seg(['RabbitMQ: one queue', 'Kafka: keyed by customer', 'Kafka: no key'], mode, v => { mode = v; draw(); }));
    const r = el.querySelector('#or-n'); r.addEventListener('input', () => { nc = +r.value; draw(); });
    function draw() {
      el.querySelector('#or-nv').textContent = nc;
      const lanes = Array.from({ length: nc }, () => []), free = new Array(nc).fill(0);
      if (mode.startsWith('RabbitMQ')) {
        msgs.forEach(m => { const k = free.indexOf(Math.min(...free)); lanes[k].push({ ...m, t0: free[k] }); free[k] += m.d; });
      } else {
        const P = 3, part = msgs.map((m, i) => mode.includes('keyed') ? m.c : i % P);
        const owner = p => p % nc;
        msgs.forEach((m, i) => { const k = owner(part[i]); lanes[k].push({ ...m, t0: free[k], p: part[i] }); free[k] += m.d; });
      }
      const all = lanes.flat().map(x => ({ ...x, t1: x.t0 + x.d })), bad = new Set();
      all.forEach(x => { if (all.some(y => y.c === x.c && y.s < x.s && y.t1 > x.t1)) bad.add(x.c + '' + x.s); });
      const T = Math.max(...free), U = 100 / Math.max(T, 1);
      const idle = lanes.filter(l => !l.length).length;
      el.querySelector('#or-v').innerHTML = `<div style="display:grid;gap:6px;font-family:var(--disp)">${lanes.map((l, k) => `<div style="display:grid;grid-template-columns:96px minmax(0,1fr);gap:8px;align-items:center"><span style="font-size:13px">Consumer ${k + 1}${!mode.startsWith('Rabbit') ? `<br><small style="color:var(--ink2)">${l.length ? 'partition ' + [...new Set(l.map(x => x.p))].join(', ') : 'no partition'}</small>` : ''}</span><div style="position:relative;height:34px;background:var(--wash);border-radius:7px">${l.map(x => { const b = bad.has(x.c + '' + x.s); return `<span title="${CUST[x.c]} ${STEP[x.s]}" style="position:absolute;top:3px;bottom:3px;left:calc(${x.t0 * U}% + 2px);width:calc(${x.d * U}% - 4px);border-radius:5px;background:${CC[x.c]};color:var(--paper);display:grid;place-items:center;font:600 12px var(--disp);${b ? 'outline:3px solid var(--ink);outline-offset:-3px' : ''}">${CUST[x.c]}${x.s + 1}${b ? ' ✕' : ''}</span>`; }).join('')}</div></div>`).join('')}</div>
        <p class="hint">${CUST.map((c, i) => `<i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${CC[i]};margin:0 4px 0 ${i ? 12 : 0}px"></i>Customer ${c}`).join('')} · A1 = created, A2 = paid, A3 = shipped, A4 = delivered</p>
        <div class="readout"><div><small>Finished at</small><b>t = ${T}</b></div><div><small>Events applied out of order</small><b class="t">${bad.size}</b></div><div><small>Idle consumers</small><b>${idle}</b></div></div>
        <p class="say">${mode.startsWith('Rabbit') ? (nc === 1 ? 'One consumer: perfect order, but everything runs in one line.' : 'Competing consumers run in parallel, so a later event for the same customer can finish first.') : mode.includes('keyed') ? `Each customer's events share a partition, so one consumer applies them in order. ${idle ? 'With 3 partitions, a 4th consumer has nothing to read.' : ''}` : 'Without a key, a customer\'s events spread across partitions and lose their order, just like competing consumers.'}</p>`;
    }
    draw();
  }

  /* ---------- Plate 5: latency ---------- */
  function latency(el) {
    let lg = 3.7;
    const RMU = 20000, KP = 12, KMU = 100000;
    const rab = l => l >= RMU ? Infinity : 1 + 1000 / (RMU - l);
    const kaf = l => l >= KP * KMU ? Infinity : 8 + 1000 / (KMU - l / KP);
    el.innerHTML = `<div class="ctrls"><label for="lt-l">Load</label><input type="range" id="lt-l" min="3" max="6.2" step=".05" value="${lg}"><b id="lt-lv" style="font-family:var(--disp)"></b></div><svg id="lt-s" viewBox="0 0 520 230" style="width:100%;font-family:var(--disp)" role="img" aria-label="Latency against load"></svg><div class="readout" id="lt-r"></div><p class="say" id="lt-say"></p>`;
    const s = el.querySelector('#lt-s'), r = el.querySelector('#lt-l'); r.addEventListener('input', () => { lg = +r.value; draw(); });
    const X = v => 50 + (v - 3) / 3.2 * 450, Y = ms => 200 - (Math.log10(ms) - 0) / 3 * 180;
    function curve(f) { let d = ''; for (let v = 3; v <= 6.2; v += .01) { const ms = f(10 ** v); if (!isFinite(ms) || ms > 1000) break; d += `${d ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(ms).toFixed(1)}`; } return d; }
    function draw() {
      const l = 10 ** lg, a = rab(l), b = kaf(l);
      el.querySelector('#lt-lv').textContent = fmt(l) + ' msg/s';
      s.innerHTML = `${[1, 10, 100, 1000].map(ms => `<path d="M50 ${Y(ms)}H500" stroke="var(--rule)"/><text x="44" y="${Y(ms) + 4}" text-anchor="end" font-size="11" fill="var(--ink2)">${ms} ms</text>`).join('')}
        ${[3, 4, 5, 6].map(v => `<text x="${X(v)}" y="220" text-anchor="middle" font-size="11" fill="var(--ink2)">${fmt(10 ** v)}</text>`).join('')}
        <path d="${curve(rab)}" fill="none" stroke="var(--acc2)" stroke-width="3"/><path d="${curve(kaf)}" fill="none" stroke="var(--t)" stroke-width="3"/>
        <text x="${X(3.05)}" y="${Y(2.6)}" font-size="12" fill="var(--ink)">one RabbitMQ queue</text><text x="${X(3.05)}" y="${Y(17)}" font-size="12" fill="var(--ink)">Kafka, 12 partitions</text>
        <path d="M${X(lg)} 12V200" stroke="var(--ink)" stroke-dasharray="4 4"/>`;
      const show = v => isFinite(v) && v < 1000 ? v.toFixed(1) + ' ms' : 'backlog grows';
      el.querySelector('#lt-r').innerHTML = `<div><small>RabbitMQ queue</small><b>${show(a)}</b></div><div><small>Kafka topic</small><b class="t">${show(b)}</b></div>`;
      el.querySelector('#lt-say').textContent = a < b ? 'Light load: the queue pushes each message at once, so it wins on latency. Kafka pays a small batching delay.' : isFinite(a) && a < 1000 ? 'The queue is nearing its capacity, so messages start waiting behind each other and latency climbs fast.' : 'Past one queue\'s capacity, its backlog grows without limit. You would split the work across more queues; Kafka spreads it across partitions and stays flat.';
    }
    draw();
  }

  /* ---------- Plate 6: delivery ---------- */
  function delivery(el) {
    let p = 5, mode = 'Ack after processing', seed = 3;
    const M = ['Ack before processing', 'Ack after processing', 'Ack after, idempotent consumer'];
    el.innerHTML = `<div class="ctrls"><label for="dl-p">Crash chance per message</label><input type="range" id="dl-p" min="0" max="20" value="5"><b id="dl-pv" style="font-family:var(--disp);min-width:3ch"></b><button type="button" class="pbtn" id="dl-re">Run again</button></div><div class="ctrls" id="dl-m"></div><div id="dl-v"></div>`;
    el.querySelector('#dl-m').appendChild(seg(M, mode, v => { mode = v; draw(); }));
    const r = el.querySelector('#dl-p'); r.addEventListener('input', () => { p = +r.value; draw(); });
    el.querySelector('#dl-re').addEventListener('click', () => { seed += 17; draw(); });
    function draw() {
      el.querySelector('#dl-pv').textContent = p + '%';
      const R = rng(seed); let lost = 0, dbl = 0, redo = 0;
      const cells = Array.from({ length: 1000 }, () => {
        if (R() >= p / 100) return 'ok';
        const between = R() < .5;
        if (!between) { redo++; return 'redo'; }
        if (mode === M[0]) { lost++; return 'lost'; }
        if (mode === M[1]) { dbl++; return 'dbl'; }
        redo++; return 'redo';
      });
      const col = { ok: 'var(--t-tint)', redo: 'var(--t)', lost: 'var(--acc2)', dbl: 'var(--ink)' };
      el.querySelector('#dl-v').innerHTML = `<div style="display:grid;grid-template-columns:repeat(50,1fr);gap:1.5px">${cells.map(c => `<i style="aspect-ratio:1;border-radius:1.5px;background:${col[c]}"></i>`).join('')}</div>
        <div class="readout"><div><small>Payments</small><b>1,000</b></div><div><small>Redelivered safely</small><b>${redo}</b></div><div><small>Lost</small><b class="${lost ? 't' : ''}">${lost}</b></div><div><small>Charged twice</small><b class="${dbl ? 't' : ''}">${dbl}</b></div></div>
        <p class="hint"><i style="display:inline-block;width:11px;height:11px;border-radius:2px;vertical-align:-1px;margin-right:6px;background:${mode === M[0] ? col.lost : mode === M[1] ? col.dbl : col.redo}"></i>${mode === M[0] ? 'Acknowledged, then the consumer crashed before charging. The broker thinks it is done; the payment never happened. That is at most once.' : mode === M[1] ? 'Charged, then the consumer crashed before acknowledging. The broker redelivers and the customer is charged again. That is at least once.' : 'Redelivered after a crash. The consumer finds the message ID already recorded and skips it, so at-least-once delivery has an exactly-once effect.'}</p>`;
    }
    draw();
  }

  /* ---------- Plate 7: decide ---------- */
  function decide(el) {
    const Q = [['Each message is a job: done once, then forgotten', 'r', 2], ['The broker should route by key or pattern', 'r', 2], ['Several systems read the same events', 'k', 2], ['You need to replay past messages', 'k', 3], ['Sustained very high volume, or growing there', 'k', 2], ['Small team, little capacity for operations', 'r', 1], ['Per-customer order with parallel consumers', 'k', 1], ['You need priorities, per-message TTLs or delays', 'r', 1]];
    const on = new Set([0, 2]);
    el.innerHTML = `<div id="dk-q" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:4px 18px"></div><div id="dk-v" style="margin-top:14px"></div>`;
    el.querySelector('#dk-q').innerHTML = Q.map(([q], i) => `<label class="check" style="font-family:var(--disp);font-size:15px"><input type="checkbox" data-i="${i}" ${on.has(i) ? 'checked' : ''}><span>${q}</span></label>`).join('');
    el.querySelectorAll('#dk-q input').forEach(c => c.addEventListener('change', () => { c.checked ? on.add(+c.dataset.i) : on.delete(+c.dataset.i); draw(); }));
    function draw() {
      let R = 0, K = 0; on.forEach(i => Q[i][1] === 'r' ? R += Q[i][2] : K += Q[i][2]);
      const [t, d] = R >= 2 && K >= 2 ? ['Both', 'Kafka as the event stream several systems read and replay; RabbitMQ for the jobs those events trigger. If running two systems is too much, Kafka share groups or RabbitMQ streams can cover a smaller side.']
        : K > R ? ['Kafka', 'You need a durable, replayable stream with many readers. Use a managed service unless you have people to run it, and make every consumer idempotent.']
        : R > K ? ['RabbitMQ', 'A task queue with routing, retries and dead lettering built in, and simple to run. Use quorum queues and configure a dead letter exchange.']
        : ['Either, start simple', 'Nothing here forces the choice. A managed queue or RabbitMQ is the simpler start; move events to a log when several readers or replay appear.'];
      el.querySelector('#dk-v').innerHTML = `<div class="bars">${[['RabbitMQ signals', R], ['Kafka signals', K]].map(([l, v], i) => `<div class="r${(i ? K > R : R > K) ? ' hi' : ''}"><span>${l}</span><span class="tr"><i style="width:${v / 8 * 100}%"></i></span><span class="v">${v}</span></div>`).join('')}</div>
        <div style="${box('var(--t)', 'var(--t-on)', 'transparent')};font-size:16px;margin-top:10px"><b style="font-size:18px">${t}</b><br>${d}</div>`;
    }
    draw();
  }

  const PL = { cover, buffer, routing, models, ordering, latency, delivery, decide };
  function init(root) {
    stops.forEach(f => f()); stops = [];
    root.querySelectorAll('[data-plate]').forEach(el => { const f = PL[el.dataset.plate]; if (!f) return; try { f(el); } catch (e) { console.error('plate', el.dataset.plate, e); el.innerHTML = '<p class="hint">This plate could not start in this browser.</p>'; } });
  }
  return { init, stop() { stops.forEach(f => f()); stops = []; } };
})();
