window.SM_PLATES = (() => {
  const { esc, fmt, rng, clamp, seg, bars, readout, slider } = SMK;
  const DATA = {"docs":[{"id":"returns","title":"Returns and refunds","text":"You can return an unused bike or accessory within 30 days of delivery for a full refund. Bikes that have been ridden can be returned within 14 days, minus a 10% restocking fee. Refunds go back to the original payment method within five business days."},{"id":"warranty","title":"Frame warranty","text":"Every Spoke & Chain frame carries a lifetime warranty against manufacturing defects for the original owner. Paint, tyres, chains and other wear parts are covered for one year. Crash damage is not covered, but we offer a crash replacement discount of 40%."},{"id":"ebike-battery","title":"E-bike battery care","text":"Store your e-bike battery between 30% and 60% charge if you will not ride for a few weeks. Avoid charging below freezing. A healthy battery keeps about 80% of its capacity after 800 full cycles. Replacement batteries cost 520 dollars."},{"id":"err-4417","title":"Error ERR-4417 on the display","text":"ERR-4417 means the motor controller lost contact with the speed sensor. Check that the magnet on the rear spoke lines up with the sensor on the frame, then restart the bike. If the code returns, book a service appointment."},{"id":"tuneup","title":"Tune-up service","text":"A standard tune-up costs 95 dollars and takes two working days: we adjust gears and brakes, true the wheels and check every bolt. The express tune-up is done the same day if you drop the bike off before 10 in the morning and costs 130 dollars."},{"id":"shipping-us","title":"Shipping in the United States","text":"Orders over 150 dollars ship free within the continental United States. Bikes arrive 90% assembled and ship in three to five business days. Alaska and Hawaii take seven to ten days and pay a flat 60 dollar fee."},{"id":"shipping-eu","title":"Shipping in the European Union","text":"We ship to all EU countries from our warehouse in Rotterdam. Delivery takes two to six working days, prices include VAT, and there are no customs charges. Under EU law you may cancel any order within 14 days without giving a reason."},{"id":"sizing","title":"Choosing a frame size","text":"Pick your frame size from your height and inseam. Riders between 165 and 175 centimetres usually fit a medium frame. If you are between sizes, choose the smaller frame for a more upright, comfortable ride."},{"id":"financing","title":"Paying in instalments","text":"You can spread the cost of any bike over 6, 12 or 24 monthly payments. Six months is interest free. Approval takes about two minutes and does not affect your credit score."},{"id":"loyalty","title":"Loyalty points","text":"Members earn one point per dollar spent. 500 points can be exchanged for a free tune-up. Points expire after two years without a purchase."},{"id":"trade-in","title":"Trading in your old bike","text":"Bring your old bike to any store for a trade-in quote. If you accept, the value is taken off a new bike bought the same day. We accept any brand in rideable condition."},{"id":"parts","title":"Spare parts","text":"Common spare parts ship the next day. The QX9K derailleur hanger fits every frame made since 2024 and costs 18 dollars. Brake pads are sold in pairs for 24 dollars."},{"id":"winter","title":"Riding in winter","text":"In snow and ice, lower your tyre pressure slightly for grip and fit studded tyres if roads are icy. Clean salt off the chain every week, because salt rusts it quickly. Lights are essential on short winter days."}],"stop":["a","about","after","all","am","an","and","any","are","as","at","be","been","before","by","can","do","each","every","for","from","happens","has","have","how","i","if","in","into","is","it","its","keep","me","much","my","no","not","of","off","on","one","or","our","out","over","should","so","than","that","the","then","this","three","to","two","under","up","was","we","were","what","will","with","would","you","your"]};
  const STOP = new Set(DATA.stop);
  const tok = s => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => !STOP.has(w));
  /* a small BM25 index over any list of {title,text} */
  function index(docs) {
    const DT = docs.map(d => tok(d.title + ' ' + d.text)), N = DT.length, AVG = DT.reduce((a, d) => a + d.length, 0) / N, DF = {};
    DT.forEach(d => new Set(d).forEach(w => DF[w] = (DF[w] || 0) + 1));
    return q => { const ws = [...new Set(tok(q))]; return DT.map(d => ws.reduce((s, w) => { const f = d.filter(x => x === w).length; if (!f) return s; return s + Math.log(1 + (N - DF[w] + .5) / (DF[w] + .5)) * f * 2.2 / (f + 1.2 * (.25 + .75 * d.length / AVG)); }, 0)); };
  }
  const DOCS = DATA.docs, bm = index(DOCS), byId = id => DOCS.findIndex(d => d.id === id);
  const ranked = sc => sc.map((s, i) => [i, s]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);
  const rrf = lists => { const o = {}; lists.forEach(L => L.forEach(([i], r) => o[i] = (o[i] || 0) + 1 / (61 + r))); return Object.entries(o).map(([i, s]) => [+i, s]).sort((a, b) => b[1] - a[1]); };
  const card = (i, hi, extra = '') => `<div style="border:2px solid var(--ink);padding:7px 10px;display:flex;justify-content:space-between;gap:8px;align-items:center;font:500 14px/1.3 var(--disp);${hi ? 'background:var(--t);color:var(--t-on);font-weight:700' : ''}"><span>${esc(DOCS[i].title)}</span>${extra}</div>`;

  /* relevance pattern for Plates 1 and cover: 1 = relevant, index = rank-1 */
  const REL = (() => { const a = new Array(40).fill(0); [0, 2, 3, 8, 21].forEach(i => a[i] = 1); return a; })(), TOTAL = 6;

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    el.innerHTML = `<div id="pc-r" style="display:grid;grid-template-columns:repeat(20,1fr);gap:4px"></div><div id="pc-o" style="margin-top:14px;display:flex;gap:18px;font:700 12px var(--label);text-transform:uppercase"></div>`;
    const ks = [3, 5, 10, 25]; let n = 0;
    const draw = () => { const k = ks[n++ % ks.length];
      el.querySelector('#pc-r').innerHTML = REL.map((r, i) => `<span style="aspect-ratio:1;border:2px solid var(--ink);background:${r ? (i < k ? 'var(--t)' : 'var(--ink)') : (i < k ? 'var(--paper)' : 'transparent')};opacity:${i < k ? 1 : .45};transition:all .35s"></span>`).join('');
      const hit = REL.slice(0, k).reduce((a, b) => a + b, 0);
      el.querySelector('#pc-o').innerHTML = `<span>k = ${k}</span><span>Recall ${Math.round(hit / TOTAL * 100)}%</span><span>Precision ${Math.round(hit / k * 100)}%</span>`; };
    draw(); T.every(draw, 1700);
  }

  /* ---------- Plate 1: recall / precision ---------- */
  function pr(el) {
    let k = 5;
    el.innerHTML = `<div class="ctrls">${slider('pr-k', 'Send top k', 1, 40, 1, k)}</div><div id="pr-l" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(26px,1fr));gap:4px"></div><div class="hint">Filled squares are relevant. A sixth relevant chunk exists but retrieval never returned it, so recall can't reach 100% here.</div><div id="pr-o"></div><div id="pr-c" style="margin-top:14px"></div>`;
    const s = el.querySelector('#pr-k'); s.addEventListener('input', () => { k = +s.value; draw(); });
    const f1 = (p, r) => p + r ? 2 * p * r / (p + r) : 0;
    function draw() {
      el.querySelector('#pr-k-v').textContent = k;
      el.querySelector('#pr-l').innerHTML = REL.map((r, i) => `<span title="Rank ${i + 1}" style="display:grid;place-items:center;aspect-ratio:1;border:2px solid var(--ink);font:700 10px var(--label);background:${r ? (i < k ? 'var(--t)' : 'var(--ink)') : (i < k ? 'var(--t-tint)' : 'var(--paper)')};color:${r ? (i < k ? 'var(--t-on)' : 'var(--paper)') : 'var(--ink2)'};${i === k - 1 ? 'box-shadow:4px 0 0 var(--ink)' : ''}">${i + 1}</span>`).join('');
      const hit = REL.slice(0, k).reduce((a, b) => a + b, 0), R = hit / TOTAL, P = hit / k;
      const dcg = REL.slice(0, k).reduce((a, r, i) => a + r / Math.log2(i + 2), 0), idcg = Array.from({ length: Math.min(k, TOTAL) }, (_, i) => 1 / Math.log2(i + 2)).reduce((a, b) => a + b, 0);
      el.querySelector('#pr-o').innerHTML = readout([['Recall@' + k, Math.round(R * 100) + '%', R >= 5 / 6], ['Precision@' + k, Math.round(P * 100) + '%'], ['F1', f1(P, R).toFixed(2)], ['nDCG@' + k, (dcg / idcg).toFixed(2)], ['MRR', '1.00']]);
      const rows = []; for (let j = 1; j <= 40; j++) { const h = REL.slice(0, j).reduce((a, b) => a + b, 0); rows.push([h / TOTAL, h / j]); }
      const W = 560, H = 150, X = j => 30 + j / 39 * (W - 40), Y = v => 10 + (1 - v) * (H - 30);
      const path = c => rows.map((r, j) => `${j ? 'L' : 'M'}${X(j).toFixed(1)} ${Y(r[c]).toFixed(1)}`).join('');
      el.querySelector('#pr-c').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Recall rises and precision falls as k grows"><path d="M30 ${Y(0)}H${W - 10}M30 ${Y(0)}V${Y(1)}" stroke="var(--ink)" stroke-width="2"/><path d="${path(0)}" fill="none" stroke="var(--ink)" stroke-width="3"/><path d="${path(1)}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="6 4"/><line x1="${X(k - 1)}" x2="${X(k - 1)}" y1="${Y(1)}" y2="${Y(0)}" stroke="var(--t)" stroke-width="5"/><text x="${W - 12}" y="${Y(rows[39][0]) - 6}" text-anchor="end" font-size="11" font-family="var(--label)" fill="var(--ink)">RECALL</text><text x="${W - 12}" y="${Y(rows[39][1]) - 6}" text-anchor="end" font-size="11" font-family="var(--label)" fill="var(--ink)">PRECISION (DASHED)</text><text x="26" y="${Y(1) + 4}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">1</text><text x="26" y="${Y(0) + 4}" text-anchor="end" font-size="10" font-family="var(--label)" fill="var(--ink)">0</text></svg>`;
    }
    draw();
  }

  /* ---------- Plate 2: query rewriting ---------- */
  const CASES = [
    { name: 'Follow-up', convo: ['User: What happens if I return a bike I have ridden?', 'Assistant: You can return it within 14 days, with a 10% restocking fee.'], raw: 'and for e-bikes?', rw: ['restocking fee for returning a ridden e-bike'], gold: ['returns'], why: 'The raw follow-up only says “e-bikes”, so it matches the battery page. The rewrite carries the topic over from the conversation.' },
    { name: 'Different words', raw: 'how many weeks do I have to change my mind about a purchase', rw: ['return refund days'], gold: ['returns'], why: 'The policy says “return”, “refund” and “days”; the user said “change my mind” and “weeks”. Keyword search found a page that happens to mention “purchase”.' },
    { name: 'Typos', raw: 'warrenty on my carbon frmae', rw: ['frame warranty'], gold: ['warranty'], why: 'Misspelled words match nothing in a keyword index. A rewrite fixes spelling (embeddings are more forgiving, but not completely).' },
    { name: 'Expansion', raw: 'my battery dies fast in the cold', rw: ['battery capacity cold freezing', 'riding in winter cold'], gold: ['ebike-battery', 'winter'], why: 'Two phrasings, fused with RRF, bring back both the battery-care page and the winter-riding page. The raw query finds only one.' }];
  function rewrite(el) {
    let ci = 0;
    el.innerHTML = `<div class="ctrls" id="rw-s"></div><div id="rw-c"></div><div class="split"><div><div class="lbl" style="margin-bottom:6px">Search with what was typed</div><div id="rw-a" style="display:grid;gap:5px"></div></div><div><div class="lbl" style="margin-bottom:6px">Search with the rewrite</div><div id="rw-b" style="display:grid;gap:5px"></div></div></div><p class="hint" id="rw-w"></p><div id="rw-o"></div>`;
    el.querySelector('#rw-s').appendChild(seg(CASES.map(c => c.name), CASES[0].name, (_, i) => { ci = i; draw(); }));
    const list = (L, gold) => L.length ? L.slice(0, 3).map(([i, s]) => card(i, gold.includes(DOCS[i].id), `<span style="font:700 11px var(--label)">${s.toFixed(s < 1 ? 3 : 2)}</span>`)).join('') : '<p class="hint" style="margin:0">No document matched any word.</p>';
    const found = (L, gold) => gold.filter(g => L.slice(0, 2).some(([i]) => DOCS[i].id === g)).length;
    function draw() {
      const c = CASES[ci], A = ranked(bm(c.raw)), B = c.rw.length > 1 ? rrf(c.rw.map(q => ranked(bm(q)))) : ranked(bm(c.rw[0]));
      el.querySelector('#rw-c').innerHTML = `<div style="border:2px solid var(--ink);padding:10px 14px;margin-bottom:14px;font:400 14px/1.5 var(--read)">${(c.convo || []).map(l => `<div style="color:var(--ink2)">${esc(l)}</div>`).join('')}<div><strong>User:</strong> ${esc(c.raw)}</div><div style="margin-top:8px;font:700 12px/1.5 var(--mono)">→ ${c.rw.map(esc).join('<br>→ ')}</div></div>`;
      el.querySelector('#rw-a').innerHTML = list(A, c.gold); el.querySelector('#rw-b').innerHTML = list(B, c.gold);
      el.querySelector('#rw-w').textContent = c.why + (c.rw.length > 1 ? ' Scores on the right are RRF scores.' : '');
      el.querySelector('#rw-o').innerHTML = readout([['Needed docs in top 2, raw', found(A, c.gold) + ' of ' + c.gold.length], ['Needed docs in top 2, rewritten', found(B, c.gold) + ' of ' + c.gold.length, found(B, c.gold) === c.gold.length], ['Extra model calls', 1]]);
    }
    draw();
  }

  /* ---------- Plate 3: permissions ---------- */
  const INTERNAL = [
    { title: 'Returns FAQ (public)', text: 'Customers can return unused bikes within 30 days for a refund. Ridden bikes have a restocking fee. Refund rules for store and online orders are the same.', acl: ['everyone'] },
    { title: 'Support macro: refund exceptions', text: 'Agents may waive the restocking fee and approve a refund exception for loyal customers or shipping damage. Log every exception.', acl: ['support', 'managers'] },
    { title: 'Salary bands 2026', text: 'Pay bands for store staff, mechanics and managers. Annual pay review and bonus percentages by level.', acl: ['hr'] },
    { title: 'Store manager bonus scheme', text: 'Managers earn a quarterly bonus based on store sales, refund rate and customer reviews.', acl: ['hr', 'managers'] },
    { title: 'Refund fraud investigation, March', text: 'Investigation into repeated refund claims by one account. Names, addresses and order numbers of the people involved.', acl: ['security'] },
    { title: 'Incident report: payment outage', text: 'Card payments failed for 40 minutes. Refunds for double charges were issued automatically.', acl: ['engineering', 'support'] }];
  const PEOPLE = [['Customer', ['everyone']], ['Support agent', ['everyone', 'support']], ['Store manager', ['everyone', 'managers']], ['HR partner', ['everyone', 'hr']]];
  function acl(el) {
    const ib = index(INTERNAL); let pi = 0, mode = 0, qi = 0;
    const QS = ['refund rules and exceptions', 'staff pay and bonus'];
    el.innerHTML = `<div class="ctrls" id="ac-p"></div><div class="ctrls" id="ac-m"></div><div class="ctrls" id="ac-q"></div><div id="ac-l" style="display:grid;gap:6px"></div><p class="hint" id="ac-n"></p><div id="ac-o"></div>`;
    el.querySelector('#ac-p').appendChild(seg(PEOPLE.map(p => p[0]), PEOPLE[0][0], (_, i) => { pi = i; draw(); }));
    el.querySelector('#ac-m').appendChild(seg(['Filter in retrieval', 'Rule in the prompt', 'No protection'], 'Filter in retrieval', (_, i) => { mode = i; draw(); }));
    el.querySelector('#ac-q').appendChild(seg(QS, QS[0], (_, i) => { qi = i; draw(); }));
    function draw() {
      const groups = PEOPLE[pi][1], may = d => d.acl.some(g => groups.includes(g));
      let L = ranked(ib(QS[qi]));
      if (mode === 0) L = L.filter(([i]) => may(INTERNAL[i]));
      L = L.slice(0, 4);
      let leaks = 0;
      el.querySelector('#ac-l').innerHTML = L.length ? L.map(([i]) => { const d = INTERNAL[i], ok = may(d); if (!ok) leaks++;
        return `<div style="border:2px solid var(--ink);padding:8px 11px;${ok ? '' : 'background:var(--ink);color:var(--paper)'}"><div style="display:flex;justify-content:space-between;gap:8px;font:700 12px var(--label);text-transform:uppercase"><span>${esc(d.title)}</span><span>${ok ? 'allowed' : mode === 1 ? 'in context · leak risk' : 'in context · will be used'}</span></div><div style="font:400 13.5px/1.45 var(--read);margin-top:4px;opacity:.85">Readable by: ${d.acl.join(', ')}</div></div>`; }).join('') : '<p class="hint">Nothing this person may read matches.</p>';
      el.querySelector('#ac-n').textContent = mode === 0 ? 'The search itself only considers documents shared with ' + groups.join(' or ') + '. Forbidden text never reaches the model.' : mode === 1 ? 'Everything matching is retrieved, and the prompt asks the model not to reveal restricted documents. The text is already in its context window.' : 'Everything matching is retrieved and the model is free to use it.';
      el.querySelector('#ac-o').innerHTML = readout([['Restricted documents in context', leaks, leaks === 0], ['Enforced by', mode === 0 ? 'The index' : mode === 1 ? 'The model’s good behaviour' : 'Nothing']]);
    }
    draw();
  }

  /* ---------- Plate 4: citations ---------- */
  const PASS = ['err-4417', 'returns', 'shipping-eu'].map(byId);
  const ANSWER = [
    ['ERR-4417 means the motor controller has lost contact with the speed sensor.', 'err-4417'],
    ['A ridden bike can be returned within 14 days, minus a 10% restocking fee.', 'returns'],
    ['Under EU law you can cancel within 14 days without giving a reason.', 'returns'],
    ['Spoke & Chain also pays the return shipping costs for EU customers.', 'shipping-eu']];
  const IGN = new Set(['spoke', 'chain', 'also', 'can', 'means', 'has', 'minus', 'giving', 'within']);
  const stem = w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w;
  const words = s => tok(s).filter(w => !IGN.has(w));
  function support(sent, di) {
    const ws = words(sent), P = new Set(tok(DOCS[di].title + ' ' + DOCS[di].text).map(stem));
    const hit = ws.filter(w => P.has(stem(w))), miss = ws.filter(w => !P.has(stem(w)));
    const numsOk = ws.filter(w => /\d/.test(w)).every(w => P.has(w));
    return { score: hit.length / ws.length, hit, miss, numsOk, ok: numsOk && hit.length / ws.length >= .6 };
  }
  function cite(el) {
    let si = 0;
    el.innerHTML = `<div class="split" style="grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr)"><div><div class="lbl" style="margin-bottom:8px">Draft answer</div><div id="ct-a" style="display:grid;gap:6px"></div></div><div><div class="lbl" style="margin-bottom:8px" id="ct-h"></div><div id="ct-p" style="border:2px solid var(--ink);padding:10px 12px;font:400 14px/1.55 var(--read)"></div><p class="hint" id="ct-n"></p></div></div><div id="ct-o"></div>`;
    el.querySelector('#ct-a').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { si = +b.dataset.i; draw(); } });
    function draw() {
      const R = ANSWER.map(([s, id]) => support(s, byId(id)));
      el.querySelector('#ct-a').innerHTML = ANSWER.map(([s, id], i) => `<button type="button" data-i="${i}" aria-pressed="${i === si}" style="text-align:left;border:2px solid var(--ink);padding:9px 11px;background:${i === si ? 'var(--t-tint)' : 'var(--paper)'};color:var(--ink);font:400 14.5px/1.45 var(--read);display:grid;grid-template-columns:1fr auto;gap:10px;align-items:start;${i === si ? 'box-shadow:3px 3px 0 var(--ink)' : ''}"><span>${esc(s)} <code>[${id}]</code></span><span style="font:700 11px var(--label);padding:3px 6px;border:2px solid var(--ink);${R[i].ok ? 'background:var(--t);color:var(--t-on)' : 'background:var(--ink);color:var(--paper)'}">${R[i].ok ? 'supported' : 'check'}</span></button>`).join('');
      const [s, id] = ANSWER[si], di = byId(id), r = R[si], hs = new Set(r.hit.map(stem));
      el.querySelector('#ct-h').textContent = 'Cited passage: ' + id;
      el.querySelector('#ct-p').innerHTML = (DOCS[di].text.match(/\S+/g) || []).map(w => { const t = (w.toLowerCase().match(/[a-z0-9]+/g) || []).map(stem); return t.some(x => hs.has(x)) ? `<mark style="background:var(--t);color:var(--t-on)">${esc(w)}</mark>` : esc(w); }).join(' ');
      const other = PASS.filter(p => p !== di).map(p => [p, support(s, p)]).sort((a, b) => b[1].score - a[1].score)[0];
      el.querySelector('#ct-n').textContent = `${Math.round(r.score * 100)}% of the sentence's content words are in the passage.` + (r.miss.length ? ' Not found: ' + r.miss.join(', ') + '.' : '') + (r.numsOk ? '' : ' A number in the sentence is missing from the passage.') + (!r.ok && other[1].ok ? ` The passage “${DOCS[other[0]].id}” does support it: right fact, wrong citation.` : !r.ok ? ' No retrieved passage supports it.' : '');
      const bad = R.filter(x => !x.ok).length;
      el.querySelector('#ct-o').innerHTML = readout([['Sentences checked', ANSWER.length], ['Supported', ANSWER.length - bad, bad === 0], ['Need attention', bad]]);
    }
    draw();
  }

  /* ---------- Plate 5: freshness ---------- */
  function fresh(el) {
    const NN = 50000; let st = 2, rate = 2;
    const S = ['Nightly rebuild', 'Hourly rebuild', 'Events only', 'Events + weekly check'];
    el.innerHTML = `<div class="ctrls" id="fr-s"></div><div class="ctrls">${slider('fr-r', 'Documents changing per day (%)', .5, 10, .5, rate)}</div><div id="fr-t"></div><div id="fr-o"></div>`;
    el.querySelector('#fr-s').appendChild(seg(S, S[st], (_, i) => { st = i; draw(); }));
    const sr = el.querySelector('#fr-r'); sr.addEventListener('input', () => { rate = +sr.value; draw(); });
    const human = h => h < 1 ? Math.round(h * 60) + ' min' : h < 48 ? (h < 10 ? h.toFixed(1) : Math.round(h)) + ' h' : (h / 24).toFixed(1) + ' days';
    function draw() {
      el.querySelector('#fr-r-v').textContent = rate + '%';
      const ch = NN * rate / 100, lag = 5 / 60, miss = .01, reDays = 100 / rate;
      let avg, worst, cost, late;
      if (st === 0) { avg = 12; worst = 24; cost = NN; late = 1 - 1 / 24; }
      else if (st === 1) { avg = .5; worst = 1; cost = NN * 24; late = 0; }
      else if (st === 2) { avg = (1 - miss) * lag + miss * reDays * 24; worst = Infinity; cost = ch; late = miss; }
      else { avg = (1 - miss) * lag + miss * 3.5 * 24; worst = 7 * 24; cost = ch + NN / 7; late = miss; }
      /* timeline: 30 changes over 48 hours */
      const r = rng(4), W = 600, H = 120, X = h => 10 + h / 48 * (W - 20); let svg = `<path d="M10 100H${W - 10}" stroke="var(--ink)" stroke-width="2"/>`;
      for (let h = 0; h <= 48; h += 6) svg += `<path d="M${X(h)} 96v8" stroke="var(--ink)" stroke-width="2"/><text x="${X(h)}" y="117" text-anchor="middle" font-size="10" font-family="var(--label)" fill="var(--ink)">${h}h</text>`;
      for (let k = 0; k < 30; k++) { const t = r() * 46, y = 12 + (k % 8) * 10, missed = r() < .07;
        let v; if (st === 0) v = Math.ceil(t / 24) * 24 + .01; else if (st === 1) v = Math.ceil(t) + .01; else v = missed ? (st === 3 ? 48 : 60) : t + lag;
        svg += `<path d="M${X(t)} ${y}H${X(Math.min(v, 48))}" stroke="${missed && st >= 2 ? 'var(--ink)' : 'var(--t)'}" stroke-width="6"${missed && st >= 2 ? ' stroke-dasharray="3 3"' : ''}/><circle cx="${X(t)}" cy="${y}" r="3.5" fill="var(--ink)"/>`; }
      el.querySelector('#fr-t').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;display:block;border:2px solid var(--ink);background:var(--paper)" role="img" aria-label="Changes over 48 hours and how long each stays stale">${svg}</svg><div class="hint">Each dot is a document changing; the bar is how long search still serves the old version. Dashed bars are changes whose event was lost (exaggerated so you can see them).</div>`;
      el.querySelector('#fr-o').innerHTML = readout([['Average staleness', human(avg), avg < 1], ['Worst case', worst === Infinity ? 'until next edit' : human(worst)], ['Changed docs stale after 1 h', Math.round(late * 100) + '%'], ['Re-embedded per day', fmt(cost)]]);
    }
    draw();
  }

  /* ---------- Plate 6: agentic RAG ---------- */
  const QUESTION = 'My e-bike shows ERR-4417 and I bought it ten days ago in Germany; can I return it, and what will it cost?';
  const NEED = ['err-4417', 'returns', 'shipping-eu'];
  const STEPS = [
    ['The question has three parts: an error code, a return, and a country. Start with the code.', 'ERR-4417'],
    ['The error is a sensor fault, so it may be fixable. Now the return rules for a ridden bike.', 'return ridden bike days restocking fee'],
    ['Germany is in the EU. Check whether EU rules change the return window.', 'cancel order EU 14 days'],
    ['All three parts are covered. Answer, citing all three documents.', null]];
  function agent(el) {
    let mode = 0, step = 0;
    el.innerHTML = `<p style="margin:0 0 12px;font:700 15px/1.4 var(--disp)">“${esc(QUESTION)}”</p><div class="ctrls" id="ag-m"></div><div class="split" style="grid-template-columns:minmax(0,1.3fr) minmax(0,.7fr)"><div id="ag-l" style="display:grid;gap:8px"></div><div><div class="lbl" style="margin-bottom:6px">The answer needs</div><div id="ag-n" style="display:grid;gap:5px"></div></div></div><div id="ag-o"></div>`;
    el.querySelector('#ag-m').appendChild(seg(['One search', 'Agent loop'], 'One search', (_, i) => { mode = i; step = 0; draw(); }));
    el.querySelector('#ag-l').addEventListener('click', e => { if (e.target.closest('[data-next]')) { step++; draw(); } else if (e.target.closest('[data-reset]')) { step = 0; draw(); } });
    function draw() {
      const got = new Set(); let html = '', searches = 0, calls = 0;
      if (mode === 0) {
        const L = ranked(bm(QUESTION)).slice(0, 3); L.forEach(([i]) => got.add(DOCS[i].id)); searches = 1; calls = 1;
        html = `<div style="border:2px solid var(--ink);padding:10px 12px"><div class="lbl" style="margin-bottom:6px">Search: the whole question, top 3</div><div style="display:grid;gap:5px">${L.map(([i]) => card(i, NEED.includes(DOCS[i].id))).join('')}</div></div>`;
      } else {
        for (let s = 0; s <= Math.min(step, STEPS.length - 1); s++) {
          const [th, q] = STEPS[s]; calls++;
          let res = '';
          if (q) { searches++; const L = ranked(bm(q)).slice(0, 2); L.forEach(([i]) => got.add(DOCS[i].id)); res = `<div style="font:700 12px/1.4 var(--mono);margin:6px 0">search("${esc(q)}")</div><div style="display:grid;gap:5px">${L.map(([i]) => card(i, NEED.includes(DOCS[i].id))).join('')}</div>`; }
          html += `<div style="border:2px solid var(--ink);padding:10px 12px"><div class="lbl">Step ${s + 1}</div><div style="font:400 14px/1.5 var(--read);margin-top:4px">${esc(th)}</div>${res}</div>`;
        }
        html += step < STEPS.length - 1 ? `<button type="button" class="pbtn go" data-next style="justify-self:start">Next step</button>` : `<button type="button" class="pbtn" data-reset style="justify-self:start">Start again</button>`;
      }
      el.querySelector('#ag-l').innerHTML = html;
      el.querySelector('#ag-n').innerHTML = NEED.map(id => `<div style="display:flex;gap:8px;align-items:center;border:2px solid var(--ink);padding:6px 9px;font:500 13.5px/1.3 var(--disp);${got.has(id) ? 'background:var(--t);color:var(--t-on);font-weight:700' : ''}"><span style="font:700 13px var(--label)">${got.has(id) ? '✓' : '·'}</span>${esc(DOCS[byId(id)].title)}</div>`).join('');
      const n = NEED.filter(id => got.has(id)).length;
      el.querySelector('#ag-o').innerHTML = readout([['Covered', n + ' of 3', n === 3], ['Searches', searches], ['Model calls', calls]]);
    }
    draw();
  }

  return SMK.plates({ cover, pr, rewrite, acl, cite, fresh, agent });
})();
