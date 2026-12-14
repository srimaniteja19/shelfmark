window.SM_PLATES = (() => {
  const { esc, fmt, rng, clamp, seg, bars, readout, slider } = SMK;
  /* hand-made next-word scores after "Our new coffee shop is called" */
  const DIST = [['The', 3.2], ['Bean', 2.6], ['Brew', 2.4], ['Grind', 2.0], ['Common', 1.6], ['Daily', 1.5], ['Steam', 1.2], ['Roast', 1.1], ['Corner', .9], ['Morning', .8], ['Velvet', .4], ['Harbor', .2], ['Owl', 0], ['Quartz', -.5], ['Zebra', -1.2], ['Asparagus', -2], ['Tax', -2.6], ['Banana', -3]];
  const soft = (T) => { const e = DIST.map(([, z]) => Math.exp(z / Math.max(T, .01))), s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };
  const pick = (P, r) => { let u = r(), i = 0; for (; i < P.length - 1; i++) { u -= P[i]; if (u <= 0) break; } return i; };

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    el.innerHTML = `<div style="font:700 clamp(18px,2.2vw,26px)/1.3 var(--disp);letter-spacing:-.02em;margin-bottom:12px">Our new coffee shop is called <span id="tc-w" style="background:var(--t);color:var(--t-on);padding:0 .15em"></span></div><div id="tc-b"></div><div class="lbl" id="tc-l" style="margin-top:10px"></div>`;
    const r = rng(3); let k = 0; const temps = [.3, .8, 1.4];
    const draw = () => { const t = temps[k % 3], P = soft(t), i = pick(P, r); el.querySelector('#tc-w').textContent = DIST[i][0]; el.querySelector('#tc-b').innerHTML = bars(DIST.slice(0, 6).map(([w], j) => [w, P[j], j === i]), Math.max(.4, P[0])); el.querySelector('#tc-l').textContent = `Temperature ${t}`; k++; };
    draw(); T.every(draw, 1600);
  }

  /* ---------- Plate 1: assemble ---------- */
  function assemble(el) {
    const PARTS = [['task', 'Task', 'Classify the support ticket below into exactly one category.', 'what job to do'],
      ['ctx', 'Context', 'Our support agents use this to route tickets automatically, so accuracy matters more than speed.', 'what matters and why'],
      ['cat', 'Categories', 'Categories: billing (charges, refunds, invoices), bug (something broken), account (login, settings, deletion), feature (requests for something new), other.', 'what the categories mean'],
      ['rules', 'Edge cases', 'If a ticket fits two categories, pick the one the customer most needs solved. If none fit, use other. Do not guess at facts not in the ticket.', 'what to do when it\'s unclear'],
      ['ex', 'Examples', '<example>Ticket: I was charged twice for March.\nCategory: billing</example>\n<example>Ticket: Export does nothing on Safari.\nCategory: bug</example>', 'what good output looks like'],
      ['fmt', 'Output format', 'Reply with only the category name, in lower case.', 'what shape the reply takes']];
    const on = new Set(['task']);
    el.innerHTML = `<div id="as-t" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px"></div><div class="split" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)"><pre id="as-p" style="margin:0;white-space:pre-wrap;background:#111;color:#F2EFE6;padding:14px 16px;font:13px/1.55 var(--mono);border:2px solid var(--ink);min-height:200px"></pre><div><div id="as-r"></div><div class="lbl" style="margin:12px 0 6px">The model has to guess</div><ul id="as-g" style="margin:0;padding-left:1.2em;font:500 15px/1.5 var(--disp)"></ul></div></div>`;
    el.querySelector('#as-t').innerHTML = PARTS.map(([k, l]) => `<button type="button" class="pbtn" data-k="${k}" aria-pressed="${on.has(k)}">${l}</button>`).join('');
    el.querySelectorAll('#as-t button').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); b.style.background = on.has(k) ? 'var(--t)' : ''; b.style.color = on.has(k) ? 'var(--t-on)' : ''; draw(); }));
    function draw() {
      el.querySelectorAll('#as-t button').forEach(b => { b.style.background = on.has(b.dataset.k) ? 'var(--t)' : ''; b.style.color = on.has(b.dataset.k) ? 'var(--t-on)' : ''; });
      const body = PARTS.filter(([k]) => on.has(k)).map(([, , t]) => t).join('\n\n') + '\n\n<ticket>\nHi, I changed my email last week and now I can\'t log in, and I also got billed again??\n</ticket>';
      el.querySelector('#as-p').textContent = body;
      el.querySelector('#as-r').innerHTML = readout([['Parts included', `${on.size} of ${PARTS.length}`], ['Prompt tokens (estimate)', fmt(body.length / 4), true]]);
      const miss = PARTS.filter(([k]) => !on.has(k));
      el.querySelector('#as-g').innerHTML = miss.length ? miss.map(([, l, , g]) => `<li><b>${l}:</b> ${g}</li>`).join('') : '<li>Nothing important. This ticket is deliberately ambiguous (account and billing), and the edge-case rule tells the model how to decide.</li>';
    }
    draw();
  }

  /* ---------- Plate 2: temperature ---------- */
  function temp(el) {
    let t = .8, seed = 5;
    el.innerHTML = `<div class="ctrls">${slider('tp-t', 'Temperature', 0, 2, .05, t)}<button type="button" class="pbtn go" id="tp-s">Sample 10 again</button></div><div class="split"><div id="tp-b"></div><div><div class="lbl" style="margin-bottom:8px">Ten samples</div><div id="tp-x" style="display:flex;flex-wrap:wrap;gap:6px"></div><div id="tp-r"></div><p class="say" id="tp-say"></p></div></div>`;
    el.querySelector('#tp-t').addEventListener('input', e => { t = +e.target.value; draw(); });
    el.querySelector('#tp-s').addEventListener('click', () => { seed += 11; draw(); });
    function draw() {
      const P = soft(t), r = rng(seed), S = Array.from({ length: 10 }, () => DIST[t < .02 ? 0 : pick(P, r)][0]);
      el.querySelector('#tp-b').innerHTML = bars(DIST.slice(0, 12).map(([w], i) => [w, P[i], i === 0]), Math.max(.3, P[0]));
      el.querySelector('#tp-x').innerHTML = S.map(w => `<span class="chip" style="${['Zebra', 'Asparagus', 'Tax', 'Banana', 'Quartz'].includes(w) ? 'background:var(--ink);color:var(--paper)' : ''}">${w}</span>`).join('');
      const H = -P.reduce((a, p) => a + (p > 0 ? p * Math.log2(p) : 0), 0);
      el.querySelector('#tp-r').innerHTML = readout([['Top word\'s probability', (P[0] * 100).toFixed(0) + '%'], ['Distinct samples', new Set(S).size, true], ['Entropy', H.toFixed(2) + ' bits']]);
      el.querySelector('#tp-t-v').textContent = t.toFixed(2);
      el.querySelector('#tp-say').textContent = t < .2 ? 'Near zero, every sample is the top word: predictable, and dull for naming.' : t > 1.4 ? 'At high temperature, nonsense like "Asparagus" or "Tax" starts appearing (dark chips). Variety goes up; quality goes down.' : 'A middle temperature gives several plausible names with the odd surprise.';
    }
    draw();
  }

  /* ---------- Plate 3: truncation ---------- */
  function trunc(el) {
    let mode = 'Top-p', k = 5, p = .9, mp = .1, t = 1.3;
    el.innerHTML = `<div class="ctrls" id="tr-m"></div><div class="ctrls" id="tr-c"></div><div class="ctrls">${slider('tr-t', 'Temperature', .3, 2, .05, t)}</div><div class="split"><div id="tr-b"></div><div><div id="tr-r"></div><p class="say" id="tr-say"></p></div></div>`;
    el.querySelector('#tr-m').appendChild(seg(['None', 'Top-k', 'Top-p', 'Min-p'], mode, x => { mode = x; ctrl(); draw(); }));
    el.querySelector('#tr-t').addEventListener('input', e => { t = +e.target.value; draw(); });
    function ctrl() {
      const c = el.querySelector('#tr-c');
      c.innerHTML = mode === 'Top-k' ? slider('tr-k', 'k', 1, 18, 1, k) : mode === 'Top-p' ? slider('tr-p', 'p', .1, 1, .01, p) : mode === 'Min-p' ? slider('tr-mp', 'Fraction of the top token', .01, .5, .01, mp) : '<span class="hint" style="margin:0">Every token can be sampled, however unlikely.</span>';
      c.querySelector('input')?.addEventListener('input', e => { const v = +e.target.value; if (mode === 'Top-k') k = v; else if (mode === 'Top-p') p = v; else mp = v; draw(); });
    }
    function draw() {
      const P = soft(t); let keep = P.map(() => true);
      if (mode === 'Top-k') keep = P.map((_, i) => i < k);
      if (mode === 'Top-p') { let c = 0; keep = P.map(v => { const k0 = c < p; c += v; return k0; }); }
      if (mode === 'Min-p') keep = P.map(v => v >= mp * P[0]);
      const z = P.reduce((a, v, i) => a + (keep[i] ? v : 0), 0), Q = P.map((v, i) => keep[i] ? v / z : 0);
      el.querySelector('#tr-b').innerHTML = `<div class="bars">${DIST.map(([w], i) => `<div class="r${i === 0 ? ' hi' : ''}" style="opacity:${keep[i] ? 1 : .3}"><span>${w}</span><span class="tr"><i style="width:${Q[i] / Math.max(.3, Q[0]) * 100}%"></i></span><span class="v">${keep[i] ? Q[i].toFixed(2) : '—'}</span></div>`).join('')}</div>`;
      const tail = P.reduce((a, v, i) => a + (i >= 12 ? v : 0), 0), tailKept = Q.reduce((a, v, i) => a + (i >= 12 ? v : 0), 0);
      el.querySelector('#tr-r').innerHTML = readout([['Candidates kept', keep.filter(Boolean).length + ' of ' + DIST.length], ['Chance of a nonsense word', (tailKept * 100).toFixed(1) + '%', true], ['Without truncation', (tail * 100).toFixed(1) + '%']]);
      if (el.querySelector('#tr-k-v')) el.querySelector('#tr-k-v').textContent = k;
      if (el.querySelector('#tr-p-v')) el.querySelector('#tr-p-v').textContent = p.toFixed(2);
      if (el.querySelector('#tr-mp-v')) el.querySelector('#tr-mp-v').textContent = mp.toFixed(2);
      el.querySelector('#tr-t-v').textContent = t.toFixed(2);
      el.querySelector('#tr-say').textContent = mode === 'None' ? 'At this temperature the long tail adds up to a real chance of a silly word. Truncation removes it.' : mode === 'Top-k' ? 'A fixed number of candidates, whatever the shape of the distribution.' : mode === 'Top-p' ? 'Keeps the most likely words until their probabilities add up to p.' : 'Keeps any word at least this fraction as likely as the top word, so the cut adapts to how confident the model is.';
    }
    ctrl(); draw();
  }

  /* ---------- Plate 4: schema validation ---------- */
  function schema(el) {
    const S = { category: ['billing', 'bug', 'account', 'feature', 'other'] };
    const SAMPLES = { 'Valid': '{"category": "account", "priority": 2, "summary": "Customer cannot log in after changing email; also reports a duplicate charge."}',
      'Chatty': 'Sure! Here is the JSON:\n{"category": "account", "priority": 2, "summary": "Login fails after email change."}',
      'Wrong value': '{"category": "login", "priority": 2, "summary": "Login fails after email change."}',
      'Wrong type': '{"category": "account", "priority": "high", "summary": "Login fails after email change."}',
      'Missing field': '{"category": "account", "summary": "Login fails after email change."}',
      'Extra field': '{"category": "account", "priority": 2, "summary": "Login fails.", "sentiment": "angry"}' };
    let cur = 'Chatty';
    el.innerHTML = `<div class="ctrls" id="sc-s"></div><textarea class="inp" id="sc-t" rows="5" style="font:14px/1.5 var(--mono);resize:vertical" aria-label="Model output to validate"></textarea><div id="sc-v" style="margin-top:12px"></div>`;
    el.querySelector('#sc-s').appendChild(seg(Object.keys(SAMPLES), cur, x => { cur = x; ta.value = SAMPLES[x]; draw(); }));
    const ta = el.querySelector('#sc-t'); ta.value = SAMPLES[cur]; ta.addEventListener('input', draw);
    function validate(txt) {
      let o; try { o = JSON.parse(txt); } catch (e) { return ['Not valid JSON: ' + e.message.replace(/^JSON\.parse: /, '').split(' in JSON')[0] + '. JSON mode or constrained decoding would prevent this.']; }
      const errs = [];
      if (typeof o !== 'object' || o === null || Array.isArray(o)) return ['The top level must be an object.'];
      ['category', 'priority', 'summary'].forEach(k => { if (!(k in o)) errs.push(`Missing required field "${k}".`); });
      if ('category' in o && !S.category.includes(o.category)) errs.push(`"category" must be one of ${S.category.join(', ')}; got ${JSON.stringify(o.category)}.`);
      if ('priority' in o && !(Number.isInteger(o.priority) && o.priority >= 1 && o.priority <= 4)) errs.push(`"priority" must be an integer from 1 to 4; got ${JSON.stringify(o.priority)}.`);
      if ('summary' in o && !(typeof o.summary === 'string' && o.summary.length <= 120)) errs.push(`"summary" must be a string of at most 120 characters${typeof o.summary === 'string' ? `; it has ${o.summary.length}` : ''}.`);
      Object.keys(o).filter(k => !['category', 'priority', 'summary'].includes(k)).forEach(k => errs.push(`Unexpected field "${k}" (additionalProperties is false).`));
      return errs;
    }
    function draw() {
      const e = validate(ta.value);
      el.querySelector('#sc-v').innerHTML = e.length ? `<div style="border:var(--bw) solid var(--ink);padding:12px 14px;background:var(--paper)"><b style="font:700 16px var(--disp);text-transform:uppercase">Invalid</b><ul style="margin:6px 0 0;padding-left:1.2em;font:500 15px/1.5 var(--disp)">${e.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="hint">Retry by sending the model these errors and asking it to correct its output.</p></div>` : `<div style="border:var(--bw) solid var(--ink);padding:12px 14px;background:var(--t);color:var(--t-on)"><b style="font:700 16px var(--disp);text-transform:uppercase">Valid</b><p style="margin:4px 0 0;font:500 15px var(--disp)">Matches the schema. Whether the summary is accurate is a separate question that a schema can't answer.</p></div>`;
    }
    draw();
  }

  /* ---------- Plate 5: tool loop ---------- */
  function tools(el) {
    const STEPS = [
      ['user', 'The app sends the question and the tool definitions', [{ role: 'user', content: 'Where is my order A-10442, and when will it arrive?' }], 'tools: [get_order_status, …]'],
      ['assistant', 'The model replies with a tool call instead of text', [{ role: 'assistant', content: [{ type: 'tool_use', id: 'call_1', name: 'get_order_status', input: { order_id: 'A-10442' } }] }], 'stop reason: tool_use'],
      ['app', 'Your code validates the call, runs the function, and sends the result back', [{ role: 'user', content: [{ type: 'tool_result', tool_use_id: 'call_1', content: '{"status":"in_transit","carrier":"UPS","eta":"2026-12-16"}' }] }], 'your code ran it, not the model'],
      ['assistant', 'The model writes the answer using the result', [{ role: 'assistant', content: 'Your order A-10442 is on its way with UPS and should arrive on Wednesday, 16 December.' }], 'stop reason: end_turn']];
    let n = 0;
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="tl-n">Next step</button><button type="button" class="pbtn" id="tl-r">Restart</button></div><div id="tl-s" style="display:grid;gap:10px"></div>`;
    function draw() {
      el.querySelector('#tl-s').innerHTML = STEPS.slice(0, n + 1).map(([who, title, msg, note], i) => `<div style="border:2px solid var(--ink);background:${i === n ? (who === 'app' ? 'var(--p1)' : 'var(--t-tint)') : 'var(--paper)'};opacity:${i === n ? 1 : .7}"><div style="display:flex;justify-content:space-between;gap:10px;padding:8px 12px;border-bottom:2px solid var(--ink);font:700 12px var(--label);text-transform:uppercase"><span>Step ${i + 1} · ${who === 'app' ? 'Your application' : who === 'user' ? 'Request' : 'Model'}</span><span style="opacity:.8">${esc(note)}</span></div><div style="padding:10px 12px;font:600 15px var(--disp)">${esc(title)}</div><pre style="margin:0;padding:10px 12px;background:#111;color:#F2EFE6;font:12.5px/1.5 var(--mono);white-space:pre-wrap">${esc(JSON.stringify(msg, null, 2))}</pre></div>`).join('');
      el.querySelector('#tl-n').disabled = n >= STEPS.length - 1;
    }
    el.querySelector('#tl-n').addEventListener('click', () => { n = Math.min(STEPS.length - 1, n + 1); draw(); });
    el.querySelector('#tl-r').addEventListener('click', () => { n = 0; draw(); });
    draw();
  }

  /* ---------- Plate 6: ladder ---------- */
  function ladder(el) {
    const Q = [['The model is missing facts it needs', 'rag', 3], ['Those facts change often', 'rag', 2], ['Outputs vary in format or tone despite clear instructions', 'ft', 2], ['You have hundreds of good examples of the behaviour', 'ft', 2], ['Your prompt is very long and sent on every request', 'ft', 1], ['You want a small model to do one narrow task well', 'ft', 2], ['You haven\'t tried examples in the prompt yet', 'shot', 3], ['The task changes every few weeks', 'shot', 2]];
    const on = new Set([0, 6]);
    el.innerHTML = `<div id="ld-q" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:4px 18px"></div><div id="ld-v" style="margin-top:14px"></div>`;
    el.querySelector('#ld-q').innerHTML = Q.map(([q], i) => `<label class="check" style="font-family:var(--disp);font-size:15px"><input type="checkbox" data-i="${i}" ${on.has(i) ? 'checked' : ''}><span>${q}</span></label>`).join('');
    el.querySelectorAll('#ld-q input').forEach(c => c.addEventListener('change', () => { c.checked ? on.add(+c.dataset.i) : on.delete(+c.dataset.i); draw(); }));
    function draw() {
      const sc = { rag: 0, ft: 0, shot: 0 }; on.forEach(i => sc[Q[i][1]] += Q[i][2]);
      const recs = [];
      if (sc.shot >= 2) recs.push(['Improve the prompt and add examples', 'Cheapest and fastest to change. Do this first and measure.']);
      if (sc.rag >= 2) recs.push(['Add retrieval', 'Fetch the relevant facts at request time so the model can read and cite them (Modules 7 and 8).']);
      if (sc.ft >= 3 && sc.shot < 3) recs.push(['Fine-tune (start with LoRA)', 'Worth it for consistent behaviour or a narrow task at scale, once prompting has hit its limit. Keep an eval set to prove it helped.']);
      if (!recs.length) recs.push(['Start with the prompt', 'Nothing here calls for more. Write clear instructions and test them on real examples.']);
      el.querySelector('#ld-v').innerHTML = recs.map(([t, d], i) => `<div style="border:var(--bw) solid var(--ink);padding:12px 14px;margin-top:${i ? 8 : 0}px;background:${i === 0 ? 'var(--t)' : 'var(--paper)'};color:${i === 0 ? 'var(--t-on)' : 'var(--ink)'}"><span class="lbl">Step ${i + 1}</span><b style="display:block;font:700 19px var(--disp);text-transform:uppercase;letter-spacing:-.02em">${t}</b><p style="margin:4px 0 0;font:500 15px/1.45 var(--disp)">${d}</p></div>`).join('');
    }
    draw();
  }

  return SMK.plates({ cover, assemble, temp, trunc, schema, tools, ladder });
})();
