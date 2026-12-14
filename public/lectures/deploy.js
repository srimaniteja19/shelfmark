window.SM_PLATES = (() => {
  let stops = [];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const later = (f, ms) => { const t = setTimeout(f, reduce.matches ? 0 : ms); stops.push(() => clearTimeout(t)); return t; };
  function seg(items, cur, on) {
    const w = document.createElement('div'); w.className = 'seg';
    w.innerHTML = items.map((it, i) => `<button type="button" data-i="${i}" aria-pressed="${it === cur}">${esc(it)}</button>`).join('');
    w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; w.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); on(items[+b.dataset.i]); });
    return w;
  }
  function toggle(label, on, init = false) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pbtn' + (init ? ' go' : ''); b.setAttribute('aria-pressed', init); b.textContent = label;
    b.addEventListener('click', () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); b.classList.toggle('go', v); on(v); });
    return b;
  }
  const pass = '<b style="color:var(--t-ink)">✓</b>', fail = '<b style="background:var(--ink);color:var(--paper);border-radius:4px;padding:0 5px">✕</b>';

  /* ---------- cover ---------- */
  function cover(el) {
    const S = ['Commit', 'Checks', 'Build', 'Preview', 'Production'];
    el.innerHTML = `<div style="font-family:var(--disp)"><div style="position:relative;padding:34px 0 10px">
      <div style="position:absolute;left:4%;right:4%;top:56px;height:4px;background:var(--rule);border-radius:2px"></div>
      <div id="cv-bar" style="position:absolute;left:4%;top:56px;height:4px;width:0;background:var(--t);border-radius:2px;transition:width .6s var(--ease)"></div>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);position:relative">${S.map((s, i) => `<div style="display:grid;justify-items:center;gap:10px"><span class="cv-dot" style="width:48px;height:48px;border-radius:50%;border:2px solid var(--ink);background:var(--paper);display:grid;place-items:center;font-weight:600;transition:background .3s,color .3s">${i + 1}</span><span style="font-size:15px;font-weight:500">${s}</span></div>`).join('')}</div></div>
      <div id="cv-log" style="margin-top:22px;font-family:var(--mono);font-size:13px;line-height:1.8;min-height:9em;padding:14px 16px;border-radius:12px;background:var(--wash)"></div>
      <button type="button" class="pbtn" id="cv-go" style="margin-top:12px">Ship it again</button></div>`;
    const L = ['git push origin feature/zip-code', '✓ tsc, eslint, 214 tests passed', '✓ image built in 48 s', '✓ preview live, env validated', '✓ production: canary 5% → 100%'];
    const run = () => {
      const dots = el.querySelectorAll('.cv-dot'), log = el.querySelector('#cv-log'), bar = el.querySelector('#cv-bar');
      dots.forEach((d, i) => { d.style.background = 'var(--paper)'; d.style.color = 'var(--ink)'; d.textContent = i + 1; }); log.textContent = ''; bar.style.width = '0';
      S.forEach((s, i) => later(() => { dots[i].style.background = 'var(--t)'; dots[i].style.color = 'var(--t-on)'; dots[i].textContent = '✓'; bar.style.width = `${92 * i / 4}%`; log.textContent += L[i] + '\n'; }, 400 + i * 650));
    };
    el.querySelector('#cv-go').addEventListener('click', run); run();
    el.querySelector('#cv-log').style.whiteSpace = 'pre-wrap';
  }

  /* ---------- Plate 1: pipeline ---------- */
  function pipe(el) {
    const ST = ['Commit', 'Type check', 'Lint', 'Tests', 'Build', 'Preview', 'Production'];
    const BUGS = [['Type error', 1, 'tsc: Property "zipCode" does not exist on type "Order".'], ['Unused variable', 2, 'eslint: "oldTotal" is assigned a value but never used.'], ['Failing test', 3, '1 failed: refunds round half-cents the wrong way.'], ['Missing env var', 5, 'Preview refused to boot: STRIPE_SECRET_KEY is required. Production never saw it.'], ['Bug only real data triggers', 6, 'Users with no billing address get a 500 at checkout. Caught by error-rate alerts, after customers hit it.']];
    const on = new Set();
    el.innerHTML = `<div class="ctrls" id="pp-t"></div><div class="ctrls"><button type="button" class="pbtn go" id="pp-go">Push to main</button></div>
      <div id="pp-v" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;font-family:var(--disp);font-size:13px"></div><p class="say" id="pp-say">Plant a mistake, or push a clean change.</p>`;
    BUGS.forEach(([n], i) => el.querySelector('#pp-t').appendChild(toggle(n, v => { v ? on.add(i) : on.delete(i); paint(-1); })));
    const v = el.querySelector('#pp-v');
    const paint = (k, stopAt) => { v.innerHTML = ST.map((s, i) => { const st = i < k || (i === k && stopAt == null) ? 'ok' : i === stopAt ? 'bad' : 'idle'; return `<div style="padding:12px 6px;border-radius:10px;text-align:center;border:1.5px solid ${st === 'bad' ? 'var(--ink)' : 'var(--rule)'};background:${st === 'ok' ? 'var(--t)' : st === 'bad' ? 'var(--ink)' : 'var(--paper)'};color:${st === 'ok' ? 'var(--t-on)' : st === 'bad' ? 'var(--paper)' : 'var(--ink)'};transition:background .25s">${st === 'ok' ? '✓ ' : st === 'bad' ? '✕ ' : ''}${s}</div>`; }).join(''); };
    el.querySelector('#pp-go').addEventListener('click', () => {
      const first = [...on].map(i => BUGS[i]).sort((a, b) => a[1] - b[1])[0];
      const stop = first ? first[1] : null, end = stop ?? ST.length - 1;
      el.querySelector('#pp-say').textContent = 'Running…';
      for (let k = 0; k <= end; k++) later(() => { paint(k, k === end ? stop : null); if (k === end) el.querySelector('#pp-say').innerHTML = first ? `<b>Stopped at ${ST[stop]}.</b> ${esc(first[2])}${stop < 6 ? ' Nobody outside the team was affected.' : ''}` : '<b>Live.</b> Every check passed and the change reached production.'; }, k * 380);
    });
    paint(-1);
  }

  /* ---------- Plate 2: compose ---------- */
  function compose(el) {
    const SV = [['api', 'Your API', 'container', 'container'], ['auth', 'Auth service', 'container', 'container'], ['db', 'Postgres', 'container', 'Managed database (RDS)'], ['cache', 'Redis cache', 'container', 'Managed Redis (ElastiCache)'], ['queue', 'Queue', 'container (LocalStack)', 'SQS'], ['media', 'File storage', 'container (MinIO)', 'S3']];
    let env = 'Development';
    el.innerHTML = `<div class="ctrls" id="cp-c"></div><div class="split"><div id="cp-v" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"></div><pre id="cp-y" style="margin:0;padding:14px;border-radius:10px;background:var(--wash);font-size:13px;white-space:pre-wrap"></pre></div>`;
    el.querySelector('#cp-c').appendChild(seg(['Development', 'Production'], env, v => { env = v; draw(); }));
    function draw() {
      const prod = env === 'Production';
      el.querySelector('#cp-v').innerHTML = SV.map(([id, n, d, p]) => { const how = prod ? p : d, managed = !how.startsWith('container'); return `<div style="padding:12px;border-radius:10px;border:1.5px solid ${managed ? 'var(--t)' : 'var(--ink)'};background:${managed ? 'var(--t-tint)' : 'var(--paper)'};font-family:var(--disp)"><b>${n}</b><br><span style="font-size:13px;color:var(--ink2)">${managed ? 'managed service: ' : ''}${how}</span></div>`; }).join('');
      const inC = SV.filter(s => (prod ? s[3] : s[2]).startsWith('container'));
      el.querySelector('#cp-y').textContent = `# docker compose ${prod ? '--profile prod ' : ''}up\nservices:\n` + inC.map(([id]) => `  ${id}:\n    ${id === 'api' || id === 'auth' ? `build: ./${id}` : `image: ${({ db: 'postgres:16', cache: 'redis:7', queue: 'localstack/localstack', media: 'minio/minio' })[id]}`}`).join('\n') + (prod ? `\n# db, cache, queue and storage come from\n# environment variables pointing at managed services` : '');
    }
    draw();
  }

  /* ---------- Plate 3: env vars ---------- */
  function envPlate(el) {
    const V = [['DATABASE_URL', 'connects to localhost: every request that touches the database fails'], ['STRIPE_SECRET_KEY', 'uses a test key: checkouts succeed but no money is ever taken'], ['JWT_SECRET', 'signs sessions with "dev-secret" from the source code: anyone can forge a login'], ['NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', 'the payment form never loads']];
    const set = new Set(V.map(v => v[0])); let leak = false;
    el.innerHTML = `<div class="hint" style="margin:0 0 8px">Set in production:</div><div class="ctrls" id="en-t"></div><div class="ctrls" id="en-l"></div><div class="split" id="en-v"></div>`;
    V.forEach(([k]) => el.querySelector('#en-t').appendChild(toggle(k, v => { v ? set.add(k) : set.delete(k); draw(); }, true)));
    el.querySelector('#en-l').appendChild(toggle('Import STRIPE_SECRET_KEY in a client component', v => { leak = v; draw(); }));
    function draw() {
      const miss = V.filter(([k]) => !set.has(k));
      const a = miss.length ? `<p style="margin:0 0 8px"><b>Boots fine. Then:</b></p><ul style="margin:0;padding-left:1.2em">${miss.map(([k, c]) => `<li><code>${k}</code> missing, so it ${c}.</li>`).join('')}</ul>` : '<p style="margin:0">Boots and works.</p>';
      const b = miss.length ? `<p style="margin:0"><b>Refuses to boot:</b> ${miss.map(m => `<code>${m[0]}</code>`).join(', ')} ${miss.length > 1 ? 'are' : 'is'} required. The deploy fails, and the previous version keeps serving users.</p>` : '<p style="margin:0">Boots and works.</p>';
      const bundle = ['NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY'].filter(k => set.has(k)).concat(leak && set.has('STRIPE_SECRET_KEY') ? ['STRIPE_SECRET_KEY'] : []);
      el.querySelector('#en-v').innerHTML = [['With fallbacks', a, miss.length], ['Validated at startup', b, 0]].map(([t, body, bad]) => `<div style="padding:14px 16px;border-radius:12px;border:1.5px solid ${bad ? 'var(--ink)' : 'var(--t)'};background:${bad ? 'var(--paper)' : 'var(--t-tint)'};font-family:var(--disp);font-size:15px;line-height:1.45"><b style="font-size:17px">${t}</b><div style="margin-top:8px">${body}</div></div>`).join('')
        + `<div style="grid-column:1/-1;font-family:var(--disp);font-size:14px"><b>In the browser bundle:</b> ${bundle.length ? bundle.map(k => `<code style="${k === 'STRIPE_SECRET_KEY' ? 'background:var(--ink);color:var(--paper)' : ''}">${k}</code>`).join(' ') : 'nothing'}${leak && set.has('STRIPE_SECRET_KEY') ? ' <b>Your secret key is now readable by anyone who opens the page. Most frameworks refuse to bundle unprefixed variables; a hand-rolled build may not.</b>' : ''}</div>`;
    }
    draw();
  }

  /* ---------- Plate 4: DNS caches ---------- */
  function dns(el) {
    const R = ['Frankfurt', 'Mumbai', 'São Paulo', 'Tokyo', 'Virginia', 'Sydney'], OFF = [.08, .93, .41, .67, .22, .55];
    let ttl = 3600, t = 0, raf = 0;
    el.innerHTML = `<div class="ctrls"><span id="dn-s"></span><button type="button" class="pbtn go" id="dn-go">Change the A record, then run the clock</button></div>
      <div style="font-family:var(--disp);display:flex;justify-content:space-between;gap:12px;margin-bottom:8px"><span>Time since the change: <b id="dn-t">0 s</b></span><span><b id="dn-p">0</b> of 6 resolvers updated</span></div>
      <div style="height:8px;border-radius:4px;background:var(--wash);overflow:hidden;margin-bottom:14px"><i id="dn-bar" style="display:block;height:100%;width:0;background:var(--t)"></i></div>
      <div id="dn-v" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px"></div>`;
    const TT = { '5 minutes': 300, '1 hour': 3600, '1 day': 86400 };
    el.querySelector('#dn-s').appendChild(seg(Object.keys(TT), '1 hour', v => { ttl = TT[v]; t = 0; cancelAnimationFrame(raf); draw(); }));
    const human = s => s < 120 ? `${Math.round(s)} s` : s < 7200 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`;
    function draw() {
      let n = 0;
      el.querySelector('#dn-v').innerHTML = R.map((r, i) => { const exp = OFF[i] * ttl, upd = t > 0 && t >= exp; if (upd) n++; return `<div style="padding:12px;border-radius:10px;border:1.5px solid ${upd ? 'var(--t)' : 'var(--rule)'};background:${upd ? 'var(--t-tint)' : 'var(--paper)'};font-family:var(--disp);font-size:14px"><b>${r}</b><br><code>${upd ? '198.51.100.20' : '203.0.113.10'}</code><br><span style="color:var(--ink2);font-size:12px">${upd ? 'new address' : t > 0 ? `cache expires in ${human(exp - t)}` : `cached, TTL ${human(ttl)}`}</span></div>`; }).join('');
      el.querySelector('#dn-t').textContent = human(t); el.querySelector('#dn-p').textContent = n; el.querySelector('#dn-bar').style.width = (n / 6 * 100) + '%';
    }
    el.querySelector('#dn-go').addEventListener('click', () => {
      cancelAnimationFrame(raf); const start = performance.now(), dur = reduce.matches ? 1 : 5000;
      const step = now => { t = Math.min(1, (now - start) / dur) * ttl * 1.02; draw(); if (t < ttl * 1.02) raf = requestAnimationFrame(step); };
      t = 1; raf = requestAnimationFrame(step);
    });
    stops.push(() => cancelAnimationFrame(raf));
    draw();
  }

  /* ---------- Plate 5: email auth ---------- */
  function mail(el) {
    const SND = { 'Your email provider': [1, 1], 'A spoofer\'s server': [0, 0], 'Newsletter tool, not in SPF': [0, 1] };
    const POL = ['No DMARC record', 'p=none', 'p=quarantine', 'p=reject'];
    let s = 'A spoofer\'s server', p = 'p=reject';
    el.innerHTML = `<div class="ctrls" id="ml-s"></div><div class="ctrls" id="ml-p"></div><div class="split" id="ml-v"></div>`;
    el.querySelector('#ml-s').appendChild(seg(Object.keys(SND), s, v => { s = v; draw(); }));
    el.querySelector('#ml-p').appendChild(seg(POL, p, v => { p = v; draw(); }));
    function draw() {
      const [spf, dkim] = SND[s], dm = spf || dkim;
      let verdict, tone;
      if (dm) { verdict = 'Delivered to the inbox'; tone = 't'; }
      else if (p === 'p=reject') { verdict = 'Rejected: never delivered'; tone = 'i'; }
      else if (p === 'p=quarantine') { verdict = 'Sent to the spam folder'; tone = 'i'; }
      else { verdict = 'Receiver decides: it may well reach the inbox'; tone = 'w'; }
      el.querySelector('#ml-v').innerHTML = `<div style="font-family:var(--mono);font-size:13px;line-height:1.7;padding:14px;border-radius:10px;background:var(--wash)">From: billing@example.com<br>Subject: Your invoice is overdue<br>Sent by: ${s === 'Your email provider' ? '198.51.100.7 (your provider)' : s.startsWith('A spoofer') ? '192.0.2.66 (unknown server)' : '203.0.113.40 (newsletter tool)'}<br>DKIM-Signature: ${dkim ? 'd=example.com; valid' : 'none, or not for example.com'}</div>
        <div style="font-family:var(--disp);font-size:15px;display:grid;gap:8px">
          <div>${spf ? pass : fail} SPF: ${spf ? 'sending IP is in example.com\'s list' : 'sending IP is not in example.com\'s list'}</div>
          <div>${dkim ? pass : fail} DKIM: ${dkim ? 'signature verifies with example.com\'s public key' : 'no valid signature from example.com'}</div>
          <div>${p === 'No DMARC record' ? '<b style="color:var(--ink2)">–</b> DMARC: no policy published' : `${dm ? pass : fail} DMARC: ${dm ? 'a check passed and matches the From domain' : `nothing passed; policy is ${p.slice(2)}`}`}</div>
          <div style="margin-top:6px;padding:12px 14px;border-radius:10px;background:${tone === 't' ? 'var(--t-tint)' : tone === 'i' ? 'var(--ink)' : 'var(--paper)'};color:${tone === 'i' ? 'var(--paper)' : 'var(--ink)'};border:1.5px solid ${tone === 'w' ? 'var(--t)' : 'transparent'}"><b>${verdict}</b>${p !== 'No DMARC record' ? '<br><span style="font-size:13px;opacity:.8">A report of this result goes to the address in your DMARC record.</span>' : ''}</div>
          ${s.startsWith('Newsletter') ? '<p class="hint" style="margin:0">DMARC needs only one aligned pass, so the DKIM signature saves this message. Still, add the tool to your SPF record.</p>' : ''}</div>`;
    }
    draw();
  }

  /* ---------- Plate 6: migration during a rolling deploy ---------- */
  function migrate(el) {
    let mode = 'Rename in one migration';
    el.innerHTML = `<div class="ctrls" id="mg-c"></div><div id="mg-v"></div>`;
    el.querySelector('#mg-c').appendChild(seg(['Rename in one migration', 'Expand and contract'], mode, v => { mode = v; draw(); }));
    function draw() {
      const one = mode.startsWith('Rename');
      const steps = one
        ? [['Migration renames zip to zip_code', ['old', 'old', 'old', 'old'], 'zip_code'], ['Instance 1 replaced', ['new', 'old', 'old', 'old'], 'zip_code'], ['Instance 2 replaced', ['new', 'new', 'old', 'old'], 'zip_code'], ['Instance 3 replaced', ['new', 'new', 'new', 'old'], 'zip_code'], ['Instance 4 replaced', ['new', 'new', 'new', 'new'], 'zip_code']]
        : [['Expand: add zip_code', ['old', 'old', 'old', 'old'], 'zip + zip_code'], ['Instance 1 replaced (writes both)', ['new', 'old', 'old', 'old'], 'zip + zip_code'], ['Instances 2 to 4 replaced', ['new', 'new', 'new', 'new'], 'zip + zip_code'], ['Backfill old rows in batches', ['new', 'new', 'new', 'new'], 'zip + zip_code (filled)'], ['Later release: contract, drop zip', ['new', 'new', 'new', 'new'], 'zip_code']];
      const errs = st => st[1].filter(v => v === 'old').length * (st[2] === 'zip_code' ? 250 : 0);
      el.querySelector('#mg-v').innerHTML = `<div style="display:grid;gap:8px">${steps.map((st, i) => `<div style="display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) minmax(0,.9fr) 96px;gap:10px;align-items:center;font:14px var(--disp);padding:8px 10px;border-radius:10px;background:var(--wash)">
          <span><b>${i + 1}.</b> ${st[0]}</span><span style="display:flex;gap:4px">${st[1].map(v => `<i title="${v} code" style="flex:1;height:26px;border-radius:5px;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:600;background:${v === 'new' ? 'var(--t)' : 'var(--ink)'};color:${v === 'new' ? 'var(--t-on)' : 'var(--paper)'}">${v}</i>`).join('')}</span>
          <code style="font-size:12px">${st[2]}</code><b style="text-align:right;${errs(st) ? 'color:var(--t-ink)' : ''}">${errs(st) ? fmt(errs(st)) + ' errors' : 'no errors'}</b></div>`).join('')}</div>
        <div class="readout"><div><small>Failed requests during the rollout</small><b class="t">${fmt(steps.reduce((a, s) => a + errs(s), 0))}</b></div><div><small>Assumed load</small><b>250 per instance per step</b></div></div>
        <p class="hint">${one ? 'Every old instance still queries zip, which no longer exists, until it is replaced. The faster the rollout, the fewer errors, but never zero.' : 'At every step, both old and new code find the columns they expect. Dropping zip waits until no running code reads it.'}</p>`;
    }
    draw();
  }

  /* ---------- Plate 7: release strategies ---------- */
  function release(el) {
    const RATE = 1000 * .3, DET = 5;
    const exp = {
      'All at once': m => m < DET + 5 ? 1 : 0,
      'Rolling': m => m < DET ? m / 10 : m < DET + 3 ? .5 * (1 - (m - DET) / 3) : 0,
      'Blue/green': m => m < DET ? 1 : 0,
      'Canary 5%': m => m < DET ? .05 : 0
    };
    let cur = 'Canary 5%';
    el.innerHTML = `<div class="ctrls" id="rl-c"></div><div class="svgwrap"><svg id="rl-s" viewBox="0 0 640 230" style="width:100%;min-width:480px;font-family:var(--disp)"></svg></div><div class="bars" id="rl-b" style="margin-top:10px"></div>`;
    el.querySelector('#rl-c').appendChild(seg(Object.keys(exp), cur, v => { cur = v; draw(); }));
    const total = f => { let s = 0; for (let k = 0; k < 3000; k++) s += f((k + .5) * .005) * RATE * .005; return s; };
    function draw() {
      const X = m => 50 + m / 15 * 570, Y = e => 190 - e * 160;
      const path = f => { let d = ''; for (let m = 0; m <= 15.001; m += .1) d += (d ? 'L' : 'M') + X(m).toFixed(1) + ' ' + Y(f(m)).toFixed(1); return d; };
      const f = exp[cur];
      el.querySelector('#rl-s').innerHTML = `${[0, .5, 1].map(v => `<path d="M50 ${Y(v)}H620" stroke="var(--rule)"/><text x="44" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="var(--ink2)">${v * 100}%</text>`).join('')}
        ${[0, 5, 10, 15].map(m => `<text x="${X(m)}" y="210" text-anchor="middle" font-size="11" fill="var(--ink2)">${m} min</text>`).join('')}
        <path d="M${X(DET)} 22V190" stroke="var(--ink)" stroke-dasharray="4 4"/><text x="${X(DET) + 6}" y="30" font-size="12" fill="var(--ink)">monitoring notices errors</text>
        ${Object.entries(exp).filter(([k]) => k !== cur).map(([k, g]) => `<path d="${path(g)}" fill="none" stroke="var(--ink2)" stroke-width="1" opacity=".5"/>`).join('')}
        <path d="${path(f)}L${X(15)} 190L${X(0)} 190Z" fill="var(--t)" fill-opacity=".25"/><path d="${path(f)}" fill="none" stroke="var(--t)" stroke-width="2.5"/>
        <text x="50" y="14" font-size="12" fill="var(--ink2)">Share of users on the bad version</text>`;
      const T = Object.fromEntries(Object.entries(exp).map(([k, g]) => [k, total(g)])), mx = Math.max(...Object.values(T));
      el.querySelector('#rl-b').innerHTML = Object.entries(T).map(([k, v]) => `<div class="r${k === cur ? ' hi' : ''}"><span>${k}</span><span class="tr"><i style="width:${v / mx * 100}%"></i></span><span class="v">${fmt(v)}</span></div>`).join('') + '<p class="hint">Failed requests, at 1,000 requests a minute and a 30% failure rate. All at once also needs 5 minutes to redeploy the old version; rolling needs 3 to drain back.</p>';
    }
    draw();
  }

  const PL = { cover, pipe, compose, env: envPlate, dns, mail, migrate, release };
  function init(root) {
    stops.forEach(f => f()); stops = [];
    root.querySelectorAll('[data-plate]').forEach(el => { const f = PL[el.dataset.plate]; if (!f) return; try { f(el); } catch (e) { console.error('plate', el.dataset.plate, e); el.innerHTML = '<p class="hint">This plate could not start in this browser.</p>'; } });
  }
  return { init, stop() { stops.forEach(f => f()); stops = []; } };
})();
