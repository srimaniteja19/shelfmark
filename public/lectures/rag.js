window.SM_PLATES = (() => {
  const { esc, fmt, rng, gauss, clamp, seg, bars, readout, slider, col, canvas } = SMK;
  /* Spoke & Chain corpus, queries and GloVe MaxSim scores (precomputed offline from glove-wiki-gigaword-100) */
  const DATA = {"docs":[{"id":"returns","title":"Returns and refunds","meta":{"region":"all","type":"policy","year":2026},"text":"You can return an unused bike or accessory within 30 days of delivery for a full refund. Bikes that have been ridden can be returned within 14 days, minus a 10% restocking fee. Refunds go back to the original payment method within five business days."},{"id":"warranty","title":"Frame warranty","meta":{"region":"all","type":"policy","year":2025},"text":"Every Spoke & Chain frame carries a lifetime warranty against manufacturing defects for the original owner. Paint, tyres, chains and other wear parts are covered for one year. Crash damage is not covered, but we offer a crash replacement discount of 40%."},{"id":"ebike-battery","title":"E-bike battery care","meta":{"region":"all","type":"guide","year":2026},"text":"Store your e-bike battery between 30% and 60% charge if you will not ride for a few weeks. Avoid charging below freezing. A healthy battery keeps about 80% of its capacity after 800 full cycles. Replacement batteries cost 520 dollars."},{"id":"err-4417","title":"Error ERR-4417 on the display","meta":{"region":"all","type":"support","year":2026},"text":"ERR-4417 means the motor controller lost contact with the speed sensor. Check that the magnet on the rear spoke lines up with the sensor on the frame, then restart the bike. If the code returns, book a service appointment."},{"id":"tuneup","title":"Tune-up service","meta":{"region":"all","type":"service","year":2026},"text":"A standard tune-up costs 95 dollars and takes two working days: we adjust gears and brakes, true the wheels and check every bolt. The express tune-up is done the same day if you drop the bike off before 10 in the morning and costs 130 dollars."},{"id":"shipping-us","title":"Shipping in the United States","meta":{"region":"US","type":"policy","year":2026},"text":"Orders over 150 dollars ship free within the continental United States. Bikes arrive 90% assembled and ship in three to five business days. Alaska and Hawaii take seven to ten days and pay a flat 60 dollar fee."},{"id":"shipping-eu","title":"Shipping in the European Union","meta":{"region":"EU","type":"policy","year":2026},"text":"We ship to all EU countries from our warehouse in Rotterdam. Delivery takes two to six working days, prices include VAT, and there are no customs charges. Under EU law you may cancel any order within 14 days without giving a reason."},{"id":"sizing","title":"Choosing a frame size","meta":{"region":"all","type":"guide","year":2024},"text":"Pick your frame size from your height and inseam. Riders between 165 and 175 centimetres usually fit a medium frame. If you are between sizes, choose the smaller frame for a more upright, comfortable ride."},{"id":"financing","title":"Paying in instalments","meta":{"region":"US","type":"policy","year":2026},"text":"You can spread the cost of any bike over 6, 12 or 24 monthly payments. Six months is interest free. Approval takes about two minutes and does not affect your credit score."},{"id":"loyalty","title":"Loyalty points","meta":{"region":"all","type":"policy","year":2025},"text":"Members earn one point per dollar spent. 500 points can be exchanged for a free tune-up. Points expire after two years without a purchase."},{"id":"trade-in","title":"Trading in your old bike","meta":{"region":"US","type":"policy","year":2026},"text":"Bring your old bike to any store for a trade-in quote. If you accept, the value is taken off a new bike bought the same day. We accept any brand in rideable condition."},{"id":"parts","title":"Spare parts","meta":{"region":"all","type":"support","year":2026},"text":"Common spare parts ship the next day. The QX9K derailleur hanger fits every frame made since 2024 and costs 18 dollars. Brake pads are sold in pairs for 24 dollars."},{"id":"winter","title":"Riding in winter","meta":{"region":"all","type":"guide","year":2023},"text":"In snow and ice, lower your tyre pressure slightly for grip and fit studded tyres if roads are icy. Clean salt off the chain every week, because salt rusts it quickly. Lights are essential on short winter days."}],"queries":["ERR-4417","QX9K","cold weather","rewards for loyal customers","does the guarantee cover scratches","lithium cell storage","can I send back a bike I already rode","do I pay customs if I order to Germany"],"gold":["err-4417","parts","winter","loyalty","warranty","ebike-battery","returns","shipping-eu"],"sim":[[0.182,0.118,0.153,1.0,0.218,0.182,0.149,0.346,0.142,0.07,0.103,0.142,0.158],[0,0,0,0,0,0,0,0,0,0,0,0,0],[0.549,0.5,0.548,0.445,0.571,0.549,0.549,0.471,0.482,0.438,0.526,0.526,0.669],[0.494,0.509,0.469,0.454,0.47,0.489,0.445,0.435,0.473,0.574,0.483,0.456,0.426],[0.566,0.65,0.534,0.557,0.543,0.529,0.544,0.496,0.579,0.519,0.551,0.515,0.58],[0.395,0.415,0.584,0.413,0.403,0.393,0.428,0.372,0.343,0.332,0.416,0.393,0.371],[0.792,0.575,0.726,0.711,0.731,0.71,0.545,0.684,0.726,0.533,0.762,0.561,0.711],[0.58,0.576,0.574,0.567,0.597,0.718,0.822,0.492,0.588,0.555,0.603,0.581,0.532]],"match":[[[["err","bikes",0.18]],[["err","paint",0.12]],[["err","ride",0.15]],[["err","err",1.0]],[["err","adjust",0.22]],[["err","bikes",0.18]],[["err","reason",0.15]],[["err","upright",0.35]],[["err","does",0.14]],[["err","loyalty",0.07]],[["err","taken",0.1]],[["err","brake",0.14]],[["err","rusts",0.16]]],[[],[],[],[],[],[],[],[],[],[],[],[],[]],[[["cold","days",0.58],["weather","days",0.51]],[["cold","but",0.5],["weather","damage",0.5]],[["cold","freezing",0.58],["weather","freezing",0.51]],[["cold","means",0.43],["weather","speed",0.46]],[["cold","days",0.58],["weather","morning",0.56]],[["cold","days",0.58],["weather","days",0.51]],[["cold","days",0.58],["weather","days",0.51]],[["cold","usually",0.49],["weather","usually",0.45]],[["cold","months",0.49],["weather","affect",0.48]],[["cold","years",0.48],["weather","without",0.4]],[["cold","day",0.53],["weather","day",0.52]],[["cold","day",0.53],["weather","day",0.52]],[["cold","winter",0.65],["weather","snow",0.68]]],[[["rewards","payment",0.48],["loyal","return",0.33],["customers","business",0.67]],[["rewards","offer",0.51],["loyal","but",0.35],["customers","offer",0.66]],[["rewards","cost",0.44],["loyal","few",0.34],["customers","cost",0.63]],[["rewards","means",0.43],["loyal","appointment",0.33],["customers","check",0.61]],[["rewards","costs",0.43],["loyal","true",0.35],["customers","costs",0.63]],[["rewards","pay",0.49],["loyal","assembled",0.31],["customers","business",0.67]],[["rewards","giving",0.44],["loyal","giving",0.34],["customers","prices",0.56]],[["rewards","more",0.38],["loyal","more",0.36],["customers","more",0.57]],[["rewards","paying",0.48],["loyal","paying",0.28],["customers","paying",0.66]],[["rewards","loyalty",0.53],["loyal","loyalty",0.56],["customers","purchase",0.63]],[["rewards","value",0.48],["loyal","bring",0.36],["customers","store",0.61]],[["rewards","costs",0.43],["loyal","since",0.31],["customers","costs",0.63]],[["rewards","essential",0.36],["loyal","grip",0.34],["customers","because",0.58]]],[[["does","go",0.77],["guarantee","payment",0.63],["cover","full",0.65],["scratches","back",0.21]],[["does","but",0.8],["guarantee","offer",0.61],["cover","covered",0.8],["scratches","damage",0.4]],[["does","few",0.67],["guarantee","full",0.57],["cover","full",0.65],["scratches","few",0.25]],[["does","means",0.78],["guarantee","means",0.64],["cover","check",0.59],["scratches","rear",0.21]],[["does","done",0.78],["guarantee","costs",0.51],["cover","check",0.59],["scratches","brakes",0.29]],[["does","take",0.78],["guarantee","pay",0.63],["cover","take",0.59],["scratches","flat",0.13]],[["does","reason",0.79],["guarantee","giving",0.59],["cover","include",0.62],["scratches","without",0.18]],[["does","more",0.68],["guarantee","more",0.47],["cover","more",0.56],["scratches","upright",0.27]],[["does","does",1.0],["guarantee","credit",0.61],["cover","cost",0.58],["scratches","instalments",0.13]],[["does","without",0.72],["guarantee","without",0.59],["cover","without",0.59],["scratches","without",0.18]],[["does","same",0.73],["guarantee","accept",0.63],["cover","bring",0.62],["scratches","condition",0.22]],[["does","next",0.66],["guarantee","costs",0.51],["cover","made",0.6],["scratches","pads",0.29]],[["does","because",0.83],["guarantee","essential",0.6],["cover","short",0.63],["scratches","icy",0.26]]],[[["lithium","bikes",0.22],["cell","within",0.46],["storage","unused",0.5]],[["lithium","defects",0.3],["cell","chain",0.46],["storage","manufacturing",0.49]],[["lithium","batteries",0.65],["cell","battery",0.52],["storage","store",0.59]],[["lithium","sensor",0.33],["cell","lines",0.44],["storage","sensor",0.46]],[["lithium","brakes",0.28],["cell","same",0.47],["storage","costs",0.46]],[["lithium","bikes",0.22],["cell","within",0.46],["storage","shipping",0.5]],[["lithium","vat",0.16],["cell","within",0.46],["storage","warehouse",0.66]],[["lithium","medium",0.19],["cell","usually",0.47],["storage","smaller",0.46]],[["lithium","cost",0.16],["cell","free",0.4],["storage","cost",0.47]],[["lithium","per",0.18],["cell","without",0.43],["storage","without",0.39]],[["lithium","brand",0.18],["cell","same",0.47],["storage","store",0.59]],[["lithium","brake",0.29],["cell","common",0.42],["storage","parts",0.48]],[["lithium","salt",0.22],["cell","chain",0.46],["storage","clean",0.43]]],[[["send","go",0.64],["back","back",1.0],["bike","bike",1.0],["already","days",0.68],["rode","bike",0.64]],[["send","offer",0.6],["back","but",0.77],["bike","tyres",0.42],["already","but",0.76],["rode","crash",0.32]],[["send","full",0.55],["back","weeks",0.71],["bike","bike",1.0],["already","few",0.71],["rode","ride",0.66]],[["send","check",0.6],["back","lost",0.67],["bike","bike",1.0],["already","lost",0.65],["rode","bike",0.64]],[["send","check",0.6],["back","days",0.72],["bike","bike",1.0],["already","same",0.69],["rode","bike",0.64]],[["send","take",0.7],["back","take",0.78],["bike","bikes",0.8],["already","days",0.68],["rode","bikes",0.6]],[["send","order",0.61],["back","days",0.72],["bike","takes",0.37],["already","there",0.71],["rode","days",0.31]],[["send","more",0.57],["back","more",0.68],["bike","ride",0.78],["already","more",0.73],["rode","ride",0.66]],[["send","does",0.54],["back","months",0.71],["bike","bike",1.0],["already","months",0.74],["rode","bike",0.64]],[["send","without",0.52],["back","without",0.7],["bike","500",0.37],["already","years",0.74],["rode","spent",0.33]],[["send","bring",0.69],["back","taken",0.76],["bike","bike",1.0],["already","taken",0.72],["rode","bike",0.64]],[["send","next",0.58],["back","next",0.75],["bike","brake",0.4],["already","since",0.72],["rode","day",0.36]],[["send","week",0.56],["back","because",0.73],["bike","riding",0.73],["already","because",0.78],["rode","riding",0.76]]],[[["pay","payment",0.79],["customs","business",0.38],["order","return",0.68],["germany","10",0.47]],[["pay","offer",0.72],["customs","other",0.42],["order","but",0.66],["germany","against",0.5]],[["pay","cost",0.77],["customs","charge",0.42],["order","full",0.66],["germany","weeks",0.45]],[["pay","check",0.6],["customs","code",0.51],["order","means",0.71],["germany","lost",0.44]],[["pay","costs",0.76],["customs","service",0.48],["order","same",0.67],["germany","same",0.47]],[["pay","pay",1.0],["customs","shipping",0.49],["order","take",0.73],["germany","united",0.65]],[["pay","giving",0.63],["customs","customs",1.0],["order","order",1.0],["germany","european",0.66]],[["pay","more",0.62],["customs","between",0.34],["order","usually",0.58],["germany","between",0.43]],[["pay","paying",0.88],["customs","free",0.35],["order","does",0.65],["germany","months",0.48]],[["pay","earn",0.68],["customs","members",0.38],["order","without",0.69],["germany","years",0.46]],[["pay","accept",0.65],["customs","trade",0.59],["order","bring",0.7],["germany","same",0.47]],[["pay","costs",0.76],["customs","common",0.43],["order","made",0.62],["germany","next",0.52]],[["pay","because",0.63],["customs","essential",0.36],["order","because",0.67],["germany","week",0.48]]]],"stop":["a","about","after","all","am","an","and","any","are","as","at","be","been","before","by","can","do","each","every","for","from","happens","has","have","how","i","if","in","into","is","it","its","keep","me","much","my","no","not","of","off","on","one","or","our","out","over","should","so","than","that","the","then","this","three","to","two","under","up","was","we","were","what","will","with","would","you","your"]};
  const DOCS = DATA.docs, Q = DATA.queries, N = DOCS.length;
  const STOP = new Set(DATA.stop);
  const tok = s => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => !STOP.has(w));
  const DT = DOCS.map(d => tok(d.title + ' ' + d.text));
  const AVG = DT.reduce((a, d) => a + d.length, 0) / N;
  const DF = {}; DT.forEach(d => new Set(d).forEach(w => DF[w] = (DF[w] || 0) + 1));
  function bm25(q) {
    const ws = [...new Set(tok(q))];
    return DT.map(d => ws.reduce((s, w) => { const f = d.filter(x => x === w).length; if (!f) return s; const idf = Math.log(1 + (N - DF[w] + .5) / (DF[w] + .5)); return s + idf * f * 2.2 / (f + 1.2 * (.25 + .75 * d.length / AVG)); }, 0));
  }
  const ranked = sc => sc.map((s, i) => [i, s]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);
  function rrf(...lists) { const out = new Array(N).fill(0); lists.forEach(L => L.forEach(([i], r) => out[i] += 1 / (60 + r + 1))); return out; }
  function hybrid(qi) { const kb = ranked(bm25(Q[qi])), vb = ranked(DATA.sim[qi]); return { kb, vb, fused: ranked(rrf(kb, vb)) }; }
  const gold = qi => DOCS.findIndex(d => d.id === DATA.gold[qi]);
  const qseg = (cur, on) => seg(Q, Q[cur], (_, i) => on(i));

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    el.innerHTML = `<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px"><span class="lbl">Ask</span><span id="rc-q" style="font:700 clamp(16px,2vw,22px)/1.2 var(--disp);letter-spacing:-.02em;border-bottom:3px solid var(--ink)"></span></div><div id="rc-g" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px"></div>`;
    const g = el.querySelector('#rc-g');
    g.innerHTML = DOCS.map(d => `<div style="border:2px solid var(--ink);padding:6px 7px;font:700 10.5px/1.2 var(--label);text-transform:uppercase;letter-spacing:.02em;min-height:42px;transition:background .3s,color .3s,transform .3s">${esc(d.title)}</div>`).join('');
    let k = 0;
    const draw = () => { const qi = k % Q.length, top = hybrid(qi).fused.slice(0, 3).map(([i]) => i); el.querySelector('#rc-q').textContent = '“' + Q[qi] + '”';
      [...g.children].forEach((c, i) => { const r = top.indexOf(i); c.style.background = r === 0 ? 'var(--t)' : r > 0 ? 'var(--ink)' : ''; c.style.color = r === 0 ? 'var(--t-on)' : r > 0 ? 'var(--paper)' : ''; c.style.transform = r >= 0 ? 'translate(-2px,-2px)' : ''; c.style.boxShadow = r >= 0 ? '3px 3px 0 var(--ink)' : ''; }); k++; };
    draw(); T.every(draw, 2200);
  }

  /* ---------- Plate 1: pipeline ---------- */
  function pipeline(el) {
    let qi = 6, on = true;
    el.innerHTML = `<div class="ctrls" id="pl-q"></div><div class="ctrls" id="pl-m"></div><div class="split" style="grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)"><div><div class="lbl" style="margin-bottom:8px">Retrieved, top 3</div><div id="pl-r" style="display:grid;gap:8px"></div></div><div><div class="lbl" style="margin-bottom:8px">Prompt sent to the model</div><pre id="pl-p" style="margin:0;white-space:pre-wrap;background:#111;color:#F2EFE6;padding:14px 16px;font:12.5px/1.55 var(--mono);border:2px solid var(--ink);min-height:240px;max-height:420px;overflow:auto"></pre></div></div><div id="pl-o"></div>`;
    el.querySelector('#pl-q').appendChild(qseg(qi, i => { qi = i; draw(); }));
    el.querySelector('#pl-m').appendChild(seg(['Retrieval on', 'Retrieval off'], 'Retrieval on', v => { on = v === 'Retrieval on'; draw(); }));
    function draw() {
      const top = hybrid(qi).fused.slice(0, 3).map(([i]) => i), g = gold(qi);
      el.querySelector('#pl-r').innerHTML = on ? top.map((i, r) => `<div style="border:2px solid var(--ink);padding:9px 11px;${i === g ? 'background:var(--t-tint);box-shadow:3px 3px 0 var(--ink)' : ''}"><div style="display:flex;justify-content:space-between;gap:8px;font:700 11px var(--label);text-transform:uppercase"><span>${r + 1} · ${esc(DOCS[i].title)}</span>${i === g ? '<span class="stk" style="font-size:10px">answers it</span>' : ''}</div><div style="font:400 13.5px/1.45 var(--read);margin-top:5px;color:var(--ink2)">${esc(DOCS[i].text.slice(0, 120))}…</div></div>`).join('') : `<p class="hint" style="margin:0">Nothing retrieved. The model sees only the question.</p>`;
      const sys = 'You are the support assistant for Spoke & Chain, a bike shop.\n' + (on ? 'Answer using only the documents below. Cite the document id in square brackets. If the documents do not contain the answer, say you don\'t know.\n\n<documents>\n' + top.map(i => `<document id="${DOCS[i].id}">\n${DOCS[i].text}\n</document>`).join('\n') + '\n</documents>\n\n' : '\n');
      const p = sys + 'Question: ' + Q[qi];
      el.querySelector('#pl-p').textContent = p;
      el.querySelector('#pl-o').innerHTML = readout([['Prompt size', '≈' + fmt(p.length / 4) + ' tokens'], ['Answer in context', on ? (top.includes(g) ? 'Yes' : 'No') : 'No', on && top.includes(g)], ['Model must rely on', on ? 'The documents' : 'Training data']]);
    }
    draw();
  }

  /* ---------- Plate 2: maxsim ---------- */
  function maxsim(el) {
    let qi = 2, di = null;
    el.innerHTML = `<div class="ctrls" id="ms-q"></div><div class="split"><div><div class="lbl" style="margin-bottom:8px">Documents by vector score · click one</div><div id="ms-b"></div></div><div><div class="lbl" style="margin-bottom:8px" id="ms-h"></div><div class="tw"><table><thead><tr><th>Question word</th><th>Best match in document</th><th style="text-align:right">Cosine</th></tr></thead><tbody id="ms-t"></tbody></table></div><p class="hint" id="ms-n"></p></div></div>`;
    el.querySelector('#ms-q').appendChild(qseg(qi, i => { qi = i; di = null; draw(); }));
    el.querySelector('#ms-b').addEventListener('click', e => { const r = e.target.closest('.r'); if (!r) return; di = +r.dataset.i; draw(); });
    function draw() {
      const S = DATA.sim[qi], order = S.map((s, i) => [i, s]).sort((a, b) => b[1] - a[1]).slice(0, 7), g = gold(qi);
      if (di === null) di = order[0][0];
      const b = el.querySelector('#ms-b'); b.innerHTML = bars(order.map(([i, s]) => [DOCS[i].title + (i === g ? '  ✓' : ''), s, i === di]), 1);
      [...b.querySelectorAll('.r')].forEach((r, k) => { r.dataset.i = order[k][0]; r.style.cursor = 'pointer'; r.tabIndex = 0; r.setAttribute('role', 'button'); r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); di = order[k][0]; draw(); } }; });
      const M = DATA.match[qi][di];
      el.querySelector('#ms-h').textContent = 'Inside “' + DOCS[di].title + '”';
      el.querySelector('#ms-t').innerHTML = M.length ? M.map(([a, w, s]) => `<tr><td><code>${esc(a)}</code></td><td><code>${esc(w)}</code></td><td style="text-align:right;font-family:var(--label)">${s.toFixed(2)}</td></tr>`).join('') : `<tr><td colspan="3">No question word has a vector.</td></tr>`;
      const raw = tok(Q[qi]).filter(w => !M.some(m => m[0] === w));
      el.querySelector('#ms-n').textContent = (M.length ? 'Score = average of the right column = ' + S[di].toFixed(3) + '. ' : '') + (raw.length ? 'Not in the vocabulary, so ignored: ' + raw.join(', ') + '.' : '') + ' ✓ marks the document that answers the question.';
    }
    draw();
  }

  /* ---------- Plate 3: IVF ---------- */
  function ivf(el) {
    const r = rng(11), NP = 3000, C = 40, W = 560, H = 360;
    const blobs = Array.from({ length: 9 }, () => [40 + r() * (W - 80), 40 + r() * (H - 80), 25 + r() * 55]);
    const P = Array.from({ length: NP }, () => { const b = blobs[Math.floor(r() * blobs.length)]; return [clamp(b[0] + gauss(r) * b[2], 4, W - 4), clamp(b[1] + gauss(r) * b[2] * .8, 4, H - 4)]; });
    let cen = P.slice(0, C).map(p => p.slice()); const asg = new Int16Array(NP);
    for (let it = 0; it < 12; it++) {
      P.forEach((p, i) => { let bd = 1e9, bc = 0; cen.forEach((c, j) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (d < bd) { bd = d; bc = j; } }); asg[i] = bc; });
      const s = cen.map(() => [0, 0, 0]); P.forEach((p, i) => { s[asg[i]][0] += p[0]; s[asg[i]][1] += p[1]; s[asg[i]][2]++; });
      cen = cen.map((c, j) => s[j][2] ? [s[j][0] / s[j][2], s[j][1] / s[j][2]] : c);
    }
    let q = [W * .52, H * .46], np = 3;
    el.innerHTML = `<div class="ctrls">${slider('iv-n', 'nprobe', 1, C, 1, np)}</div><div id="iv-c"></div><div id="iv-o"></div>`;
    const { c, x } = canvas(el.querySelector('#iv-c'), W, H, 'Points in an IVF index with the searched cells shaded');
    c.style.cursor = 'crosshair';
    const s = el.querySelector('#iv-n'); s.addEventListener('input', () => { np = +s.value; draw(); });
    c.addEventListener('click', e => { const b = c.getBoundingClientRect(); q = [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; draw(); });
    function draw() {
      el.querySelector('#iv-n-v').textContent = np;
      const T = col(el, '--t'), K = col(el, '--ink'), PA = col(el, '--paper'), tc = `rgb(${T})`, kc = `rgb(${K})`;
      const d2 = p => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
      const cells = cen.map((cc, j) => [j, d2(cc)]).sort((a, b) => a[1] - b[1]).slice(0, np).map(([j]) => j), cs = new Set(cells);
      const exact = P.map((p, i) => [i, d2(p)]).sort((a, b) => a[1] - b[1]).slice(0, 10).map(([i]) => i);
      const cand = P.map((p, i) => [i, d2(p)]).filter(([i]) => cs.has(asg[i])); const found = new Set(cand.sort((a, b) => a[1] - b[1]).slice(0, 10).map(([i]) => i));
      x.fillStyle = `rgb(${PA})`; x.fillRect(0, 0, W, H);
      P.forEach((p, i) => { const on = cs.has(asg[i]); x.fillStyle = on ? tc : `rgba(${K},.22)`; x.beginPath(); x.arc(p[0], p[1], on ? 2.6 : 1.8, 0, 6.283); x.fill(); });
      cen.forEach((cc, j) => { x.strokeStyle = kc; x.lineWidth = cs.has(j) ? 2.5 : 1.2; x.beginPath(); x.moveTo(cc[0] - 4, cc[1]); x.lineTo(cc[0] + 4, cc[1]); x.moveTo(cc[0], cc[1] - 4); x.lineTo(cc[0], cc[1] + 4); x.stroke(); });
      exact.forEach(i => { const p = P[i]; x.lineWidth = 2; x.strokeStyle = kc; x.fillStyle = found.has(i) ? kc : `rgb(${PA})`; x.beginPath(); x.arc(p[0], p[1], 5, 0, 6.283); x.fill(); x.stroke(); });
      x.fillStyle = kc; x.beginPath(); x.moveTo(q[0], q[1] - 10); x.lineTo(q[0] + 9, q[1] + 7); x.lineTo(q[0] - 9, q[1] + 7); x.closePath(); x.fill();
      const rec = exact.filter(i => found.has(i)).length;
      el.querySelector('#iv-o').innerHTML = readout([['Recall@10', rec * 10 + '%', rec === 10], ['Vectors compared', fmt(cand.length + C) + ' of ' + fmt(NP)], ['Work saved', (NP / (cand.length + C)).toFixed(1) + '×']]);
    }
    draw();
  }

  /* ---------- Plate 4: chunking ---------- */
  const POLICY = 'Spoke & Chain returns policy. This policy covers bikes, e-bikes, parts and clothing bought online or in any of our stores. Unused items in their original packaging can be returned within 30 days of delivery for a full refund. Refunds are paid to the original payment method within five business days of the return arriving at our warehouse. Bikes that have been ridden can be returned within 14 days of delivery. We charge a 10% restocking fee on ridden bikes to cover inspection and cleaning. Electric bikes that have been ridden can also be returned within 14 days. For e-bikes the restocking fee is 15% rather than 10%, because every returned battery has to be tested before resale. Custom builds, wheels built to order and bikes fitted with customer parts cannot be returned unless they arrive faulty. Clothing must be unworn, unwashed and still have its tags attached. Helmets cannot be returned once the packaging has been opened, for safety reasons. To start a return, sign in to your account, choose the order and select the items you want to send back. We email a prepaid label for parts and clothing. For bikes we arrange a courier collection, and the bike must be packed in its original box or a box of similar strength. Items damaged in transit because of poor packing may be refused. If an item arrives damaged or faulty, tell us within 48 hours with photos and we will replace or refund it at no cost, including shipping. Store purchases can also be returned to any store with the receipt. Gift recipients receive store credit instead of a refund.';
  const PW = POLICY.split(' ');
  const A0 = PW.indexOf('Electric'), A1 = PW.indexOf('resale.') + 1;
  function chunk(el) {
    let size = 60, ov = 0;
    el.innerHTML = `<p style="margin:0 0 12px;font:700 15px/1.4 var(--disp)">Question: “Can I return an e-bike I’ve already ridden, and what will it cost?”</p><div class="ctrls">${slider('ck-s', 'Chunk size (words)', 20, 160, 5, size)}${slider('ck-o', 'Overlap (words)', 0, 40, 5, ov)}</div><div id="ck-m"></div><div class="lbl" style="margin:14px 0 6px" id="ck-h"></div><div id="ck-t" style="border:2px solid var(--ink);padding:12px 14px;font:400 14.5px/1.6 var(--read);max-height:240px;overflow:auto"></div><div id="ck-out"></div>`;
    const ss = el.querySelector('#ck-s'), so = el.querySelector('#ck-o');
    ss.addEventListener('input', () => { size = +ss.value; draw(); }); so.addEventListener('input', () => { ov = +so.value; draw(); });
    function draw() {
      const o = Math.min(ov, size - 10); el.querySelector('#ck-s-v').textContent = size; el.querySelector('#ck-o-v').textContent = o + (o < ov ? '*' : '');
      const ch = []; for (let s = 0; ; s += size - o) { const e = Math.min(PW.length, s + size); ch.push([s, e]); if (e >= PW.length) break; }
      const n = PW.length, w = 600, rowH = 15, lanes = 2, h = 20 + lanes * (rowH + 4) + 6, X = i => 4 + i / n * (w - 8);
      let svg = `<rect x="${X(A0)}" y="2" width="${X(A1) - X(A0)}" height="${h - 4}" fill="var(--t)" stroke="var(--ink)" stroke-width="1.5"/>`;
      const best = ch.map(([s, e], k) => [k, Math.max(0, Math.min(e, A1) - Math.max(s, A0))]).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
      ch.forEach(([s, e], k) => { const y = 16 + (k % lanes) * (rowH + 4); svg += `<rect x="${X(s) + 1}" y="${y}" width="${Math.max(2, X(e) - X(s) - 2)}" height="${rowH}" fill="${k === best ? 'var(--ink)' : 'var(--paper)'}" stroke="var(--ink)" stroke-width="1.5"/>`; });
      svg += `<text x="${X(A0)}" y="12" font-size="10" font-family="var(--label)" font-weight="700" fill="var(--ink)" dx="3">ANSWER</text>`;
      el.querySelector('#ck-m').innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;display:block" role="img" aria-label="${ch.length} chunks laid along the policy, with the answer span marked">${svg}</svg><div class="hint" style="margin-top:4px">Each bar is a chunk along the ${n}-word policy (two lanes so overlaps show). The black bar is the chunk holding most of the answer.</div>`;
      const [bs, be] = ch[best], intact = bs <= A0 && be >= A1, inA = Math.min(be, A1) - Math.max(bs, A0);
      el.querySelector('#ck-h').textContent = `Best chunk, ${best + 1} of ${ch.length} (words ${bs + 1} to ${be})`;
      const ms = Math.max(bs, A0), me = Math.min(be, A1), J = (a, b) => esc(PW.slice(a, b).join(' '));
      el.querySelector('#ck-t').innerHTML = me > ms ? `${J(bs, ms)} <mark style="background:var(--t);color:var(--t-on);padding:0 2px">${J(ms, me)}</mark> ${J(me, be)}` : J(bs, be);
      const stored = ch.reduce((a, [s, e]) => a + e - s, 0);
      el.querySelector('#ck-out').innerHTML = readout([['Answer intact', intact ? 'Yes' : 'Split', intact], ['Chunk is answer', Math.round(inA / (be - bs) * 100) + '%'], ['Chunks', ch.length], ['Text stored', '+' + Math.round((stored / n - 1) * 100) + '%']]);
    }
    draw();
  }

  /* ---------- Plate 5: hybrid ---------- */
  function hyb(el) {
    let qi = 4, mode = 'RRF', a = .5;
    el.innerHTML = `<div class="ctrls" id="hy-q"></div><div class="ctrls" id="hy-m"></div><div class="ctrls" id="hy-a">${slider('hy-s', 'Vector weight α', 0, 1, .05, a)}</div><div id="hy-c" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px"></div><div id="hy-o"></div>`;
    el.querySelector('#hy-q').appendChild(qseg(qi, i => { qi = i; draw(); }));
    el.querySelector('#hy-m').appendChild(seg(['RRF', 'Weighted scores'], mode, v => { mode = v; draw(); }));
    const s = el.querySelector('#hy-s'); s.addEventListener('input', () => { a = +s.value; draw(); });
    const norm = sc => { const mx = Math.max(...sc), mn = Math.min(...sc); return sc.map(v => mx > mn ? (v - mn) / (mx - mn) : 0); };
    function list(name, L, g) {
      return `<div><div class="lbl" style="margin-bottom:6px">${name}</div><ol style="list-style:none;margin:0;padding:0;display:grid;gap:5px">${L.length ? L.slice(0, 5).map(([i, v], r) => `<li style="display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;border:2px solid var(--ink);padding:6px 8px;font:500 13.5px/1.25 var(--disp);${i === g ? 'background:var(--t);color:var(--t-on);font-weight:700' : ''}"><span style="font:700 11px var(--label)">${r + 1}</span><span>${esc(DOCS[i].title)}</span><span style="font:700 11px var(--label)">${v.toFixed(mode === 'RRF' && name === 'Fused' ? 4 : 2)}</span></li>`).join('') : `<li class="hint" style="margin:0">No document scores above zero.</li>`}</ol></div>`;
    }
    function draw() {
      el.querySelector('#hy-a').style.display = mode === 'RRF' ? 'none' : '';
      el.querySelector('#hy-s-v').textContent = a.toFixed(2);
      const kb = bm25(Q[qi]), vb = DATA.sim[qi], K = ranked(kb), V = ranked(vb), g = gold(qi);
      let F;
      if (mode === 'RRF') F = ranked(rrf(K, V));
      else { const nk = norm(kb), nv = norm(vb); F = ranked(nk.map((v, i) => (1 - a) * v + a * nv[i])); }
      el.querySelector('#hy-c').innerHTML = list('Keyword (BM25)', K, g) + list('Vector (GloVe)', V, g) + list('Fused', F, g);
      const rk = L => { const r = L.findIndex(([i]) => i === g); return r < 0 ? 'missing' : '#' + (r + 1); };
      el.querySelector('#hy-o').innerHTML = readout([['Answer in keyword list', rk(K)], ['Answer in vector list', rk(V)], ['Answer in fused list', rk(F), rk(F) === '#1']]);
    }
    draw();
  }

  /* ---------- Plate 6: metadata filtering ---------- */
  function filter(el) {
    const r = rng(5), NN = 10000, score = Float64Array.from({ length: NN }, () => r()), u = Float64Array.from({ length: NN }, () => r());
    const order = [...Array(NN).keys()].sort((a, b) => score[b] - score[a]);
    let sel = 5, kk = 10;
    el.innerHTML = `<div class="ctrls">${slider('fl-s', 'Matching filter', 1, 100, 1, sel)}${slider('fl-k', 'Post-filter fetches', 10, 200, 10, kk)}</div><div id="fl-r"></div><div id="fl-o"></div>`;
    const ss = el.querySelector('#fl-s'), sk = el.querySelector('#fl-k');
    ss.addEventListener('input', () => { sel = +ss.value; draw(); }); sk.addEventListener('input', () => { kk = +sk.value; draw(); });
    const row = (name, got, note) => `<div style="margin-bottom:14px"><div class="lbl" style="margin-bottom:6px">${name}</div><div class="cells">${Array.from({ length: 10 }, (_, i) => `<span class="${i < got ? 'cur' : ''}" style="min-width:34px">${i < got ? i + 1 : '·'}</span>`).join('')}</div><div class="hint">${note}</div></div>`;
    function draw() {
      el.querySelector('#fl-s-v').textContent = sel + '%'; el.querySelector('#fl-k-v').textContent = kk;
      const pass = i => u[i] < sel / 100;
      const pre = order.filter(pass).slice(0, 10), post = order.slice(0, kk).filter(pass).slice(0, 10);
      const ok = post.filter(i => pre.includes(i)).length, matching = Math.round(NN * sel / 100);
      el.querySelector('#fl-r').innerHTML = row('Pre-filter: search only matching chunks', pre.length, `Searched ${fmt(matching)} matching chunks and returned the best 10.`) + row(`Post-filter: top ${kk}, then filter`, post.length, `${post.length} of the ${kk} fetched passed the filter.`);
      el.querySelector('#fl-o').innerHTML = readout([['Pre-filter results', pre.length + ' of 10', pre.length === 10], ['Post-filter results', post.length + ' of 10'], ['Post-filter recall', ok * 10 + '%']]);
    }
    draw();
  }

  /* ---------- Plate 7: reranking (simulated) ---------- */
  function rerank(el) {
    let seed = 7, noise = .4, pool = 20, C;
    const NC = 20;
    function make() { const r = rng(seed); const grades = Array.from({ length: NC }, () => { const u = r(); return u < .55 ? 0 : u < .78 ? 1 : u < .93 ? 2 : 3; }); if (!grades.includes(3)) grades[Math.floor(r() * NC)] = 3;
      const first = grades.map(g => g * .45 + gauss(r) * .9); const ord = [...Array(NC).keys()].sort((a, b) => first[b] - first[a]); C = ord.map(i => ({ g: grades[i], z: gauss(r) })); }
    make();
    el.innerHTML = `<div class="ctrls">${slider('rr-n', 'Reranker noise', 0, 2, .1, noise)}<span id="rr-p"></span><button type="button" class="pbtn" id="rr-new">New query</button></div><div class="split"><div><div class="lbl" style="margin-bottom:6px">First stage, top 5</div><div id="rr-a"></div></div><div><div class="lbl" style="margin-bottom:6px">After reranking, top 5</div><div id="rr-b"></div></div></div><div class="lbl" style="margin:16px 0 6px">All 20 candidates in first-stage order (shaded = sent to the reranker)</div><div class="cells" id="rr-all"></div><div id="rr-o"></div>`;
    el.querySelector('#rr-p').appendChild(seg(['Rerank top 5', 'Top 10', 'Top 20'], 'Top 20', (_, i) => { pool = [5, 10, 20][i]; draw(); }));
    const s = el.querySelector('#rr-n'); s.addEventListener('input', () => { noise = +s.value; draw(); });
    el.querySelector('#rr-new').addEventListener('click', () => { seed = seed * 7 + 3; make(); draw(); });
    const chip = g => `<span style="display:inline-grid;place-items:center;width:30px;height:30px;border:2px solid var(--ink);font:700 13px var(--label);${g === 3 ? 'background:var(--t);color:var(--t-on)' : g === 2 ? 'background:var(--t-tint)' : g === 1 ? 'background:var(--paper)' : 'background:var(--paper);color:var(--ink2);border-style:dashed'}">${g}</span>`;
    const dcg = L => L.slice(0, 5).reduce((s, g, i) => s + (2 ** g - 1) / Math.log2(i + 2), 0);
    function draw() {
      el.querySelector('#rr-n-v').textContent = noise.toFixed(1);
      const ideal = dcg(C.map(c => c.g).sort((a, b) => b - a));
      const A = C.slice(0, 5).map(c => c.g);
      const re = C.slice(0, pool).map((c, i) => [c.g, c.g + c.z * noise, i]).sort((a, b) => b[1] - a[1]);
      const B = [...re.map(x => x[0]), ...C.slice(pool).map(c => c.g)].slice(0, 5);
      const line = L => `<div style="display:flex;gap:6px">${L.map(chip).join('')}</div>`;
      el.querySelector('#rr-a').innerHTML = line(A); el.querySelector('#rr-b').innerHTML = line(B);
      el.querySelector('#rr-all').innerHTML = C.map((c, i) => `<span style="${i < pool ? 'background:var(--t-tint)' : ''}">${c.g}</span>`).join('');
      el.querySelector('#rr-o').innerHTML = readout([['nDCG@5 before', (dcg(A) / ideal).toFixed(2)], ['nDCG@5 after', (dcg(B) / ideal).toFixed(2), dcg(B) > dcg(A) + 1e-9], ['Grade-3 answers in top 5', A.filter(g => g === 3).length + ' → ' + B.filter(g => g === 3).length]]);
    }
    draw();
  }

  return SMK.plates({ cover, pipeline, maxsim, ivf, chunk, hybrid: hyb, filter, rerank });
})();
