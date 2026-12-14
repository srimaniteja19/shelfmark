window.SM_PLATES = (() => {
  const { esc, rng, clamp, seg, readout, col } = SMK;
  const hex = c => '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  const rgb = h => { const m = h.replace('#', ''); const f = m.length === 3 ? m.split('').map(x => x + x).join('') : m; return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16)); };

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    el.innerHTML = `<div id="vc-g" style="display:grid;grid-template-columns:repeat(8,1fr);gap:6px;max-width:360px;margin:0 auto"></div><div class="lbl" id="vc-l" style="text-align:center;margin-top:12px"></div>`;
    const g = el.querySelector('#vc-g'), r = rng(5); let snap = false;
    const draw = () => { const base = col(el, '--t'); g.innerHTML = Array.from({ length: 32 }, () => { const c = snap ? hex(base) : hex(base.map(v => v + (r() - .5) * 70)); const rot = snap ? 0 : (r() - .5) * 24; return `<span style="aspect-ratio:1;border:2px solid var(--ink);background:${c};transform:rotate(${rot}deg) translate(${snap ? 0 : (r() - .5) * 6}px,${snap ? 0 : (r() - .5) * 6}px);transition:all .6s"></span>`; }).join(''); el.querySelector('#vc-l').textContent = snap ? 'One token' : 'Thirty-two guesses'; snap = !snap; };
    draw(); T.every(draw, 1800);
  }

  /* ---------- Plate 1: drift ---------- */
  function drift(el) {
    let mode = 0, pages = [], seed = 3;
    el.innerHTML = `<div class="ctrls" id="dr-m"></div><div class="ctrls"><button type="button" class="pbtn go" id="dr-g">Generate 12 pages</button><button type="button" class="pbtn" id="dr-c">Clear</button></div><div id="dr-p" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;min-height:60px"></div><div id="dr-o"></div>`;
    el.querySelector('#dr-m').appendChild(seg(['No design system', 'Design tokens'], 'No design system', (_, i) => { mode = i; pages = []; gen(); }));
    el.querySelector('#dr-g').addEventListener('click', gen);
    el.querySelector('#dr-c').addEventListener('click', () => { pages = []; draw(); });
    function gen() {
      const r = rng(seed += 7), base = col(el, '--t');
      for (let i = 0; i < 12; i++) pages.push(mode ? { c: hex(base), pad: 16, rad: 4, w: 700 } : { c: hex(base.map(v => v + (r() - .5) * 18)), pad: [12, 14, 15, 16, 16, 18, 20][Math.floor(r() * 7)], rad: [0, 3, 4, 6, 8, 12][Math.floor(r() * 6)], w: [600, 700, 700, 800][Math.floor(r() * 4)] });
      draw();
    }
    function draw() {
      el.querySelector('#dr-p').innerHTML = pages.map(p => `<div style="border:2px solid var(--ink);background:var(--paper);padding:${p.pad / 2}px"><div style="height:8px;background:${p.c};margin-bottom:6px"></div><div style="height:4px;background:var(--ink2);opacity:.4;margin-bottom:3px"></div><div style="height:4px;width:70%;background:var(--ink2);opacity:.4;margin-bottom:8px"></div><span style="display:inline-block;background:${p.c};color:var(--t-on);font:${p.w} 9px var(--disp);padding:3px 7px;border-radius:${p.rad}px">Buy</span></div>`).join('') || '<p class="hint" style="margin:0">No pages yet.</p>';
      const n = k => new Set(pages.map(p => p[k])).size;
      el.querySelector('#dr-o').innerHTML = readout([['Pages', pages.length], ['Different brand colours', n('c'), n('c') <= 1], ['Different paddings', n('pad')], ['Different corner radii', n('rad')]]);
    }
    gen();
  }

  /* ---------- Plate 2: lint ---------- */
  const TOK = { color: { 'color.surface': '#F2EFE6', 'color.text': '#111111', 'color.text.muted': '#5C5A55', 'color.action': '#6B4BFF', 'color.accent': '#C6F432', 'color.on-action': '#FFFFFF' }, space: [4, 8, 12, 16, 24, 32, 48], radius: [0, 2, 4, 8], fonts: ['Space Grotesk', 'Space Mono'] };
  const SNIP = {
    'Card from run 41': `.card {
  background: #f4f1e8;
  padding: 14px 18px;
  border-radius: 7px;
  font-family: Inter, sans-serif;
}
.card .cta {
  background: #6a4bfc;
  color: #fff;
  padding: 9px 15px;
}`,
    'Banner from run 57': `.banner {
  background: #c9f03a;
  color: #222;
  margin: 30px 0;
  gap: 10px;
  border-radius: 4px;
  font-family: "Helvetica Neue", Arial;
}`,
    'Footer from run 63': `.footer {
  background: var(--color-text);
  color: var(--color-surface);
  padding: 24px 32px;
  font-family: "Space Grotesk", sans-serif;
}`};
  function lint(el) {
    let cur = Object.keys(SNIP)[0];
    el.innerHTML = `<div class="ctrls" id="ln-s"></div><div class="split"><div><div class="lbl" style="margin-bottom:6px">Generated CSS</div><pre id="ln-a" style="margin:0;white-space:pre-wrap;background:#111;color:#F2EFE6;padding:12px 14px;font:12.5px/1.6 var(--mono);border:2px solid var(--ink)"></pre></div><div><div class="lbl" style="margin-bottom:6px">After auto-fix</div><pre id="ln-b" style="margin:0;white-space:pre-wrap;background:#111;color:#F2EFE6;padding:12px 14px;font:12.5px/1.6 var(--mono);border:2px solid var(--ink)"></pre></div></div><div class="lbl" style="margin:14px 0 6px">Findings</div><ol id="ln-f" style="margin:0;padding-left:1.4em;font:400 14px/1.55 var(--read)"></ol><div id="ln-o"></div>`;
    el.querySelector('#ln-s').appendChild(seg(Object.keys(SNIP), cur, v => { cur = v; draw(); }));
    const nearC = h => { const c = rgb(h); let best = null, bd = 1e9; Object.entries(TOK.color).forEach(([k, v]) => { const d = rgb(v).reduce((a, x, i) => a + (x - c[i]) ** 2, 0); if (d < bd) { bd = d; best = k; } }); return [best, Math.sqrt(bd)]; };
    const nearN = (v, S) => S.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a);
    function draw() {
      const F = [];
      const out = SNIP[cur].split('\n').map(line => {
        const m = line.match(/^(\s*)([a-z-]+):\s*(.+);$/); if (!m) return line;
        const [, ind, prop, val] = m; let nv = val;
        nv = nv.replace(/#[0-9a-fA-F]{3,6}\b/g, h => { const [k, d] = nearC(h); F.push(`${prop}: ${h} is not a token; nearest is ${k} (${TOK.color[k]}), distance ${d.toFixed(0)}.`); return `var(--${k.replace(/\./g, '-')})`; });
        if (/^(padding|margin|gap)$/.test(prop)) nv = nv.replace(/(\d+)px/g, (s, n) => { const v = nearN(+n, TOK.space); if (v !== +n) F.push(`${prop}: ${n}px is off the spacing scale; snapped to ${v}px.`); return v + 'px'; });
        if (prop === 'border-radius') nv = nv.replace(/(\d+)px/g, (s, n) => { const v = nearN(+n, TOK.radius); if (v !== +n) F.push(`border-radius: ${n}px isn't a radius token; snapped to ${v}px.`); return v + 'px'; });
        if (prop === 'font-family') { const first = nv.split(',')[0].replace(/["']/g, '').trim(); if (!TOK.fonts.includes(first)) { F.push(`font-family: “${first}” is outside the system; replaced with Space Grotesk.`); nv = '"Space Grotesk", sans-serif'; } }
        return `${ind}${prop}: ${nv};`;
      });
      el.querySelector('#ln-a').textContent = SNIP[cur]; el.querySelector('#ln-b').textContent = out.join('\n');
      el.querySelector('#ln-f').innerHTML = F.map(f => `<li>${esc(f)}</li>`).join('') || '<li style="list-style:none;margin-left:-1.4em">No findings: everything uses tokens.</li>';
      el.querySelector('#ln-o').innerHTML = readout([['Findings', F.length, F.length === 0], ['Fixed automatically', F.length], ['Left for a person', 'Layout and taste']]);
    }
    draw();
  }

  /* ---------- Plate 3: voice metrics ---------- */
  const TEXTS = {
    'Generic assistant draft': `In today's fast-paced world, effective time management is more crucial than ever. By leveraging the right strategies, professionals can unlock their full potential and navigate their workloads seamlessly. Furthermore, it is important to prioritize tasks based on their urgency and importance, ensuring that the most vital work receives the attention it deserves. Additionally, taking regular breaks can help maintain focus and prevent burnout. Ultimately, mastering time management is a journey that requires consistency, self-awareness, and a willingness to adapt. By embracing these comprehensive approaches, you can elevate your productivity and achieve a healthier work-life balance.`,
    'A personal voice': `I used to think my problem was time. It wasn't. It was Tuesdays. Every Tuesday I'd promise myself the big thing, the actual work, and every Tuesday I'd answer emails until lunch and call it a morning. So I tried something dumb. I put the big thing first, before I'd even opened my inbox, and I gave it forty minutes. Not two hours. Forty. Did it work? Mostly. Some days the forty minutes were rubbish. But rubbish work on the right thing beats polished work on the wrong one, and by Friday I'd have three or four of those little blocks, which is more than I used to get in a month. You don't need a system. You need a Tuesday you can't talk yourself out of.`};
  const STOCK = ['crucial', 'leverage', 'leveraging', 'unlock', 'navigate', 'seamlessly', 'seamless', 'furthermore', 'additionally', 'ultimately', 'journey', 'comprehensive', 'elevate', 'vital', 'embracing', 'embrace', 'delve', 'robust', 'landscape', 'moreover', 'tapestry', 'fast-paced'];
  function measure(t) {
    const sents = t.match(/[^.!?]+[.!?]+/g) || [t], words = t.match(/[A-Za-z’'-]+/g) || [], L = sents.map(s => (s.match(/[A-Za-z’'-]+/g) || []).length);
    const mean = L.reduce((a, b) => a + b, 0) / L.length, sd = Math.sqrt(L.reduce((a, b) => a + (b - mean) ** 2, 0) / L.length);
    const lw = words.map(w => w.toLowerCase());
    return { L, mean, sd, short: L.filter(x => x <= 6).length / L.length, contr: lw.filter(w => /['’](t|d|re|ve|ll|m)$/.test(w)).length / words.length * 100, q: sents.filter(s => s.trim().endsWith('?')).length, stock: lw.filter(w => STOCK.includes(w)), wl: lw.reduce((a, w) => a + w.length, 0) / lw.length, words: words.length };
  }
  function voice(el) {
    let cur = Object.keys(TEXTS)[0];
    el.innerHTML = `<div class="ctrls" id="vo-s"></div><div id="vo-t" style="border:2px solid var(--ink);padding:12px 14px;font:400 15px/1.65 var(--read)"></div><div class="lbl" style="margin:14px 0 6px">Sentence lengths, in order (rhythm)</div><div id="vo-r"></div><div id="vo-o"></div><div class="tw" style="margin-top:14px"><table><thead><tr><th>Measure</th><th>Generic draft</th><th>Personal voice</th></tr></thead><tbody id="vo-c"></tbody></table></div>`;
    el.querySelector('#vo-s').appendChild(seg(Object.keys(TEXTS), cur, v => { cur = v; draw(); }));
    function draw() {
      const t = TEXTS[cur], M = measure(t);
      let html = esc(t); M.stock.forEach(w => { html = html.replace(new RegExp(`\\b(${w})\\b`, 'i'), '<mark style="background:var(--t);color:var(--t-on)">$1</mark>'); });
      el.querySelector('#vo-t').innerHTML = html;
      const W = 560, H = 90, bw = (W - 20) / M.L.length, mx = 30;
      el.querySelector('#vo-r').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Bar per sentence, height is word count">${M.L.map((v, i) => `<rect x="${10 + i * bw}" y="${H - 6 - Math.min(v, mx) / mx * (H - 16)}" width="${Math.max(2, bw - 3)}" height="${Math.min(v, mx) / mx * (H - 16)}" fill="var(--t)" stroke="var(--ink)" stroke-width="1.5"/>`).join('')}<path d="M10 ${H - 6}H${W - 10}" stroke="var(--ink)" stroke-width="2"/></svg>`;
      el.querySelector('#vo-o').innerHTML = readout([['Avg sentence', M.mean.toFixed(1) + ' words'], ['Variation (std dev)', M.sd.toFixed(1)], ['Contractions', M.contr.toFixed(1) + ' per 100 words'], ['Stock phrases', M.stock.length, M.stock.length === 0]]);
      const A = measure(TEXTS['Generic assistant draft']), B = measure(TEXTS['A personal voice']);
      const rows = [['Words', A.words, B.words], ['Sentences', A.L.length, B.L.length], ['Average sentence length', A.mean.toFixed(1), B.mean.toFixed(1)], ['Sentence length variation', A.sd.toFixed(1), B.sd.toFixed(1)], ['Sentences of six words or fewer', Math.round(A.short * 100) + '%', Math.round(B.short * 100) + '%'], ['Contractions per 100 words', A.contr.toFixed(1), B.contr.toFixed(1)], ['Questions to the reader', A.q, B.q], ['Average word length', A.wl.toFixed(2), B.wl.toFixed(2)], ['Stock assistant words', A.stock.length, B.stock.length]];
      el.querySelector('#vo-c').innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');
    }
    draw();
  }

  return SMK.plates({ cover, drift, lint, voice });
})();
