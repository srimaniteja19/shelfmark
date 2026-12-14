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

  /* ---------- cover ---------- */
  function cover(el) {
    const S = ['Reserve', 'Charge', 'Ship', 'Wait', 'Email'];
    el.innerHTML = `<div style="font-family:var(--disp)"><div id="wc-row" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px"></div>
      <div id="wc-log" style="margin-top:18px;font-family:var(--mono);font-size:13px;line-height:1.8;min-height:9.5em;padding:14px 16px;border-radius:12px;background:var(--wash);white-space:pre-wrap"></div>
      <button type="button" class="pbtn" id="wc-go" style="margin-top:12px">Run it again</button></div>`;
    const row = el.querySelector('#wc-row'), log = el.querySelector('#wc-log');
    const paint = st => row.innerHTML = S.map((s, i) => { const v = st[i] || 'idle'; return `<div style="display:grid;justify-items:center;gap:8px"><span style="width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-weight:600;transition:all .3s;border:2px solid ${v === 'crash' ? 'var(--ink)' : v === 'idle' ? 'var(--rule)' : 'var(--t)'};background:${v === 'done' ? 'var(--t)' : v === 'replay' ? 'var(--t-tint)' : v === 'crash' ? 'var(--ink)' : 'var(--paper)'};color:${v === 'done' ? 'var(--t-on)' : v === 'crash' ? 'var(--paper)' : 'var(--ink)'}">${v === 'crash' ? '✕' : i + 1}</span><span style="font-size:14px">${s}</span></div>`; }).join('');
    const run = () => {
      log.textContent = ''; paint([]);
      const add = t => log.textContent += t + '\n';
      later(() => { paint(['done']); add('reserveInventory  → R-81   (recorded)'); }, 400);
      later(() => { paint(['done', 'done']); add('chargeCustomer    → P-42   (recorded)'); }, 1100);
      later(() => { paint(['done', 'done', 'crash']); add('worker crashed before requestShipment'); }, 1800);
      later(() => { paint(['replay', 'replay', 'crash']); add('new worker replays: R-81, P-42 from history'); }, 2700);
      later(() => { paint(['done', 'done', 'done']); add('requestShipment   → S-17   (scheduled now)'); }, 3500);
      later(() => { paint(['done', 'done', 'done', 'done', 'done']); add('delivered signal, 3-day timer, email sent'); }, 4300);
    };
    el.querySelector('#wc-go').addEventListener('click', run); run();
  }

  /* ---------- Plate 1: replay ---------- */
  function replay(el) {
    const L = [
      ['const reservationId = await reserveInventory(order);', 'act', 'Inventory', 'reservationId', 'R-81'],
      ['const paymentId = await chargeCustomer(order, key);', 'act', 'Payment', 'paymentId', 'P-42'],
      ['await requestShipment(order, paymentId, speed);', 'act', 'Shipping', 'shipmentId', 'S-17'],
      ['await condition(() => isDelivered);', 'sig', null, 'isDelivered', 'true'],
      ['await sleep("3 days");', 'timer'],
      ['await sendReviewEmail(order);', 'act', 'Email', 'emailId', 'E-09'],
    ];
    let hist, pc, alive, vars, calls, note, replaying;
    const reset = () => { hist = []; pc = 0; alive = true; vars = {}; calls = { Inventory: 0, Payment: 0, Shipping: 0, Email: 0 }; note = 'Press Next step to run the workflow.'; replaying = -1; draw(); };
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="rp-n">Next step</button><button type="button" class="pbtn" id="rp-c">Crash the worker</button><button type="button" class="pbtn" id="rp-w">Start a new worker</button><button type="button" class="pbtn" id="rp-r">Reset</button></div>
      <div class="split" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)"><div><div id="rp-code" style="font-family:var(--mono);font-size:13px;border-radius:10px;overflow:hidden;border:1.5px solid var(--rule)"></div><div id="rp-vars" style="margin-top:10px;font:14px var(--disp)"></div></div>
      <div><div class="hint" style="margin:0 0 6px">Event history (Temporal service)</div><ol id="rp-h" style="list-style:none;margin:0;padding:0;display:grid;gap:5px;font-family:var(--mono);font-size:12.5px"></ol></div></div>
      <div class="readout" id="rp-r2"></div><p class="say" id="rp-say"></p>`;
    function draw() {
      el.querySelector('#rp-code').innerHTML = L.map((l, i) => { const on = alive && i === pc, rep = i === replaying; return `<div style="padding:8px 12px;display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:8px;background:${rep ? 'var(--t-tint)' : on ? 'var(--t)' : i % 2 ? 'var(--wash)' : 'var(--paper)'};color:${on && !rep ? 'var(--t-on)' : 'var(--ink)'};transition:background .2s"><span style="opacity:.6">${i + 1}</span><span style="overflow-wrap:anywhere">${esc(l[0])}</span><span style="font-family:var(--disp);font-size:12px">${rep ? 'from history' : on ? 'next' : ''}</span></div>`; }).join('') + (pc >= L.length && alive ? '<div style="padding:8px 12px;font-family:var(--disp)">Workflow complete.</div>' : '');
      el.querySelector('#rp-vars').innerHTML = alive ? `Worker memory: ${Object.keys(vars).length ? Object.entries(vars).map(([k, v]) => `<code>${k} = ${v}</code>`).join(' ') : '<span style="color:var(--ink2)">empty</span>'}` : '<b>Worker crashed.</b> Its memory, and every local variable, is gone.';
      el.querySelector('#rp-h').innerHTML = hist.map(h => `<li style="padding:6px 10px;border-radius:7px;background:var(--wash)">${esc(h)}</li>`).join('') || '<li class="hint" style="margin:0">Empty</li>';
      el.querySelector('#rp-r2').innerHTML = Object.entries(calls).map(([k, v]) => `<div><small>${k} requests</small><b class="${v > 1 ? 't' : ''}">${v}</b></div>`).join('');
      el.querySelector('#rp-say').innerHTML = note;
      el.querySelector('#rp-n').disabled = !alive || pc >= L.length || replaying >= 0;
      el.querySelector('#rp-c').disabled = !alive || pc >= L.length || replaying >= 0;
      el.querySelector('#rp-w').disabled = alive;
    }
    el.querySelector('#rp-n').addEventListener('click', () => {
      const l = L[pc];
      if (l[1] === 'act') { calls[l[2]]++; vars[l[3]] = l[4]; hist.push(`${l[0].match(/await (\w+)/)[1]} completed → ${l[4]}`); note = `The worker called the ${l[2].toLowerCase()} service. Temporal recorded the result.`; }
      if (l[1] === 'sig') { vars[l[3]] = 'true'; hist.push('Signal received: delivered'); note = 'Days later the carrier\'s webhook signalled the workflow. The signal is in the history too.'; }
      if (l[1] === 'timer') { hist.push('Timer started: 3 days'); hist.push('Timer fired'); note = 'A durable timer: no worker was busy during the three days.'; }
      pc++; draw();
    });
    el.querySelector('#rp-c').addEventListener('click', () => { alive = false; vars = {}; note = 'The history survives in the Temporal service, which doesn\'t depend on the worker.'; draw(); });
    el.querySelector('#rp-w').addEventListener('click', () => {
      alive = true; vars = {}; const done = pc; let k = 0; note = 'The new worker runs the workflow from line 1…';
      const step = () => {
        if (k >= done) { replaying = -1; pc = done; note = done ? `Caught up after replaying ${done} step${done > 1 ? 's' : ''} from history, with no extra requests. Line ${done + 1} runs for real next.` : 'Nothing to replay; starting fresh.'; draw(); return; }
        replaying = k; const l = L[k]; if (l[3]) vars[l[3]] = l[4]; draw(); k++; later(step, 520);
      };
      step();
    });
    el.querySelector('#rp-r').addEventListener('click', reset);
    reset();
  }

  /* ---------- Plate 2: idempotency window ---------- */
  function idem(el) {
    let p = 6, mode = 'Key derived from the order', seed = 9;
    el.innerHTML = `<div class="ctrls"><label for="wi-p">Crash inside the window</label><input type="range" id="wi-p" min="0" max="20" value="6"><b id="wi-pv" style="font-family:var(--disp);min-width:3ch"></b><button type="button" class="pbtn" id="wi-re">Run again</button></div><div class="ctrls" id="wi-m"></div><div id="wi-v"></div>`;
    el.querySelector('#wi-m').appendChild(seg(['No key', 'Random key per attempt', 'Key derived from the order'], mode, v => { mode = v; draw(); }));
    const r = el.querySelector('#wi-p'); r.addEventListener('input', () => { p = +r.value; draw(); });
    el.querySelector('#wi-re').addEventListener('click', () => { seed += 13; draw(); });
    function draw() {
      el.querySelector('#wi-pv').textContent = p + '%';
      const R = rng(seed); let dbl = 0, retries = 0;
      const cells = Array.from({ length: 200 }, () => { const crash = R() < p / 100; if (crash) { retries++; if (mode !== 'Key derived from the order') { dbl++; return 'dbl'; } return 'safe'; } return 'ok'; });
      el.querySelector('#wi-v').innerHTML = `<div style="display:grid;grid-template-columns:repeat(25,1fr);gap:2px">${cells.map(c => `<i style="aspect-ratio:1;border-radius:2px;background:${c === 'dbl' ? 'var(--ink)' : c === 'safe' ? 'var(--t)' : 'var(--t-tint)'}"></i>`).join('')}</div>
        <div class="readout"><div><small>Orders</small><b>200</b></div><div><small>Activity retries</small><b>${retries}</b></div><div><small>Customers charged twice</small><b class="t">${dbl}</b></div></div>
        <p class="hint">${mode === 'Key derived from the order' ? '<i class="sw t"></i>Retried, and the provider recognised order-N-charge and returned the original payment instead of charging again.' : mode === 'No key' ? '<i class="sw k"></i>The retry looked like a new charge.' : '<i class="sw k"></i>A fresh random key on the retry looks like a new request, so it is one. A random key protects nothing.'}</p>`;
    }
    draw();
  }

  /* ---------- Plate 3: retry policy ---------- */
  function retry(el) {
    const v = { init: 1, coef: 2, max: 60, attempts: 10, outage: 90 }; let err = 'Shipping service down';
    const S = [['init', 'Initial interval', 1, 10, 1, 's'], ['coef', 'Backoff coefficient', 1, 3, .5, '×'], ['max', 'Maximum interval', 5, 120, 5, 's'], ['attempts', 'Maximum attempts', 1, 15, 1, ''], ['outage', 'Outage lasts', 0, 300, 10, 's']];
    el.innerHTML = `<div class="ctrls" id="rt-e"></div><div class="split"><div id="rt-s" style="display:grid;gap:8px;font-family:var(--disp)"></div><div><div class="svgwrap"><svg id="rt-svg" viewBox="0 0 400 110" style="width:100%;font-family:var(--disp)"></svg></div><div class="readout" id="rt-r"></div><p class="say" id="rt-say"></p></div></div>`;
    el.querySelector('#rt-e').appendChild(seg(['Shipping service down', 'Card declined'], err, x => { err = x; draw(); }));
    el.querySelector('#rt-s').innerHTML = S.map(([k, l, lo, hi, st, u]) => `<label style="display:grid;grid-template-columns:minmax(0,1fr) 56px;gap:2px 10px;font-size:14px;color:var(--ink2)"><span>${l}</span><b id="rt-${k}v" style="text-align:right;color:var(--ink)"></b><input type="range" id="rt-${k}" min="${lo}" max="${hi}" step="${st}" value="${v[k]}" style="grid-column:1/-1;width:100%"></label>`).join('');
    S.forEach(([k, , , , , u]) => { const i = el.querySelector('#rt-' + k); i.addEventListener('input', () => { v[k] = +i.value; draw(); }); });
    function draw() {
      S.forEach(([k, , , , , u]) => el.querySelector(`#rt-${k}v`).textContent = v[k] + u);
      const at = []; let t = 0, wait = v.init, ok = false;
      for (let a = 1; a <= v.attempts; a++) {
        const success = err !== 'Card declined' && t >= v.outage; at.push([t, success]);
        if (success) { ok = true; break; } if (err === 'Card declined') break;
        t += wait; wait = Math.min(wait * v.coef, v.max);
      }
      const end = Math.max(at[at.length - 1][0], v.outage, 10) * 1.08, X = s => 20 + s / end * 360;
      el.querySelector('#rt-svg').innerHTML = `<rect x="20" y="40" width="${Math.max(0, X(v.outage) - 20)}" height="30" fill="var(--wash)"/>${err !== 'Card declined' && v.outage ? `<text x="24" y="34" font-size="11" fill="var(--ink2)">service down</text>` : ''}<path d="M20 70H380" stroke="var(--ink2)"/>
        ${at.map(([s, g]) => `<circle cx="${X(s)}" cy="55" r="7" fill="${g ? 'var(--t)' : 'var(--ink)'}"/>`).join('')}
        <text x="20" y="92" font-size="11" fill="var(--ink2)">0 s</text><text x="380" y="92" text-anchor="end" font-size="11" fill="var(--ink2)">${Math.round(end)} s</text>`;
      el.querySelector('#rt-r').innerHTML = `<div><small>Attempts</small><b>${at.length}</b></div><div><small>Outcome</small><b class="t" style="font-size:18px">${ok ? `succeeded after ${Math.round(at[at.length - 1][0])} s` : err === 'Card declined' ? 'failed at once' : 'gave up'}</b></div>`;
      el.querySelector('#rt-say').innerHTML = err === 'Card declined' ? 'CardDeclined is in <code>nonRetryableErrorTypes</code>, so the error goes straight back to the workflow, which releases the inventory and cancels the order.' : ok ? 'Exponential backoff spaced the attempts out until the service recovered.' : `All ${v.attempts} attempts fell inside the outage. Raise the attempts or the maximum interval, or let the workflow handle the failure.`;
    }
    draw();
  }

  /* ---------- Plate 4: determinism ---------- */
  function determinism(el) {
    let clock = 'Workflow clock', t = 17 * 60 + 3;
    el.innerHTML = `<div class="ctrls" id="dt-c"></div><div class="ctrls"><label for="dt-t">Replay happens at</label><input type="range" id="dt-t" min="${16 * 60 + 50}" max="${17 * 60 + 30}" value="${t}"><b id="dt-tv" style="font-family:var(--disp)"></b></div><div id="dt-v" class="split"></div>`;
    el.querySelector('#dt-c').appendChild(seg(['Wall clock', 'Workflow clock'], clock, v => { clock = v; draw(); }));
    const r = el.querySelector('#dt-t'); r.addEventListener('input', () => { t = +r.value; draw(); });
    const hm = m => `${Math.floor(m / 60) - 12}:${String(m % 60).padStart(2, '0')} pm`;
    function draw() {
      el.querySelector('#dt-tv').textContent = hm(t);
      const seen = clock === 'Wall clock' ? t : 16 * 60 + 59, dec = seen < 17 * 60 ? 'same-day' : 'next-day', ok = dec === 'same-day';
      el.querySelector('#dt-v').innerHTML = `<div style="${box('var(--wash)', 'var(--ink)', 'transparent')}"><b>Original run, 4:59 pm</b><br>Code saw 4:59 pm, chose <code>same-day</code>.<br>History: <code>ScheduleActivity requestShipment(same-day)</code></div>
        <div style="${box(ok ? 'var(--t-tint)' : 'var(--ink)', ok ? 'var(--ink)' : 'var(--paper)', ok ? 'var(--t)' : 'var(--ink)')}"><b>Replay at ${hm(t)}</b><br>Code saw ${hm(seen)} via the ${clock.toLowerCase()}, chose <code style="${ok ? '' : 'background:var(--paper);color:var(--ink)'}">${dec}</code>.<br>${ok ? 'Matches the history. Replay continues.' : '<b>Non-determinism error:</b> the history says same-day was scheduled, but the code now asks for next-day. Temporal stops the workflow instead of corrupting the order.'}</div>`;
    }
    draw();
  }

  /* ---------- Plate 5: waits ---------- */
  function waits(el) {
    let n = 1e5;
    el.innerHTML = `<svg viewBox="0 0 600 92" style="width:100%;font-family:var(--disp)" role="img" aria-label="One order over seven days">
      ${[0, 1, 2, 3, 4, 5, 6, 7].map(d => `<text x="${30 + d * 76}" y="86" text-anchor="middle" font-size="11" fill="var(--ink2)">day ${d}</text>`).join('')}
      <rect x="30" y="34" width="12" height="22" rx="3" fill="var(--t)"/><text x="30" y="26" font-size="12" fill="var(--ink)">reserve, charge, ship</text>
      <rect x="44" y="40" width="182" height="10" rx="5" fill="none" stroke="var(--t)" stroke-dasharray="4 4"/><text x="120" y="66" text-anchor="middle" font-size="12" fill="var(--ink2)">in transit: waiting for a signal</text>
      <rect x="228" y="34" width="6" height="22" rx="2" fill="var(--t)"/>
      <rect x="236" y="40" width="226" height="10" rx="5" fill="none" stroke="var(--ink2)" stroke-dasharray="4 4"/><text x="350" y="66" text-anchor="middle" font-size="12" fill="var(--ink2)">durable timer: 3 days</text>
      <rect x="464" y="34" width="6" height="22" rx="2" fill="var(--t)"/><text x="474" y="26" font-size="12" fill="var(--ink)">review email</text></svg>
      <div class="ctrls" style="margin-top:12px"><label for="wt-n">Orders in flight</label><input type="range" id="wt-n" min="3" max="7" step=".1" value="5"><b id="wt-nv" style="font-family:var(--disp)"></b></div><div class="bars" id="wt-b"></div>`;
    const r = el.querySelector('#wt-n'); r.addEventListener('input', () => { n = 10 ** +r.value; draw(); });
    function draw() {
      el.querySelector('#wt-nv').textContent = fmt(n);
      const naive = n, temporal = Math.max(1, n * 3 / (7 * 86400)), mx = Math.log10(naive + 1);
      el.querySelector('#wt-b').innerHTML = [['One thread held per order', naive, 0], ['Temporal worker slots busy', temporal, 1]].map(([l, v, hi]) => `<div class="r${hi ? ' hi' : ''}"><span>${l}</span><span class="tr"><i style="width:${Math.max(1, Math.log10(v + 1) / mx * 100)}%"></i></span><span class="v" style="min-width:80px">${v < 10 ? v.toFixed(1) : fmt(v)}</span></div>`).join('') + '<p class="hint">Log scale. Assumes about 3 seconds of real work per order over its 7 days. While waiting, an order is only rows in Temporal\'s database: no thread, no memory, no worker.</p>';
    }
    draw();
  }

  /* ---------- Plate 6: saga ---------- */
  function saga(el) {
    const STEPS = [['Reserve inventory', 'Release inventory'], ['Charge customer', 'Refund payment'], ['Request shipment', 'Cancel shipment'], ['Send confirmation', null]];
    let fail = 'Shipment refused';
    const F = { 'Nothing fails': -1, 'Card declined': 1, 'Shipment refused': 2 };
    el.innerHTML = `<div class="ctrls" id="sg-c"></div><div class="ctrls"><button type="button" class="pbtn go" id="sg-go">Run the order</button></div><div id="sg-v" style="display:grid;gap:6px"></div>`;
    el.querySelector('#sg-c').appendChild(seg(Object.keys(F), fail, v => { fail = v; run(); }));
    function run() {
      const f = F[fail], ev = [];
      for (let i = 0; i < STEPS.length; i++) { if (i === f) { ev.push(['fail', STEPS[i][0] + ': failed permanently']); for (let j = i - 1; j >= 0; j--) if (STEPS[j][1]) ev.push(['undo', STEPS[j][1]]); ev.push(['end', 'Order cancelled; the customer is told why']); break; } ev.push(['ok', STEPS[i][0]]); if (i === STEPS.length - 1) ev.push(['end', 'Order complete']); }
      const v = el.querySelector('#sg-v'); v.innerHTML = '';
      ev.forEach((e, k) => later(() => v.insertAdjacentHTML('beforeend', `<div style="${box(e[0] === 'ok' ? 'var(--wash)' : e[0] === 'fail' ? 'var(--ink)' : e[0] === 'undo' ? 'var(--t-tint)' : 'var(--paper)', e[0] === 'fail' ? 'var(--paper)' : 'var(--ink)', e[0] === 'end' ? 'var(--t)' : 'transparent')};animation:arrive .4s var(--ease)"><b>${{ ok: 'Done', fail: 'Failed', undo: 'Compensate', end: 'Result' }[e[0]]}</b> · ${e[1]}</div>`), k * 420));
    }
    el.querySelector('#sg-go').addEventListener('click', run); run();
  }

  /* ---------- Plate 7: decide ---------- */
  function decide(el) {
    const Q = [['Several steps across different services', 2], ['Waits on outside events or people', 2], ['Waits hours or days between steps', 2], ['Must survive a crash halfway and resume', 2], ['Needs to undo earlier steps on failure', 1], ['Support needs to see where each run is', 1], ['It is one quick step', -3], ['It only runs on a fixed schedule', -1]];
    const on = new Set([0, 3]);
    el.innerHTML = `<div id="dc-q" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:4px 18px"></div><div id="dc-v" style="margin-top:14px"></div>`;
    el.querySelector('#dc-q').innerHTML = Q.map(([q], i) => `<label class="check" style="font-family:var(--disp);font-size:15px"><input type="checkbox" data-i="${i}" ${on.has(i) ? 'checked' : ''}><span>${q}</span></label>`).join('');
    el.querySelectorAll('#dc-q input').forEach(c => c.addEventListener('change', () => { c.checked ? on.add(+c.dataset.i) : on.delete(+c.dataset.i); draw(); }));
    function draw() {
      const s = [...on].reduce((a, i) => a + Q[i][1], 0);
      const [t, d] = on.has(6) && s < 4 ? ['A queue and a worker', 'One step with no waiting: a message on a queue and a worker that processes it, with retries and a dead letter queue.']
        : on.has(7) && s < 3 ? ['A scheduler or cron job', 'A fixed schedule and little coordination: a scheduled job is simpler. Temporal also has schedules if the job grows into a multi-step process.']
        : s >= 5 ? ['A durable workflow engine', 'Multi-step, long-running and must survive failures: Temporal (or Step Functions, Durable Functions, Cadence) replaces the state table, sweepers and timers you would otherwise build.']
        : ['Either can work', 'A queue with a state table and an outbox is fine at this size. Reach for a workflow engine as steps, waits and failure paths grow.'];
      el.querySelector('#dc-v').innerHTML = `<div style="${box(s >= 5 ? 'var(--t)' : 'var(--wash)', s >= 5 ? 'var(--t-on)' : 'var(--ink)', 'transparent')};font-size:16px"><b style="font-size:18px">${t}</b><br>${d}</div>`;
    }
    draw();
  }

  const PL = { cover, replay, idem, retry, determinism, waits, saga, decide };
  function init(root) {
    stops.forEach(f => f()); stops = [];
    root.querySelectorAll('[data-plate]').forEach(el => { const f = PL[el.dataset.plate]; if (!f) return; try { f(el); } catch (e) { console.error('plate', el.dataset.plate, e); el.innerHTML = '<p class="hint">This plate could not start in this browser.</p>'; } });
  }
  return { init, stop() { stops.forEach(f => f()); stops = []; } };
})();
