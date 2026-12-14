window.SM_PLATES = (() => {
  let stops = [];
  const PAGES = [["fever", "Fever at home: what actually helps", "A fever is the body raising its temperature to fight an infection. For most adults a fever below 39 C can be managed at home. Rest, drink plenty of water and broth, and dress in light clothing. Paracetamol or ibuprofen can bring the temperature down and ease aches. A lukewarm sponge bath helps more than an ice bath, which can cause shivering. See a doctor if the fever lasts more than three days, goes above 40 C, or comes with a stiff neck, confusion, a rash or trouble breathing."], ["flu", "Flu season survival guide", "Influenza spreads fastest in winter. Typical symptoms are a sudden fever, a dry cough, a sore throat, muscle aches and tiredness. The yearly vaccine is the best protection. If you catch the flu, stay home, rest and keep drinking fluids. Antiviral medicine works best when started within two days of the first symptoms."], ["pizza", "Classic margherita pizza", "Make the dough the day before with flour, water, salt and a little yeast so it can rise slowly. Stretch it thin by hand. Spread crushed San Marzano tomatoes, tear fresh mozzarella over the top and bake in the hottest oven you have. Finish with basil leaves and a drizzle of olive oil. One ball of dough makes one pizza for one hungry person."], ["pasta", "Fresh pasta and a simple carbonara", "Fresh pasta needs only flour and eggs. Knead, rest and roll it into ribbons of tagliatelle or use dried spaghetti. For carbonara, crisp guanciale in a pan, whisk eggs with grated pecorino and black pepper, then toss the hot pasta through the sauce off the heat so the eggs turn creamy instead of scrambling. No cream belongs in a real carbonara."], ["lasagna", "Lasagna for a dinner party", "Lasagna is the ideal dish when you are feeding a crowd because you can build it in the morning and bake it when guests arrive. Layer sheets of pasta with a slow-cooked beef ragu, a smooth bechamel and plenty of parmesan. Bake until bubbling and let it rest for twenty minutes before cutting. A large tray serves twelve, and tiramisu makes an easy dessert to follow."], ["biryani", "Hyderabadi chicken biryani", "Marinate chicken in yogurt, ginger, garlic, chilli and garam masala. Par-cook long grain basmati rice with whole spices. Layer the rice over the chicken, add fried onions, mint and saffron milk, seal the pot and cook it slowly on dum. Serve with raita and a wedge of lemon."], ["travel", "Two weeks travelling in Italy", "Start in Rome with the Colosseum and the Vatican, take the fast train to Florence for the Uffizi, then continue to Venice. Book museum tickets early in summer. Regional trains in Italy are cheap and frequent. Eat where locals eat and you will find that meals in Italy are long and relaxed, and that every region is proud of its own food."], ["football", "Italy's road to the World Cup", "Italy have won the World Cup four times, but the national team missed two tournaments in a row before rebuilding. The new coach trusts young players and a pressing style. Italy play their next qualifier in Milan, and the team needs a win to top the group."], ["mealprep", "Weekly meal prep for busy people", "Cooking once on Sunday saves time every evening. Pick three simple meals, cook big batches and portion them into containers. Grains, roasted vegetables and a protein keep for four days in the fridge. Freeze the rest. Label every container with the date so nothing is forgotten at the back of the fridge."], ["italian", "Learning Italian: your first phrases", "Italian is easier to start than most people expect because it is spelled the way it is spoken. Learn greetings first: buongiorno, buonasera, grazie and per favore. Then practise ordering in a cafe. Ten minutes a day of listening and speaking beats an hour of grammar once a week."]];
  const MAP = {"groups":["Italian food","Indian food","Illness","Places","Football","Computing"],"pts":[{"w":"pizza","g":"Italian food","p":[-0.479,0.3,0.118]},{"w":"pasta","g":"Italian food","p":[-0.785,0.275,-0.041]},{"w":"spaghetti","g":"Italian food","p":[-0.711,0.308,-0.082]},{"w":"lasagna","g":"Italian food","p":[-0.967,0.279,-0.033]},{"w":"risotto","g":"Italian food","p":[-0.901,0.233,0.077]},{"w":"mozzarella","g":"Italian food","p":[-0.611,0.399,-0.433]},{"w":"parmesan","g":"Italian food","p":[-0.711,0.514,-0.165]},{"w":"tiramisu","g":"Italian food","p":[-0.73,0.265,0.026]},{"w":"biryani","g":"Indian food","p":[-0.79,-0.038,0.113]},{"w":"curry","g":"Indian food","p":[-0.409,0.258,-0.036]},{"w":"naan","g":"Indian food","p":[-0.876,0.068,0.154]},{"w":"masala","g":"Indian food","p":[-0.753,0.018,0.253]},{"w":"tandoori","g":"Indian food","p":[-0.898,-0.18,0.054]},{"w":"chutney","g":"Indian food","p":[-0.77,0.012,0.032]},{"w":"samosa","g":"Indian food","p":[-1.0,-0.221,0.379]},{"w":"fever","g":"Illness","p":[0.194,-0.821,-0.643]},{"w":"flu","g":"Illness","p":[0.351,-0.688,-0.463]},{"w":"cough","g":"Illness","p":[-0.254,-0.814,-0.527]},{"w":"headache","g":"Illness","p":[-0.006,-0.676,-0.513]},{"w":"infection","g":"Illness","p":[0.332,-0.916,-0.373]},{"w":"symptoms","g":"Illness","p":[0.257,-0.924,-0.613]},{"w":"vaccine","g":"Illness","p":[0.184,-0.64,-0.231]},{"w":"nausea","g":"Illness","p":[-0.094,-0.8,-0.639]},{"w":"italy","g":"Places","p":[0.592,0.482,-0.25]},{"w":"rome","g":"Places","p":[0.654,0.368,-0.242]},{"w":"florence","g":"Places","p":[0.408,0.465,-0.249]},{"w":"venice","g":"Places","p":[0.401,0.424,-0.201]},{"w":"india","g":"Places","p":[0.567,-0.11,0.174]},{"w":"delhi","g":"Places","p":[0.539,-0.253,0.102]},{"w":"mumbai","g":"Places","p":[0.447,-0.151,0.256]},{"w":"paris","g":"Places","p":[0.699,0.228,-0.23]},{"w":"football","g":"Football","p":[0.625,0.645,-0.185]},{"w":"soccer","g":"Football","p":[0.653,0.621,-0.23]},{"w":"striker","g":"Football","p":[0.514,0.674,-0.455]},{"w":"goalkeeper","g":"Football","p":[0.474,0.668,-0.279]},{"w":"league","g":"Football","p":[0.695,0.519,-0.213]},{"w":"midfielder","g":"Football","p":[0.482,0.609,-0.378]},{"w":"search","g":"Computing","p":[0.639,-0.104,0.641]},{"w":"google","g":"Computing","p":[0.466,-0.172,0.912]},{"w":"internet","g":"Computing","p":[0.594,-0.185,0.816]},{"w":"database","g":"Computing","p":[0.457,-0.261,0.949]},{"w":"algorithm","g":"Computing","p":[-0.035,-0.262,0.756]},{"w":"software","g":"Computing","p":[0.375,-0.279,0.95]},{"w":"server","g":"Computing","p":[0.177,-0.135,0.942]}]};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const tok = s => (s.toLowerCase().match(/[a-z]+/g) || []);
  const STOP = new Set('a an the of for to and in on at is are be with by it its as or from that this you your what how do i my me can should'.split(' '));
  const resolve = (el, v) => { const p = document.createElement('i'); p.style.color = `var(${v})`; el.appendChild(p); const c = getComputedStyle(p).color; p.remove(); return c; };
  const PAL = ['#00A95C', '#7650E0', '#E5245C', '#00A0A0', '#C99700', '#7A9A00'];

  function seg(items, cur, on) {
    const w = document.createElement('div'); w.className = 'seg';
    w.innerHTML = items.map((it, i) => `<button type="button" data-i="${i}" aria-pressed="${it === cur}">${esc(it)}</button>`).join('');
    w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; w.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); on(items[+b.dataset.i]); });
    w.clear = () => w.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false'));
    return w;
  }

  /* ---------- keyword scoring over the ten pages ---------- */
  const DOCS = PAGES.map(([id, t, b]) => tok(t + ' ' + b));
  const N = DOCS.length, DF = {};
  DOCS.forEach(d => new Set(d).forEach(w => DF[w] = (DF[w] || 0) + 1));
  const AVG = DOCS.reduce((a, d) => a + d.length, 0) / N;
  const cnt = (d, w) => d.reduce((a, x) => a + (x === w), 0);
  function keyword(q, mode) {
    const ws = tok(q);
    return DOCS.map((d, i) => {
      const parts = ws.map(w => {
        const n = DF[w] || 0, f = cnt(d, w);
        if (!n || !f) return { w, f, n, idf: n ? (mode === 'bm25' ? Math.log(1 + (N - n + .5) / (n + .5)) : Math.log10(N / n)) : 0, s: 0 };
        if (mode === 'bm25') { const idf = Math.log(1 + (N - n + .5) / (n + .5)); return { w, f, n, idf, s: idf * f * 2.2 / (f + 1.2 * (1 - .75 + .75 * d.length / AVG)) }; }
        const idf = Math.log10(N / n); return { w, f, n, idf, s: f * idf };
      });
      return { i, s: parts.reduce((a, p) => a + p.s, 0), parts };
    }).sort((a, b) => b.s - a.s || a.i - b.i);
  }

  /* ---------- vectors (loaded once, near first use) ---------- */
  let vecP = null;
  function vectors(onProgress) {
    return vecP || (vecP = (async () => {
      const r = await fetch('/lectures/search-vectors.json');
      if (!r.ok) throw new Error('vectors');
      let txt;
      if (r.body && onProgress) {
        const rd = r.body.getReader(); const parts = []; let got = 0;
        for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onProgress(got); }
        txt = new TextDecoder().decode(await new Blob(parts).arrayBuffer());
      } else txt = await r.text();
      const j = JSON.parse(txt), raw = atob(j.b64), D = j.dim, n = j.words.length;
      const V = new Float32Array(n * D);
      for (let k = 0; k < n * D; k++) { let b = raw.charCodeAt(k); if (b > 127) b -= 256; V[k] = b * j.scale[(k / D) | 0]; }
      const idx = new Map(j.words.map((w, k) => [w, k]));
      const vec = w => { const k = idx.get(w); return k === undefined ? null : V.subarray(k * D, k * D + D); };
      const embed = text => {
        const v = new Float32Array(D); let m = 0;
        for (const w of tok(text)) { if (STOP.has(w)) continue; const k = idx.get(w); if (k === undefined) continue; const wt = j.w[k]; for (let d = 0; d < D; d++) v[d] += wt * V[k * D + d]; m++; }
        let nn = 0; for (let d = 0; d < D; d++) { v[d] /= m || 1; nn += v[d] * v[d]; } nn = Math.sqrt(nn) || 1; for (let d = 0; d < D; d++) v[d] /= nn;
        return { v, known: m };
      };
      const cos = (a, b) => { let s = 0, x = 0, y = 0; for (let d = 0; d < D; d++) { s += a[d] * b[d]; x += a[d] * a[d]; y += b[d] * b[d]; } return s / Math.sqrt(x * y || 1); };
      const near = (w, k = 8) => { const a = vec(w); if (!a) return null; const out = []; for (let i = 0; i < n; i++) { if (j.words[i] === w) continue; out.push([cos(a, V.subarray(i * D, i * D + D)), j.words[i]]); } return out.sort((p, q) => q[0] - p[0]).slice(0, k); };
      const docV = PAGES.map(([id, t, b]) => embed(t + ' ' + b).v);
      return { embed, cos, vec, near, docV, words: j.words };
    })());
  }
  function whenNear(el, f) { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); f(); } }, { rootMargin: '600px' }); io.observe(el); stops.push(() => io.disconnect()); }
  function loading(el, label) {
    el.innerHTML = `<p class="hint" style="margin:0">${label}</p>`;
    return got => { el.innerHTML = `<p class="hint" style="margin:0">${label} ${(got / 1048576).toFixed(2)} of 1.04 MB</p>`; };
  }

  /* ---------- cover: ten links fold into one answer ---------- */
  function cover(el) {
    const ans = 'A fever is the body raising its temperature to fight an infection. Most adult fevers below 39 °C can be managed at home: rest, drink plenty of fluids, and paracetamol or ibuprofen can bring the temperature down. See a doctor if it lasts more than three days or goes above 40 °C.';
    el.innerHTML = `<div style="font-family:var(--disp);display:grid;gap:12px">
      <div style="display:flex;align-items:center;gap:10px;border:1.5px solid var(--ink);border-radius:999px;padding:10px 18px;font-size:18px"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span id="cv-q"></span><span style="width:2px;height:22px;background:var(--t);animation:blink 1s steps(2) infinite"></span></div>
      <div id="cv-links" style="display:grid;gap:9px;transition:opacity .5s var(--ease)"></div>
      <div id="cv-ans" style="display:none;border-radius:14px;background:var(--t-tint);padding:18px 20px"><div style="font-size:13px;color:var(--t-ink);font-weight:600;margin-bottom:6px">Answer</div><p id="cv-txt" style="margin:0;font-family:var(--read);font-size:17px;line-height:1.55;min-height:6em"></p>
        <div id="cv-fu" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;opacity:0;transition:opacity .4s"><span class="chip">Source: Fever at home</span><span class="chip">When is a fever dangerous?</span><span class="chip">Fever in children</span></div></div>
      <button type="button" class="pbtn" style="justify-self:start" id="cv-re">Search again</button>
      <style>@keyframes blink{50%{opacity:0}}</style></div>`;
    const links = el.querySelector('#cv-links'), q = el.querySelector('#cv-q'), box = el.querySelector('#cv-ans'), txt = el.querySelector('#cv-txt'), fu = el.querySelector('#cv-fu');
    let timers = [];
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const run = () => {
      timers.forEach(clearTimeout); timers = [];
      q.textContent = ''; box.style.display = 'none'; fu.style.opacity = 0; txt.textContent = '';
      links.style.display = 'grid'; links.style.opacity = 1;
      links.innerHTML = Array.from({ length: 10 }, (_, i) => `<div style="display:grid;gap:4px;opacity:0;transform:translateY(6px);transition:opacity .3s ${i * 50}ms,transform .3s ${i * 50}ms"><span style="height:9px;width:${42 + (i * 37) % 45}%;border-radius:3px;background:var(--ai)"></span><span style="height:6px;width:${70 + (i * 23) % 28}%;border-radius:3px;background:var(--rule)"></span></div>`).join('');
      const qs = 'fever home remedy';
      if (reduce.matches) { q.textContent = qs; links.style.display = 'none'; box.style.display = 'block'; txt.textContent = ans; fu.style.opacity = 1; return; }
      [...qs].forEach((c, i) => later(() => q.textContent += c, 60 * i));
      later(() => links.querySelectorAll(':scope>div').forEach(d => { d.style.opacity = 1; d.style.transform = 'none'; }), 1200);
      later(() => links.style.opacity = 0, 2900);
      later(() => { links.style.display = 'none'; box.style.display = 'block'; const ws = ans.split(' '); ws.forEach((w, i) => later(() => txt.textContent += (i ? ' ' : '') + w, 45 * i)); later(() => fu.style.opacity = 1, 45 * ws.length + 200); }, 3400);
    };
    el.querySelector('#cv-re').addEventListener('click', run);
    run(); stops.push(() => timers.forEach(clearTimeout));
  }

  /* ---------- Plate 1: TF-IDF / BM25 ---------- */
  function tfidf(el) {
    const P = ['fever', 'the', 'fever home remedy', 'meals for italy', 'feeling hot and shivery'];
    el.innerHTML = `<div class="ctrls"><span id="tf-p"></span></div>
      <div class="ctrls"><input class="inp" id="tf-q" style="max-width:420px" aria-label="Search query" autocomplete="off" spellcheck="false"><span id="tf-m"></span></div>
      <div class="split" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)"><div id="tf-r" style="display:grid;gap:6px"></div><div id="tf-x" style="font-family:var(--disp);font-size:15px"></div></div>`;
    let mode = 'tfidf', sel = 0;
    const qi = el.querySelector('#tf-q'); qi.value = 'fever';
    const sp = seg(P, 'fever', v => { qi.value = v; sel = 0; draw(); }); el.querySelector('#tf-p').appendChild(sp);
    el.querySelector('#tf-m').appendChild(seg(['TF-IDF', 'BM25'], 'TF-IDF', v => { mode = v === 'BM25' ? 'bm25' : 'tfidf'; draw(); }));
    qi.addEventListener('input', () => { sp.clear(); sel = 0; draw(); });
    function draw() {
      const res = keyword(qi.value, mode), mx = Math.max(res[0].s, 1e-9);
      el.querySelector('#tf-r').innerHTML = res.map((r, k) => `<button type="button" data-k="${k}" style="all:unset;cursor:pointer;display:grid;grid-template-columns:minmax(0,1fr) 54px;gap:4px 10px;align-items:center;padding:6px 8px;border-radius:8px;font-family:var(--disp);font-size:14px;${k === sel ? 'background:var(--t-tint)' : ''}">
        <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${r.s ? '' : 'color:var(--ink2)'}">${esc(PAGES[r.i][1])}</span><b style="text-align:right;font-variant-numeric:tabular-nums">${r.s.toFixed(2)}</b>
        <span style="grid-column:1/-1;height:8px;border-radius:4px;background:var(--wash);overflow:hidden"><i style="display:block;height:100%;width:${100 * r.s / mx}%;background:${k === 0 && r.s ? 'var(--t)' : 'var(--ink)'};transition:width .4s var(--ease)"></i></span></button>`).join('');
      el.querySelectorAll('#tf-r button').forEach(b => b.addEventListener('click', () => { sel = +b.dataset.k; draw(); }));
      const r = res[sel] || res[0];
      el.querySelector('#tf-x').innerHTML = `<b style="font-size:17px">${esc(PAGES[r.i][1])}</b><div class="tw" style="margin:10px 0"><table><thead><tr><th>Word</th><th class="num">TF</th><th class="num">df</th><th class="num">IDF</th><th class="num">Score</th></tr></thead><tbody>
        ${r.parts.map(p => `<tr><td><code>${esc(p.w)}</code></td><td class="num">${p.f}</td><td class="num">${p.n}</td><td class="num">${p.idf.toFixed(2)}</td><td class="num">${p.s.toFixed(2)}</td></tr>`).join('') || '<tr><td colspan="5">Type a query</td></tr>'}
        <tr><td><b>Total</b></td><td></td><td></td><td></td><td class="num"><b>${r.s.toFixed(2)}</b></td></tr></tbody></table></div>
        <p class="hint" style="margin:0">${mode === 'bm25' ? 'BM25 uses the natural-log IDF ln(1 + (N − df + 0.5)/(df + 0.5)), saturates repeated words (k1 = 1.2) and adjusts for page length (b = 0.75).' : 'IDF = log10(10 / df). A word on all ten pages, like “the”, gets 0.'}</p>`;
    }
    draw();
  }

  /* ---------- Plate 2: 3D map ---------- */
  function mapPlate(el) {
    el.innerHTML = `<div class="split" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)">
      <div id="mp-3d" style="position:relative;aspect-ratio:4/3;border-radius:12px;background:var(--wash);overflow:hidden;touch-action:pan-y;cursor:grab"><span class="hint" style="position:absolute;left:14px;top:10px;margin:0">Loading the 3D map…</span></div>
      <div style="font-family:var(--disp)"><div id="mp-key" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px"></div>
        <label class="hint" for="mp-w" style="display:block;margin:0 0 6px">Find the nearest words to</label><input class="inp" id="mp-w" value="pizza" autocomplete="off" spellcheck="false">
        <div id="mp-n" class="bars" style="margin-top:12px"><p class="hint" style="margin:0">Neighbours appear when the vectors load.</p></div></div></div>`;
    el.querySelector('#mp-key').innerHTML = MAP.groups.map((g, i) => `<span class="chip"><i style="width:10px;height:10px;border-radius:50%;background:${PAL[i]}"></i>${g}</span>`).join('');
    const wi = el.querySelector('#mp-w'), nb = el.querySelector('#mp-n'); let api = null, V = null;
    const show = () => {
      const w = wi.value.trim().toLowerCase(); api?.focus(w);
      if (!V) return;
      const r = V.near(w, 8);
      nb.innerHTML = r ? r.map(([c, x]) => `<div class="r"><span style="font-family:var(--mono)">${esc(x)}</span><span class="tr"><i style="width:${Math.max(0, c) * 100}%"></i></span><span class="v">${c.toFixed(2)}</span></div>`).join('') : `<p class="hint" style="margin:0">“${esc(w)}” isn't among the 6,721 words loaded here. Try another.</p>`;
    };
    wi.addEventListener('input', show);
    whenNear(el, () => {
      vectors().then(v => { V = v; show(); }).catch(() => nb.innerHTML = '<p class="hint">The vectors could not load.</p>');
      const go = () => { try { api = build(); show(); } catch (e) { console.error(e); flat(); } };
      if (window.THREE) go(); else { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; s.onload = go; s.onerror = flat; document.head.appendChild(s); }
    });
    const box = el.querySelector('#mp-3d');
    function flat() {
      box.style.cursor = 'default';
      box.innerHTML = `<svg viewBox="-1.15 -1.15 2.3 2.3" style="width:100%;height:100%">${MAP.pts.map(p => `<g><circle cx="${p.p[0]}" cy="${-p.p[1]}" r=".025" fill="${PAL[MAP.groups.indexOf(p.g)]}"/><text x="${p.p[0] + .035}" y="${-p.p[1] + .015}" font-size=".055" font-family="Jost" fill="currentColor">${p.w}</text></g>`).join('')}</svg>`;
      api = { focus() {} };
    }
    function build() {
      const T = window.THREE, W = () => box.clientWidth, H = () => box.clientHeight;
      const r = new T.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H());
      box.innerHTML = ''; box.appendChild(r.domElement);
      const lab = document.createElement('div'); lab.style.cssText = 'position:absolute;inset:0;pointer-events:none;font-family:var(--disp);font-size:12px'; box.appendChild(lab);
      const sc = new T.Scene(), cam = new T.PerspectiveCamera(40, W() / H(), .1, 50); cam.position.set(0, .5, 5.6); cam.lookAt(0, 0, 0);
      sc.add(new T.AmbientLight(0xffffff, .7)); const dl = new T.DirectionalLight(0xffffff, .6); dl.position.set(2, 3, 4); sc.add(dl);
      const g = new T.Group(); sc.add(g);
      const axisC = new T.Color(resolve(box, '--rule'));
      const axes = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(3.3, 3.3, 3.3)), new T.LineBasicMaterial({ color: axisC })); g.add(axes);
      const balls = MAP.pts.map(p => { const m = new T.Mesh(new T.SphereGeometry(.045, 18, 14), new T.MeshLambertMaterial({ color: new T.Color(PAL[MAP.groups.indexOf(p.g)]) })); m.position.set(p.p[0] * 1.5, p.p[1] * 1.5, p.p[2] * 1.5); g.add(m); return m; });
      const tags = MAP.pts.map(p => { const s = document.createElement('span'); s.textContent = p.w; s.style.cssText = 'position:absolute;left:0;top:0;white-space:nowrap;color:var(--ink);transition:opacity .2s'; lab.appendChild(s); return s; });
      let ry = .6, rx = .25, drag = null, auto = !reduce.matches, vis = true, raf = 0, idle = 0, foc = -1;
      const tmp = new T.Vector3();
      function frame() {
        raf = 0; if (auto && !drag) ry += .003;
        g.rotation.y = ry; g.rotation.x = rx; r.render(sc, cam);
        const w = W(), h = H();
        balls.forEach((b, i) => {
          b.getWorldPosition(tmp); const z = tmp.z; tmp.project(cam);
          const t = tags[i]; t.style.transform = `translate(${(tmp.x + 1) / 2 * w + 7}px,${(1 - tmp.y) / 2 * h - 9}px)`;
          t.style.opacity = foc < 0 ? (z > -.3 ? 1 : .45) : (i === foc ? 1 : .25); t.style.fontWeight = i === foc ? 700 : 400;
          b.scale.setScalar(i === foc ? 2.2 : 1);
        });
        if ((auto && !drag) && vis) raf = requestAnimationFrame(frame);
      }
      const kick = () => { if (!raf && vis) raf = requestAnimationFrame(frame); };
      const cv = r.domElement;
      cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ry, rx }; cv.setPointerCapture(e.pointerId); box.style.cursor = 'grabbing'; auto = false; clearTimeout(idle); });
      cv.addEventListener('pointermove', e => { if (!drag) return; ry = drag.ry + (e.clientX - drag.x) * .009; rx = Math.max(-1, Math.min(1, drag.rx + (e.clientY - drag.y) * .006)); kick(); });
      const up = () => { if (!drag) return; drag = null; box.style.cursor = 'grab'; if (!reduce.matches) idle = setTimeout(() => { auto = true; kick(); }, 4000); };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      const ro = new ResizeObserver(() => { r.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); kick(); }); ro.observe(box);
      const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) kick(); }); io.observe(box);
      stops.push(() => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); clearTimeout(idle); r.dispose(); });
      kick();
      return { focus(w) { foc = MAP.pts.findIndex(p => p.w === w); kick(); } };
    }
  }

  /* ---------- Plate 3: cosine ---------- */
  function cosine(el) {
    el.innerHTML = `<div class="ctrls"><span id="cs-p"></span></div><div class="split" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start">
      <svg id="cs-svg" viewBox="-10 -10 20 20" style="width:100%;max-width:420px;aspect-ratio:1;touch-action:none;background:var(--wash);border-radius:12px" role="img" aria-label="Two vectors on a plane"></svg>
      <div><div class="readout" id="cs-r" style="margin-top:0"></div><p class="hint" id="cs-say" style="font-size:15px"></p>
      <div style="margin-top:18px;font-family:var(--disp)"><div class="hint" style="margin:0 0 6px">Compare two real words (100 dimensions)</div>
      <div style="display:flex;gap:8px"><input class="inp" id="cs-a" value="pizza" aria-label="First word" autocomplete="off" spellcheck="false"><input class="inp" id="cs-b" value="pasta" aria-label="Second word" autocomplete="off" spellcheck="false"></div>
      <div id="cs-w" class="readout"></div></div></div></div>`;
    const P = { '(3,4) and (4,3)': [[3, 4], [4, 3]], 'Same direction, twice as long': [[3, 4], [6, 8]], 'At right angles': [[6, 2], [-2, 6]], 'Opposite': [[5, 3], [-5, -3]] };
    let A = [3, 4], B = [4, 3], drag = null;
    const svg = el.querySelector('#cs-svg');
    const sp = seg(Object.keys(P), '(3,4) and (4,3)', k => { [A, B] = P[k].map(v => [...v]); draw(); }); el.querySelector('#cs-p').appendChild(sp);
    function draw() {
      const dot = A[0] * B[0] + A[1] * B[1], la = Math.hypot(...A), lb = Math.hypot(...B), c = dot / (la * lb || 1), ang = Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI, eu = Math.hypot(A[0] - B[0], A[1] - B[1]);
      const a0 = Math.atan2(-A[1], A[0]), a1 = Math.atan2(-B[1], B[0]), R = 2.2;
      let grid = ''; for (let i = -8; i <= 8; i += 2) grid += `<path d="M${i} -10V10M-10 ${i}H10" stroke="var(--rule)" stroke-width=".05"/>`;
      const arrow = (v, col, id) => `<line x1="0" y1="0" x2="${v[0]}" y2="${-v[1]}" stroke="${col}" stroke-width=".28" stroke-linecap="round"/><circle data-h="${id}" cx="${v[0]}" cy="${-v[1]}" r=".75" fill="${col}" style="cursor:grab"/><text x="${v[0] + .9}" y="${-v[1] + .4}" font-size="1" font-family="Jost" font-weight="600" fill="currentColor">${id} (${v[0]}, ${v[1]})</text>`;
      svg.innerHTML = `${grid}<path d="M0 -10V10M-10 0H10" stroke="var(--ink2)" stroke-width=".07"/><path d="M${R * Math.cos(a0)} ${R * Math.sin(a0)}A${R} ${R} 0 0 ${((a1 - a0 + 2 * Math.PI) % (2 * Math.PI)) < Math.PI ? 1 : 0} ${R * Math.cos(a1)} ${R * Math.sin(a1)}" fill="none" stroke="var(--t)" stroke-width=".18"/>${arrow(A, 'var(--t)', 'a')}${arrow(B, 'var(--ink)', 'b')}`;
      el.querySelector('#cs-r').innerHTML = `<div><small>Cosine</small><b class="t">${c.toFixed(3)}</b></div><div><small>Angle</small><b>${ang.toFixed(1)}°</b></div><div><small>Dot product</small><b>${dot}</b></div><div><small>Euclidean distance</small><b>${eu.toFixed(2)}</b></div>`;
      el.querySelector('#cs-say').textContent = c > .99 ? 'Same direction: cosine is 1 whatever the lengths. The dot product and distance still change with length.' : c > .6 ? 'Pointing roughly the same way: similar meanings.' : c > -.1 && c < .1 ? 'At right angles: cosine 0, unrelated.' : c < -.6 ? 'Pointing opposite ways: cosine near −1.' : 'Partly aligned.';
    }
    const pt = e => { const r = svg.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 20 - 10), Math.round(-((e.clientY - r.top) / r.height * 20 - 10))]; };
    svg.addEventListener('pointerdown', e => { const h = e.target.dataset?.h; if (!h) return; drag = h; svg.setPointerCapture(e.pointerId); sp.clear(); });
    svg.addEventListener('pointermove', e => { if (!drag) return; const p = pt(e).map(x => Math.max(-9, Math.min(9, x))); if (!p[0] && !p[1]) return; if (drag === 'a') A = p; else B = p; draw(); });
    svg.addEventListener('pointerup', () => drag = null);
    draw();
    const wa = el.querySelector('#cs-a'), wb = el.querySelector('#cs-b'), out = el.querySelector('#cs-w');
    let V = null;
    const wd = () => { if (!V) return; const a = V.vec(wa.value.trim().toLowerCase()), b = V.vec(wb.value.trim().toLowerCase()); out.innerHTML = a && b ? `<div><small>Cosine similarity</small><b class="t">${V.cos(a, b).toFixed(3)}</b></div>` : '<div><small>Not found</small><b style="font-size:16px">Try common English words</b></div>'; };
    wa.addEventListener('input', wd); wb.addEventListener('input', wd);
    whenNear(el, () => vectors().then(v => { V = v; wd(); }).catch(() => {}));
  }

  /* ---------- Plate 4: keywords vs meaning vs hybrid ---------- */
  function versus(el) {
    const P = ['feeling hot and shivery', 'what should i cook for an italian dinner', 'fever home remedy', 'italian cuisine for a party', 'meals for italy'];
    el.innerHTML = `<div class="ctrls" id="vs-p"></div><input class="inp" id="vs-q" aria-label="Search query" autocomplete="off" spellcheck="false" style="max-width:520px">
      <div id="vs-out" style="margin-top:18px"></div>`;
    const qi = el.querySelector('#vs-q'); qi.value = P[0];
    const sp = seg(P, P[0], v => { qi.value = v; draw(); }); el.querySelector('#vs-p').appendChild(sp);
    qi.addEventListener('input', () => { sp.clear(); draw(); });
    let V = null; const out = el.querySelector('#vs-out');
    const col = (title, rows, fmt, note) => `<div><div style="font:600 16px var(--disp);margin-bottom:8px">${title}</div><ol style="list-style:none;margin:0;padding:0;display:grid;gap:6px">${rows.map((r, k) => `<li style="display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px 10px;border-radius:8px;font:14px var(--disp);background:${k === 0 ? 'var(--t)' : 'var(--wash)'};color:${k === 0 ? 'var(--t-on)' : 'var(--ink)'}"><b>${k + 1}</b><span>${esc(PAGES[r.i][1])}</span><b style="font-variant-numeric:tabular-nums">${fmt(r.s)}</b></li>`).join('')}</ol><p class="hint">${note}</p></div>`;
    function draw() {
      const q = qi.value, kw = keyword(q, 'bm25').filter(r => r.s > 0);
      if (!V) { out.innerHTML = `<div class="split" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">${col('Keywords (BM25)', kw.slice(0, 5), s => s.toFixed(2), kw.length ? '' : 'No page shares a word with this query.')}<div id="vs-load" class="hint">Loading vectors…</div></div>`; return; }
      const e = V.embed(q);
      const sem = V.docV.map((d, i) => ({ i, s: e.known ? V.cos(e.v, d) : 0 })).sort((a, b) => b.s - a.s);
      const rr = {}; [kw, sem].forEach(L => L.forEach((r, k) => { rr[r.i] = (rr[r.i] || 0) + 1 / (60 + k + 1); }));
      const hyb = Object.entries(rr).map(([i, s]) => ({ i: +i, s })).sort((a, b) => b.s - a.s);
      out.innerHTML = `<div class="split" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">
        ${col('Keywords (BM25)', kw.slice(0, 5), s => s.toFixed(2), kw.length ? `${kw.length} of 10 pages share a word with the query.` : 'No page shares a word with this query.')}
        ${col('Meaning (vectors)', sem.slice(0, 5), s => s.toFixed(3), e.known ? `Cosine similarity, from ${e.known} known word${e.known > 1 ? 's' : ''}.` : 'None of these words are in the loaded vocabulary.')}
        ${col('Hybrid (RRF)', hyb.slice(0, 5), s => s.toFixed(4), 'Σ 1 / (60 + rank) over both lists; a page missing from a list gets nothing from it.')}</div>`;
    }
    draw();
    whenNear(el, () => vectors(got => { const l = el.querySelector('#vs-load'); if (l) l.textContent = `Loading vectors… ${(got / 1048576).toFixed(2)} of 1.04 MB`; }).then(v => { V = v; draw(); }).catch(() => { const l = el.querySelector('#vs-load'); if (l) l.textContent = 'The vectors could not load.'; }));
  }

  /* ---------- Plate 5: brute force vs graph walk ---------- */
  function ann(el) {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const n = 400, pts = Array.from({ length: n }, () => [rnd() * 100, rnd() * 62]);
    const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
    const nb = pts.map((p, i) => pts.map((q, j) => [d2(p, q), j]).filter(x => x[1] !== i).sort((a, b) => a[0] - b[0]).slice(0, 5).map(x => x[1]));
    for (let i = 0; i < n; i++) { const j = Math.floor(rnd() * n); if (j !== i) { nb[i].push(j); nb[j].push(i); } }
    nb.forEach((l, i) => l.forEach(j => { if (!nb[j].includes(i)) nb[j].push(i); }));
    const entry = 0;
    let edges = ''; nb.forEach((l, i) => l.forEach(j => { if (j > i) edges += `M${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}L${pts[j][0].toFixed(1)} ${pts[j][1].toFixed(1)}`; }));
    el.innerHTML = `<svg id="an-s" viewBox="-2 -2 104 66" style="width:100%;background:var(--wash);border-radius:12px;cursor:crosshair;display:block" role="img" aria-label="Points linked into a graph; click to search"><path d="${edges}" stroke="var(--rule)" stroke-width=".18" fill="none"/>
      <g id="an-pts">${pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r=".55" fill="var(--ink2)"/>`).join('')}</g><g id="an-fx"></g></svg>
      <div class="readout" id="an-r"></div><p class="say" id="an-say">Click anywhere on the map to drop a query point.</p>`;
    const svg = el.querySelector('#an-s'), fx = el.querySelector('#an-fx'); let tm = [];
    const search = q => {
      tm.forEach(clearTimeout); tm = [];
      let cur = entry, seen = new Set([entry]), path = [entry];
      for (;;) { let best = cur; for (const j of nb[cur]) { seen.add(j); if (d2(pts[j], q) < d2(pts[best], q)) best = j; } if (best === cur) break; cur = best; path.push(cur); }
      let truth = 0; pts.forEach((p, i) => { if (d2(p, q) < d2(pts[truth], q)) truth = i; });
      const ok = truth === cur;
      const c = (p, r, f, extra = '') => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${f}" ${extra}/>`;
      let base = c(q, 1.3, 'none', 'stroke="var(--ink)" stroke-width=".45"') + c(pts[entry], 1.1, 'var(--ink)');
      fx.innerHTML = base;
      const show = k => {
        const seenNow = new Set(); path.slice(0, k + 1).forEach(i => nb[i].forEach(j => seenNow.add(j))); seenNow.add(entry);
        fx.innerHTML = [...seenNow].map(i => c(pts[i], .8, 'var(--t)', 'fill-opacity=".35"')).join('') + `<polyline points="${path.slice(0, k + 1).map(i => pts[i].join(',')).join(' ')}" fill="none" stroke="var(--t)" stroke-width=".6" stroke-linejoin="round"/>` + base + c(pts[path[k]], 1, 'var(--t)') + (k === path.length - 1 ? c(pts[truth], 1.9, 'none', 'stroke="var(--t)" stroke-width=".35" stroke-dasharray="1 .6"') : '');
        el.querySelector('#an-r').innerHTML = `<div><small>Brute force checks</small><b>${n}</b></div><div><small>Graph walk checked</small><b class="t">${seenNow.size}</b></div><div><small>Hops</small><b>${k}</b></div>`;
        if (k === path.length - 1) el.querySelector('#an-say').innerHTML = ok ? `<b>Found the true nearest neighbour</b> after checking ${seenNow.size} of ${n} points.` : `<b>Stuck in a local dead end:</b> no neighbour was closer, but the true nearest point (dashed ring) is elsewhere. HNSW's extra layers make this much rarer.`;
      };
      el.querySelector('#an-say').textContent = 'Walking…';
      path.forEach((_, k) => tm.push(setTimeout(() => show(k), reduce.matches ? 0 : k * 260)));
    };
    svg.addEventListener('click', e => { const r = svg.getBoundingClientRect(); search([(e.clientX - r.left) / r.width * 104 - 2, (e.clientY - r.top) / r.height * 66 - 2]); });
    stops.push(() => tm.forEach(clearTimeout));
    search([78, 40]);
  }

  /* ---------- Plate 6: chunking ---------- */
  function chunk(el) {
    const text = PAGES[0][2], words = text.split(/\s+/);
    el.innerHTML = `<div class="ctrls"><label for="ch-s">Chunk size</label><input type="range" id="ch-s" min="8" max="60" value="24"><b id="ch-sv" style="font-family:var(--disp);min-width:5ch"></b>
      <label for="ch-o">Overlap</label><input type="range" id="ch-o" min="0" max="12" value="4"><b id="ch-ov" style="font-family:var(--disp);min-width:5ch"></b></div>
      <input class="inp" id="ch-q" value="when should I see a doctor" aria-label="Query" autocomplete="off" spellcheck="false" style="max-width:420px"><div id="ch-out" style="display:grid;gap:8px;margin-top:16px"></div>`;
    const s = el.querySelector('#ch-s'), o = el.querySelector('#ch-o'), q = el.querySelector('#ch-q'), out = el.querySelector('#ch-out'); let V = null;
    function draw() {
      const size = +s.value, ov = Math.min(+o.value, size - 1), step = size - ov;
      el.querySelector('#ch-sv').textContent = size + ' words'; el.querySelector('#ch-ov').textContent = ov + ' words';
      const ch = []; for (let i = 0; i < words.length; i += step) { ch.push(words.slice(i, i + size).join(' ')); if (i + size >= words.length) break; }
      let sc = ch.map(() => null), best = -1;
      if (V) { const qv = V.embed(q.value); sc = ch.map(c => qv.known ? V.cos(qv.v, V.embed(c).v) : 0); best = sc.indexOf(Math.max(...sc)); }
      out.innerHTML = ch.map((c, i) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 64px;gap:12px;align-items:center;padding:10px 12px;border-radius:10px;font-size:15px;line-height:1.45;background:${i % 2 ? 'var(--wash)' : 'var(--paper)'};border:${i === best ? '2px solid var(--t)' : '1px solid var(--rule)'}"><span><b style="font-family:var(--disp);color:var(--t-ink)">${i + 1}</b> ${esc(c)}</span><b style="font-family:var(--disp);text-align:right">${sc[i] == null ? '…' : sc[i].toFixed(3)}</b></div>`).join('')
        + `<p class="hint">${ch.length} chunks from ${words.length} words.${V ? '' : ' Scores appear when the vectors load.'}</p>`;
    }
    [s, o, q].forEach(x => x.addEventListener('input', draw)); draw();
    whenNear(el, () => vectors().then(v => { V = v; draw(); }).catch(() => {}));
  }

  /* ---------- Plate 7: RAG ---------- */
  function rag(el) {
    const CH = []; PAGES.forEach(([id, t, b]) => { const ss = b.match(/[^.!?]+[.!?]+/g) || [b]; for (let i = 0; i < ss.length; i += 2) CH.push({ t, x: ss.slice(i, i + 2).join(' ').trim() }); });
    const P = ['How do I bring down a fever at home?', 'What could I cook for an Italian dinner party?', 'When is a fever serious enough for a doctor?'];
    el.innerHTML = `<div class="ctrls" id="rg-p"></div><input class="inp" id="rg-q" aria-label="Question" autocomplete="off" style="font-family:var(--read)">
      <div style="display:grid;gap:14px;margin-top:18px" id="rg-steps"></div>`;
    const qi = el.querySelector('#rg-q'); qi.value = P[0];
    const sp = seg(P, P[0], v => { qi.value = v; draw(); }); el.querySelector('#rg-p').appendChild(sp);
    qi.addEventListener('input', () => { sp.clear(); draw(); });
    let V = null, sample = undefined, ctl = null;
    const step = (n, title, body) => `<div style="display:grid;grid-template-columns:40px minmax(0,1fr);gap:14px"><span style="width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--t);color:var(--t-on);font:600 16px var(--disp)">${n}</span><div><b style="font:600 17px var(--disp)">${title}</b><div style="margin-top:6px">${body}</div></div></div>`;
    let prompt = '';
    function draw() {
      ctl?.abort();
      const box = el.querySelector('#rg-steps');
      if (!V) { box.innerHTML = '<p class="hint">Loading vectors…</p>'; return; }
      const q = qi.value, e = V.embed(q);
      const dims = Array.from(e.v.slice(0, 16));
      const top = CH.map((c, i) => ({ i, s: e.known ? V.cos(e.v, V.embed(c.t + ' ' + c.x).v) : 0 })).sort((a, b) => b.s - a.s).slice(0, 3);
      prompt = `Answer the question using only the numbered sources below. Cite the sources you use like [1]. If the sources do not contain the answer, say so. Keep it under 110 words, plain text, no markdown.\n\nSources:\n${top.map((t, k) => `[${k + 1}] ${CH[t.i].t}: ${CH[t.i].x}`).join('\n')}\n\nQuestion: ${q}`;
      box.innerHTML = step(1, 'Embed the question', `<div style="display:flex;gap:3px;align-items:center;height:40px">${dims.map(v => `<i style="display:inline-block;width:12px;height:${Math.abs(v) * 90 + 2}px;background:${v > 0 ? 'var(--t)' : 'var(--ink)'};border-radius:2px"></i>`).join('')}<span class="hint" style="margin:0 0 0 10px">first 16 of 100 numbers</span></div>`)
        + step(2, `Retrieve the 3 closest chunks of ${CH.length}`, `<div style="display:grid;gap:6px">${top.map((t, k) => `<div style="padding:10px 12px;border-radius:10px;background:var(--wash);font-size:15px;line-height:1.45"><b style="font-family:var(--disp)">[${k + 1}] ${esc(CH[t.i].t)}</b> <span class="chip">${t.s.toFixed(3)}</span><br>${esc(CH[t.i].x)}</div>`).join('')}</div>`)
        + step(3, 'Build the prompt', `<pre style="margin:0;padding:14px;border-radius:10px;background:var(--wash);font-size:13px;white-space:pre-wrap;max-height:220px;overflow:auto">${esc(prompt)}</pre>`)
        + step(4, 'Generate a grounded answer', `<div id="rg-gen"></div>`);
      genUI();
    }
    function genUI() {
      const g = el.querySelector('#rg-gen'); if (!g) return;
      if (sample === undefined) { g.innerHTML = '<p class="hint" style="margin:0">Checking whether Claude can answer here…</p>'; return; }
      if (!sample) { g.innerHTML = '<p class="hint" style="margin:0">Claude isn\'t available in this view, so step 4 can\'t run here. The prompt above is exactly what would be sent.</p>'; return; }
      g.innerHTML = `<button type="button" class="pbtn go" id="rg-go">Ask Claude with these sources</button><p id="rg-a" aria-live="polite" style="font-size:17px;line-height:1.6;margin:12px 0 0;white-space:pre-wrap"></p>`;
      g.querySelector('#rg-go').addEventListener('click', async () => {
        const a = g.querySelector('#rg-a'), btn = g.querySelector('#rg-go'); ctl?.abort(); ctl = new AbortController();
        btn.disabled = true; a.textContent = 'Thinking…';
        try { const r = await sample(prompt, { modelTier: 'quick', signal: ctl.signal, onText: ({ text }) => { a.textContent = text; } }); a.textContent = r.text; }
        catch (err) { a.textContent = err?.code === 'not_granted' ? 'Permission to ask Claude was not given.' : err?.code === 'rate_limited' ? 'Too many requests just now. Try again in a minute.' : err?.name === 'AbortError' ? '' : 'Claude could not answer right now.'; }
        btn.disabled = false;
      });
    }
    draw();
    whenNear(el, () => vectors().then(v => { V = v; draw(); }).catch(() => { el.querySelector('#rg-steps').innerHTML = '<p class="hint">The vectors could not load.</p>'; }));
    (async () => { try { sample = window.claude?.use ? await window.claude.use('sample') : null; } catch (e) { sample = null; } genUI(); })();
    stops.push(() => ctl?.abort());
  }

  const PL = { cover, tfidf, map: mapPlate, cosine, versus, ann, chunk, rag };
  function init(root) {
    stops.forEach(f => f()); stops = [];
    root.querySelectorAll('[data-plate]').forEach(el => { const f = PL[el.dataset.plate]; if (!f) return; try { f(el, el.closest('.plate') || el); } catch (e) { console.error('plate', el.dataset.plate, e); el.innerHTML = '<p class="hint">This plate could not start in this browser.</p>'; } });
  }
  return { init, stop() { stops.forEach(f => f()); stops = []; } };
})();
