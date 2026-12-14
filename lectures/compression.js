window.SM_PLATES = (() => {
  let stops = [];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Number(n).toLocaleString('en-US');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const vis = c => c === ' ' ? '␣' : c === '\n' ? '↵' : c;
  const log2 = Math.log2;
  const resolve = (el, v) => { const p = document.createElement('i'); p.style.color = `var(${v})`; el.appendChild(p); const c = getComputedStyle(p).color; p.remove(); return c; };

  function seg(items, cur, on) {
    const w = document.createElement('div'); w.className = 'seg';
    w.innerHTML = items.map((it, i) => `<button type="button" data-i="${i}" aria-pressed="${it.label === cur}">${esc(it.label)}</button>`).join('');
    w.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      w.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      on(items[+b.dataset.i]);
    });
    w.clear = () => w.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false'));
    return w;
  }

  /* back / next / play controls, paused when the plate leaves the screen */
  function stepper(host, plate, onStep) {
    let k = 0, max = 0, timer = null, seen = true;
    const row = document.createElement('div'); row.className = 'ctrls';
    row.innerHTML = `<button type="button" class="pbtn" data-a="reset">Reset</button><button type="button" class="pbtn" data-a="back" aria-label="Previous step">Back</button>
      <button type="button" class="pbtn go" data-a="next">Next step</button><button type="button" class="pbtn" data-a="play">Play</button><span class="hint" style="margin:0" aria-live="polite"></span>`;
    host.appendChild(row);
    const lab = row.querySelector('span'), playB = row.querySelector('[data-a=play]');
    const stop = () => { clearInterval(timer); timer = null; playB.textContent = 'Play'; };
    const paint = () => {
      row.querySelector('[data-a=back]').disabled = k <= 0; row.querySelector('[data-a=next]').disabled = k >= max;
      lab.textContent = `Step ${k} of ${max}`; onStep(k);
    };
    row.addEventListener('click', e => {
      const a = e.target.closest('button')?.dataset.a; if (!a) return;
      if (a === 'reset') { stop(); k = 0; }
      if (a === 'back') { stop(); k = Math.max(0, k - 1); }
      if (a === 'next') { stop(); k = Math.min(max, k + 1); }
      if (a === 'play') {
        if (timer) stop();
        else { if (k >= max) k = 0; playB.textContent = 'Pause'; timer = setInterval(() => { if (!seen) return; if (k >= max) return stop(); k++; paint(); }, reduce.matches ? 1100 : 750); }
      }
      paint();
    });
    plate.addEventListener('keydown', e => {
      if (e.target.matches('input,textarea,select')) return;
      if (e.key === 'ArrowRight') { stop(); k = Math.min(max, k + 1); paint(); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { stop(); k = Math.max(0, k - 1); paint(); e.preventDefault(); }
    });
    const io = new IntersectionObserver(es => { seen = es[0].isIntersecting; }); io.observe(plate);
    stops.push(() => { stop(); io.disconnect(); });
    return { reset(m, start) { stop(); max = m; k = start ?? 0; paint(); }, get k() { return k; } };
  }

  /* ---------- cover: a run collapsing into its code ---------- */
  function squeeze(el) {
    const ex = [
      { s: 'AAAAAAAAAA', runs: [[10, 'A']], out: '10A' },
      { s: 'BBBBBCCCCCCCC', runs: [[5, 'B'], [8, 'C']], out: '5B8C' }
    ];
    let i = 0, t1;
    el.innerHTML = `<div class="lab">Before</div><div class="line before"></div><div class="lab">After run-length encoding</div><div class="line" id="sq-after"></div><div class="cap"><span></span><b></b></div><button type="button" class="pbtn">Squeeze another</button>`;
    const line = el.querySelector('#sq-after'), before = el.querySelector('.before'), cap = el.querySelector('.cap span'), res = el.querySelector('.cap b');
    el.classList.add('go');
    const show = () => {
      const e = ex[i];
      before.innerHTML = [...e.s].map(c => `<span class="c">${c}</span>`).join('');
      line.innerHTML = e.runs.map(([n, c]) => `<span class="c n gone">${n}</span>` + Array.from({ length: n }, (_, j) => `<span class="c${j ? ' r' : ''}">${c}</span>`).join('')).join('');
      cap.textContent = `${e.s.length} characters`; res.textContent = 'run-length encoding';
      clearTimeout(t1);
      t1 = setTimeout(() => {
        line.querySelectorAll('.n').forEach(x => x.classList.remove('gone'));
        line.querySelectorAll('.r').forEach(x => x.classList.add('gone'));
        cap.textContent = `${e.s.length} characters became ${e.out.length}: ${e.out}`;
        res.textContent = `${Math.round(100 * (1 - e.out.length / e.s.length))}% smaller`;
      }, reduce.matches ? 300 : 1100);
    };
    el.querySelector('button').addEventListener('click', () => { i = (i + 1) % ex.length; show(); });
    show();
    stops.push(() => clearTimeout(t1));
  }

  /* ---------- Plate 1: RLE ---------- */
  function rleRuns(s) { const r = []; let i = 0; while (i < s.length) { let j = i; while (j < s.length && s[j] === s[i]) j++; r.push([j - i, s[i]]); i = j; } return r; }
  function rle(el) {
    const P = [
      { label: 'Fax row', v: 'WWWWWWWWWWWWBWWWWWWWWWWWWBBBWWWWWWWWWWWWWWWWWWWWWWWWBWWWWWWWWWWWWWW' },
      { label: 'Long run', v: 'AAAAAAAAAA' },
      { label: 'Two runs', v: 'BBBBBCCCCCCCC' },
      { label: 'No repeats', v: 'ABCDEFGH' }
    ];
    el.innerHTML = `<div class="ctrls"></div><label class="hint" for="rle-in" style="display:block;margin:0 0 6px">Your text</label><input class="inp" id="rle-in" maxlength="140" spellcheck="false" autocomplete="off">
      <div id="rle-strip" style="display:flex;gap:3px;margin:18px 0 10px;min-height:54px"></div>
      <div class="hint" style="margin:0 0 4px">Encoded</div><div id="rle-out" class="inp" style="min-height:44px;background:var(--wash);border-color:transparent;overflow-wrap:anywhere"></div>
      <div class="readout" id="rle-read"></div>`;
    const inp = el.querySelector('#rle-in'), sg = seg(P, 'Fax row', p => { inp.value = p.v; draw(); });
    el.querySelector('.ctrls').appendChild(sg);
    inp.value = P[0].v;
    const draw = () => {
      const s = inp.value, runs = rleRuns(s), enc = runs.map(([n, c]) => n + c).join('');
      el.querySelector('#rle-strip').innerHTML = runs.map(([n, c], k) => `<span title="${n} × ${esc(vis(c))}" style="flex:${n} 1 0;min-width:22px;height:54px;border-radius:6px;display:grid;place-items:center;font:600 13px var(--disp);background:${k % 2 ? 'var(--ink)' : 'var(--t)'};color:${k % 2 ? 'var(--paper)' : 'var(--t-on)'}">${n}${esc(vis(c))}</span>`).join('');
      el.querySelector('#rle-out').textContent = enc || ' ';
      const a = s.length, b = enc.length;
      const change = !a ? '' : b <= a ? `${Math.round(100 * (1 - b / a))}% smaller` : `${(b / a).toFixed(b % a ? 1 : 0)}× bigger`;
      el.querySelector('#rle-read').innerHTML = `<div><small>Original</small><b>${a}</b></div><div><small>Encoded</small><b>${b}</b></div><div><small>Runs</small><b>${runs.length}</b></div><div><small>Result</small><b class="t">${change || 'type something'}</b></div>`;
    };
    inp.addEventListener('input', () => { sg.clear(); draw(); });
    draw();
  }

  /* ---------- Plate 2: dictionary break-even ---------- */
  function dict(el) {
    const P = [{ label: 'computer science', L: 16, n: 100, t: 2, h: 2 }, { label: 'the', L: 3, n: 100, t: 2, h: 2 }, { label: 'zygomorphic, used once', L: 11, n: 1, t: 2, h: 2 }];
    const S = [['L', 'Phrase length L', 1, 40], ['n', 'Times used n', 1, 200], ['t', 'Reference size t', 1, 4], ['h', 'Entry overhead h', 0, 8]];
    el.innerHTML = `<div class="ctrls"></div><div class="split"><div id="d-sl" style="display:grid;gap:10px;font-family:var(--disp)"></div><div><div class="bars" id="d-bars"></div><div class="readout" id="d-read"></div></div></div>`;
    const v = { ...P[0] };
    const sg = seg(P, P[0].label, p => { Object.assign(v, p); sync(); });
    el.querySelector('.ctrls').appendChild(sg);
    const sl = el.querySelector('#d-sl');
    sl.innerHTML = S.map(([k, lab, lo, hi]) => `<label style="display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:4px 10px;align-items:center;font-size:14px;color:var(--ink2)"><span>${lab}</span><b id="d-${k}v" style="text-align:right;color:var(--ink);font-variant-numeric:tabular-nums">${v[k]}</b><input type="range" id="d-${k}" min="${lo}" max="${hi}" value="${v[k]}" style="grid-column:1/-1;width:100%"></label>`).join('');
    S.forEach(([k]) => sl.querySelector('#d-' + k).addEventListener('input', e => { v[k] = +e.target.value; sg.clear(); draw(); }));
    const sync = () => { S.forEach(([k]) => sl.querySelector('#d-' + k).value = v[k]); draw(); };
    const draw = () => {
      S.forEach(([k]) => sl.querySelector(`#d-${k}v`).textContent = v[k]);
      const without = v.n * v.L, withd = v.n * v.t + v.L + v.h, sav = without - withd;
      const be = v.L <= v.t ? null : Math.floor((v.L + v.h) / (v.L - v.t)) + 1, mx = Math.max(without, withd, 1);
      el.querySelector('#d-bars').innerHTML = [['Without dictionary', without, false], ['With dictionary', withd, sav > 0]].map(([l, x, hi]) => `<div class="r${hi ? ' hi' : ''}"><span>${l}</span><span class="tr"><i style="width:${100 * x / mx}%"></i></span><span class="v">${fmt(x)} B</span></div>`).join('');
      el.querySelector('#d-read').innerHTML = `<div><small>Savings</small><b class="t">${sav > 0 ? '' : ''}${fmt(sav)} bytes</b></div><div><small>Break-even</small><b>${be ? be + ' uses' : 'never'}</b></div>`;
    };
    draw();
  }

  /* ---------- Plate 3: LZ77 ---------- */
  function lz77(s, win = 32768, minl = 3, maxl = 258) {
    const out = []; let i = 0;
    while (i < s.length) {
      let bd = 0, bl = 0;
      for (let j = Math.max(0, i - win); j < i; j++) {
        let l = 0; while (l < maxl && i + l < s.length && s[j + l] === s[i + l]) l++;
        if (l > bl || (l === bl && l > 0 && i - j < bd)) { bl = l; bd = i - j; }
      }
      if (bl >= minl) { out.push({ m: 1, d: bd, l: bl, at: i }); i += bl; } else { out.push({ m: 0, c: s[i], at: i }); i++; }
    }
    return out;
  }
  function lzPlate(el, plate) {
    const P = [{ label: 'TO BE OR NOT TO BE' }, { label: 'the rain in spain falls mainly on the plain' }, { label: 'ABCABCABC' }, { label: 'blah blah blah blah!' }];
    el.innerHTML = `<div class="ctrls" id="lz-p"></div><input class="inp" id="lz-in" maxlength="80" spellcheck="false" autocomplete="off" aria-label="Text to encode">
      <div class="cells" id="lz-cells" style="margin-top:18px"></div><div class="say" id="lz-say" aria-live="polite"></div><div class="toks" id="lz-toks"></div><div class="readout" id="lz-read"></div>`;
    const inp = el.querySelector('#lz-in'); inp.value = P[0].label;
    const sg = seg(P, P[0].label, p => { inp.value = p.label; build(); });
    el.querySelector('#lz-p').appendChild(sg);
    let s = '', toks = [];
    const st = stepper(el, plate, k => paint(k));
    el.appendChild(el.querySelector('#lz-cells')); el.appendChild(el.querySelector('#lz-say')); el.appendChild(el.querySelector('#lz-toks')); el.appendChild(el.querySelector('#lz-read'));
    const tokTxt = t => t.m ? `(${t.d},${t.l})` : vis(t.c);
    function build() { s = inp.value; toks = lz77(s); el.querySelector('#lz-toks').innerHTML = toks.map((t, i) => `<span class="${t.m ? 'm' : ''}" data-i="${i}">${esc(tokTxt(t))}</span>`).join(''); st.reset(toks.length, 0); }
    function paint(k) {
      const cur = toks[k - 1], covered = k ? (cur.at + (cur.m ? cur.l : 1)) : 0;
      el.querySelector('#lz-cells').innerHTML = [...s].map((c, i) => {
        let cl = i < covered ? 'done' : '';
        if (cur) {
          if (i >= cur.at && i < covered) cl = cur.m ? 'cur' : 'lit';
          if (cur.m && i >= cur.at - cur.d && i < cur.at - cur.d + cur.l) cl += ' src';
        }
        return `<span class="${cl}">${esc(vis(c))}</span>`;
      }).join('');
      el.querySelectorAll('#lz-toks span').forEach((x, i) => { x.classList.toggle('on', i === k - 1); x.classList.toggle('fut', i >= k); });
      let say = 'Press <b>Next step</b> to emit the first token.';
      if (cur && !cur.m) say = `Literal <b>${esc(vis(cur.c))}</b>: no match of 3 or more characters starts here, so the character is stored as it is.`;
      if (cur && cur.m) {
        const txt = s.slice(cur.at, cur.at + cur.l);
        say = `Match <b>(${cur.d},${cur.l})</b>: step back ${cur.d} and copy ${cur.l} characters, “${esc(txt.replace(/ /g, '␣'))}”.`;
        if (cur.l > cur.d) say += ' The copy is longer than the distance, so it re-reads characters it has only just written: the overlap trick.';
      }
      if (k === toks.length && toks.length) say += ` <span style="color:var(--ink2)">Done: ${s.length} characters became ${toks.length} tokens.</span>`;
      el.querySelector('#lz-say').innerHTML = say;
      const lit = toks.slice(0, k).filter(t => !t.m).length, mat = k - lit;
      el.querySelector('#lz-read').innerHTML = `<div><small>Literals</small><b>${lit}</b></div><div><small>Matches</small><b class="t">${mat}</b></div><div><small>Characters covered</small><b>${covered} of ${s.length}</b></div>`;
    }
    inp.addEventListener('input', () => { sg.clear(); build(); });
    build();
  }

  /* ---------- Plate 4: Huffman ---------- */
  function huffSteps(text) {
    const order = [], cnt = {};
    for (const c of text) { if (!(c in cnt)) { cnt[c] = 0; order.push(c); } cnt[c]++; }
    let tie = 0;
    let heap = order.map(c => ({ f: cnt[c], tie: tie++, sym: c }));
    const cmp = (a, b) => a.f - b.f || a.tie - b.tie;
    const states = [{ forest: [...heap].sort(cmp), pair: null }];
    while (heap.length > 1) {
      heap.sort(cmp);
      const a = heap.shift(), b = heap.shift();
      states[states.length - 1].pair = [a, b];
      const n = { f: a.f + b.f, tie: tie++, l: a, r: b };
      heap.push(n);
      states.push({ forest: [...heap].sort(cmp), pair: null, made: n });
    }
    const codes = {};
    const walk = (n, p) => { if (n.sym !== undefined) { codes[n.sym] = p || '0'; return; } walk(n.l, p + '0'); walk(n.r, p + '1'); };
    walk(heap[0], '');
    return { states, codes, cnt, order };
  }
  function drawForest(forest, pair, made, final) {
    const SL = 48, DY = 62, R = 17;
    let slot = 0; const nodes = [], edges = [];
    const depth = n => n.sym !== undefined ? 0 : 1 + Math.max(depth(n.l), depth(n.r));
    const lay = (n, d) => {
      if (n.sym !== undefined) { n.x = slot++ * SL + SL / 2; }
      else { lay(n.l, d + 1); lay(n.r, d + 1); n.x = (n.l.x + n.r.x) / 2; edges.push([n, n.l, '0'], [n, n.r, '1']); }
      n.y = 34 + d * DY; nodes.push(n);
    };
    forest.forEach(t => { lay(t, 0); slot += 0.5; });
    const W = Math.max(slot * SL, 200), H = 34 + Math.max(...forest.map(depth)) * DY + 40;
    const hot = n => pair && (n === pair[0] || n === pair[1]);
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Huffman forest" style="font-family:var(--disp);display:block;margin:auto">`;
    for (const [p, c, b] of edges) {
      svg += `<line x1="${p.x}" y1="${p.y + R}" x2="${c.x}" y2="${c.y - (c.sym !== undefined ? 20 : R)}" stroke="var(--ink2)" stroke-width="1.4"/>`;
      if (final) { const mx = (p.x + c.x) / 2, my = (p.y + c.y) / 2; svg += `<text x="${mx + (b === '0' ? -9 : 9)}" y="${my}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--t-ink)">${b}</text>`; }
    }
    for (const n of nodes) {
      const h = hot(n), m = n === made;
      if (n.sym !== undefined) {
        svg += `<rect x="${n.x - 18}" y="${n.y - 20}" width="36" height="40" rx="7" fill="${h ? 'var(--t)' : 'var(--paper)'}" stroke="${h ? 'var(--t)' : 'var(--ink)'}" stroke-width="1.5"/>
          <text x="${n.x}" y="${n.y + 1}" text-anchor="middle" font-size="16" font-weight="600" fill="${h ? 'var(--t-on)' : 'var(--ink)'}">${esc(vis(n.sym))}</text>
          <text x="${n.x}" y="${n.y + 15}" text-anchor="middle" font-size="11" fill="${h ? 'var(--t-on)' : 'var(--ink2)'}">${n.f}</text>`;
      } else {
        svg += `<circle cx="${n.x}" cy="${n.y}" r="${R}" fill="${h ? 'var(--t)' : m ? 'var(--t-tint)' : 'var(--paper)'}" stroke="${h || m ? 'var(--t)' : 'var(--ink)'}" stroke-width="${m ? 2.5 : 1.5}"/>
          <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" font-size="13" font-weight="600" fill="${h ? 'var(--t-on)' : 'var(--ink)'}">${n.f}</text>`;
      }
    }
    return svg + '</svg>';
  }
  function huffPlate(el, plate) {
    const P = [{ label: 'ABRACADABRA' }, { label: 'MISSISSIPPI' }, { label: 'she sells sea shells' }, { label: 'TO BE OR NOT TO BE' }];
    el.innerHTML = `<div class="ctrls" id="hf-p"></div><input class="inp" id="hf-in" maxlength="60" spellcheck="false" autocomplete="off" aria-label="Text to code">`;
    const inp = el.querySelector('#hf-in'); inp.value = P[0].label;
    const sg = seg(P, P[0].label, p => { inp.value = p.label; build(); });
    el.querySelector('#hf-p').appendChild(sg);
    const st = stepper(el, plate, k => paint(k));
    el.insertAdjacentHTML('beforeend', `<div class="say" id="hf-say" aria-live="polite"></div><div class="svgwrap" id="hf-svg" style="margin:8px 0 4px"></div><div id="hf-out"></div>`);
    let H = null, text = '';
    function build() { text = inp.value; if (!text) { el.querySelector('#hf-svg').innerHTML = ''; el.querySelector('#hf-out').innerHTML = ''; el.querySelector('#hf-say').textContent = 'Type at least one character.'; return; } H = huffSteps(text); st.reset(H.states.length - 1, 0); }
    function paint(k) {
      if (!H) return;
      const S = H.states[k], last = k === H.states.length - 1;
      el.querySelector('#hf-svg').innerHTML = drawForest(S.forest, S.pair, S.made, last);
      const nm = n => n.sym !== undefined ? vis(n.sym) : 'a tree';
      el.querySelector('#hf-say').innerHTML = last
        ? (H.order.length === 1 ? 'Only one distinct symbol, so every symbol gets the 1-bit code <b>0</b>.' : `Done. Read each code from the root: left is <b>0</b>, right is <b>1</b>.`)
        : `The two lightest trees are <b>${esc(nm(S.pair[0]))} (${S.pair[0].f})</b> and <b>${esc(nm(S.pair[1]))} (${S.pair[1].f})</b>. Next step joins them into one tree weighing ${S.pair[0].f + S.pair[1].f}.`;
      const out = el.querySelector('#hf-out');
      if (!last) { out.innerHTML = ''; return; }
      const N = text.length, k2 = H.order.length;
      const bits = H.order.reduce((a, c) => a + H.cnt[c] * H.codes[c].length, 0);
      const ent = -H.order.reduce((a, c) => a + H.cnt[c] / N * log2(H.cnt[c] / N), 0);
      const fixed = Math.max(1, Math.ceil(log2(k2)));
      const rows = [...H.order].sort((a, b) => H.codes[a].length - H.codes[b].length || H.cnt[b] - H.cnt[a]);
      const stream = [...text].slice(0, 48).map((c, i) => `<span style="padding:2px 1px;border-radius:3px;background:${i % 2 ? 'var(--t-tint)' : 'transparent'}">${H.codes[c]}</span>`).join('');
      out.innerHTML = `<div class="split" style="margin-top:12px"><div class="tw" style="margin:0"><table><thead><tr><th>Symbol</th><th class="num">Count</th><th>Code</th><th class="num">Bits</th></tr></thead><tbody>
        ${rows.map(c => `<tr><td><b>${esc(vis(c))}</b></td><td class="num">${H.cnt[c]}</td><td><code>${H.codes[c]}</code></td><td class="num">${H.cnt[c] * H.codes[c].length}</td></tr>`).join('')}
        <tr><td><b>Total</b></td><td class="num">${N}</td><td></td><td class="num"><b>${bits}</b></td></tr></tbody></table></div>
        <div><div class="bars">${[['ASCII', N * 8], [`Fixed ${fixed}-bit`, N * fixed], ['Huffman', bits, 1], ['Entropy floor', N * ent]].map(([l, x, hi]) => `<div class="r${hi ? ' hi' : ''}"><span>${l}</span><span class="tr"><i style="width:${100 * x / (N * 8)}%"></i></span><span class="v">${x % 1 ? x.toFixed(1) : x} bits</span></div>`).join('')}</div>
        <div class="hint" style="margin-top:14px">The message as bits${N > 48 ? ', first 48 symbols' : ''}:</div><div style="font-family:var(--mono);font-size:14px;overflow-wrap:anywhere;margin-top:4px;line-height:1.9">${stream}</div></div></div>`;
    }
    inp.addEventListener('input', () => { sg.clear(); build(); });
    build();
  }

  /* ---------- Plate 5: ZIP ---------- */
  function zip(el) {
    const SEG = [
      { n: 'Local header 1', a: 0, b: 47, k: 'h', d: 'Starts with the signature PK\\x03\\x04, then the version, flags, method 8 (DEFLATE), timestamp, CRC-32 5877d6c8, compressed size 5,276 and original size 14,240. The last 17 bytes are the name notes/lecture.txt.' },
      { n: 'Data 1', a: 47, b: 5323, k: 'd', d: '5,276 bytes of DEFLATE: LZ77 literals and matches, packed with Huffman codes. Decompresses to the 14,240-byte file.' },
      { n: 'Local header 2', a: 5323, b: 5375, k: 'h', d: 'The same 30-byte header for the second file, plus its 22-byte name notes/lecture_copy.txt.' },
      { n: 'Data 2', a: 5375, b: 10651, k: 'd', d: 'Another 5,276 bytes, identical to Data 1. ZIP compresses each file on its own, so the copy cannot point back at the first file.' },
      { n: 'Central directory', a: 10651, b: 10782, k: 'c', d: 'One entry per file: a 63-byte entry for lecture.txt and a 68-byte one for lecture_copy.txt. Each repeats the name, sizes and CRC-32, and adds the offset of the file\'s local header (0 and 5,323).' },
      { n: 'End record', a: 10782, b: 10804, k: 'e', d: 'The final 22 bytes. They say how many entries there are and that the central directory starts at byte 10,651. Unzip tools read this first.' }
    ];
    const tot = 10804, w = SEG.map(s => Math.max((s.b - s.a) / tot, .1)), ws = w.reduce((a, b) => a + b, 0);
    const fill = k => k === 'd' ? 'var(--t)' : k === 'h' ? 'var(--paper)' : 'var(--t-tint)';
    const ink = k => k === 'd' ? 'var(--t-on)' : 'var(--ink)';
    el.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-family:var(--disp);font-size:14px;margin-bottom:18px">
        ${['Original file', 'LZ77: repeats become (length, distance)', 'Huffman: short codes for common tokens', 'One data part per file'].map((x, i) => `<span class="chip" style="${i === 3 ? 'background:var(--t);color:var(--t-on)' : ''}">${x}</span>${i < 3 ? '<svg width="18" height="18" aria-hidden="true" style="color:var(--ink2)"><use href="#i-arrow"/></svg>' : ''}`).join('')}</div>
      <div role="listbox" aria-label="Parts of the ZIP file" id="zp-bar" style="display:flex;gap:3px;height:76px"></div>
      <div style="display:flex;justify-content:space-between;font-family:var(--mono);font-size:12px;color:var(--ink2);margin-top:6px"><span>byte 0</span><span>byte 10,804</span></div>
      <div class="ctrls" style="margin:16px 0 0"><button type="button" class="pbtn go" id="zp-read">Show how unzip reads it</button></div>
      <div class="say" id="zp-say" aria-live="polite"></div>`;
    const bar = el.querySelector('#zp-bar'), say = el.querySelector('#zp-say');
    bar.innerHTML = SEG.map((s, i) => `<button type="button" role="option" data-i="${i}" style="flex:${w[i] / ws} 1 0;border:1.5px solid var(--ink);border-radius:8px;background:${fill(s.k)};color:${ink(s.k)};font:600 13px/1.2 var(--disp);padding:6px;cursor:pointer;text-align:left;display:flex;align-items:flex-end;transition:transform .25s var(--ease),box-shadow .25s">${s.n}</button>`).join('');
    const pick = i => {
      bar.querySelectorAll('button').forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.style.boxShadow = i === j ? '0 0 0 3px var(--paper),0 0 0 5.5px var(--ink)' : 'none'; });
      const s = SEG[i]; say.innerHTML = `<b>${s.n}</b> · bytes ${fmt(s.a)} to ${fmt(s.b - 1)} (${fmt(s.b - s.a)} bytes). ${esc(s.d)}`;
    };
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { clearTimeout(tm); pick(+b.dataset.i); } });
    let tm;
    const order = [[5, 'First, jump to the end and read the end record.'], [4, 'It points to the central directory, the list of every file.'], [2, 'To extract lecture_copy.txt, follow its offset (5,323) to its local header…'], [3, '…and inflate its data. The other file is never read.']];
    el.querySelector('#zp-read').addEventListener('click', () => {
      clearTimeout(tm); let j = 0;
      const step = () => { const [i, t] = order[j]; pick(i); say.innerHTML = `<b>${j + 1} of 4.</b> ${t}`; if (++j < order.length) tm = setTimeout(step, 1700); };
      step();
    });
    stops.push(() => clearTimeout(tm));
    pick(1);
  }

  /* ---------- Plate 6: pigeonhole ---------- */
  function pigeon(el) {
    el.innerHTML = `<div class="ctrls"><label for="pg-n">File length</label><input type="range" id="pg-n" min="1" max="8" value="3"><b id="pg-v" style="font-family:var(--disp);font-size:18px"></b></div>
      <div class="split"><div><div class="hint" id="pg-l1" style="margin:0 0 8px"></div><div id="pg-a" style="display:flex;flex-wrap:wrap;gap:4px"></div></div>
      <div><div class="hint" id="pg-l2" style="margin:0 0 8px"></div><div id="pg-b" style="display:flex;flex-wrap:wrap;gap:4px"></div></div></div><div class="readout" id="pg-r"></div>`;
    const r = el.querySelector('#pg-n');
    const draw = () => {
      const n = +r.value, N = 2 ** n, small = n <= 4;
      el.querySelector('#pg-v').textContent = `${n} bit${n > 1 ? 's' : ''}`;
      const box = (txt, st) => small ? `<span style="font:500 12px var(--mono);padding:5px 7px;border-radius:5px;${st}">${txt === '' ? 'empty' : txt}</span>` : `<span style="width:12px;height:12px;border-radius:3px;${st}"></span>`;
      const ins = Array.from({ length: N }, (_, i) => i.toString(2).padStart(n, '0'));
      const outs = []; for (let L = 0; L < n; L++) for (let i = 0; i < 2 ** L; i++) outs.push(L ? i.toString(2).padStart(L, '0') : '');
      el.querySelector('#pg-a').innerHTML = ins.map((t, i) => box(t, i === N - 1 ? 'background:var(--paper);outline:2.5px solid var(--t);color:var(--t-ink)' : 'background:var(--ink);color:var(--paper)')).join('');
      el.querySelector('#pg-b').innerHTML = outs.map(t => box(t, 'background:var(--t);color:var(--t-on)')).join('');
      el.querySelector('#pg-l1').textContent = `Files of exactly ${n} bits: ${fmt(N)}`;
      el.querySelector('#pg-l2').textContent = `All shorter files, including the empty one: ${fmt(N - 1)}`;
      el.querySelector('#pg-r').innerHTML = `<div><small>Inputs</small><b>${fmt(N)}</b></div><div><small>Shorter outputs</small><b>${fmt(N - 1)}</b></div><div><small>Left with nowhere to go</small><b class="t">1</b></div>`;
    };
    r.addEventListener('input', draw); draw();
  }

  /* ---------- Plate 7: entropy ---------- */
  function entropy(el) {
    const rnd = () => Array.from({ length: 280 }, () => 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]).join('');
    const P = [
      { label: 'English', v: 'Compression doesn\'t shrink information. It finds a shorter way to describe the same information, and it only works when the data has patterns to exploit. Everything in this lecture follows from that one idea.' },
      { label: 'Repeated sentence', v: 'Compression is about finding patterns. '.repeat(6).trim() },
      { label: 'Random letters', v: null },
      { label: 'One letter', v: 'A'.repeat(60) }
    ];
    el.innerHTML = `<div class="ctrls"></div><textarea class="inp" id="en-in" rows="4" spellcheck="false" style="font-family:var(--read);resize:vertical" aria-label="Text to measure"></textarea>
      <div class="split" style="margin-top:18px"><div><div class="hint" style="margin:0 0 8px">Bits per character</div><div class="bars" id="en-bars"></div><div class="readout" id="en-r"></div></div>
      <div><div class="hint" style="margin:0 0 8px">Most common characters</div><div class="bars" id="en-hist"></div></div></div>`;
    const ta = el.querySelector('#en-in'); ta.value = P[0].v;
    const sg = seg(P, 'English', p => { ta.value = p.v ?? rnd(); draw(); });
    el.querySelector('.ctrls').appendChild(sg);
    const draw = () => {
      const t = ta.value, N = t.length;
      if (!N) { el.querySelector('#en-bars').innerHTML = ''; el.querySelector('#en-hist').innerHTML = ''; el.querySelector('#en-r').innerHTML = '<div><small>Type something</small><b>…</b></div>'; return; }
      const cnt = {}; for (const c of t) cnt[c] = (cnt[c] || 0) + 1;
      const ks = Object.keys(cnt), H = -ks.reduce((a, c) => a + cnt[c] / N * log2(cnt[c] / N), 0);
      const hc = huffSteps(t), hb = ks.reduce((a, c) => a + cnt[c] * hc.codes[c].length, 0) / N;
      const fixed = Math.max(1, Math.ceil(log2(ks.length)));
      el.querySelector('#en-bars').innerHTML = [['ASCII', 8], [`Fixed ${fixed}-bit code`, fixed], ['Huffman', hb], ['Entropy', H, 1]].map(([l, x, hi]) => `<div class="r${hi ? ' hi' : ''}"><span>${l}</span><span class="tr"><i style="width:${100 * x / 8}%"></i></span><span class="v">${x.toFixed(2)}</span></div>`).join('');
      el.querySelector('#en-r').innerHTML = `<div><small>Characters</small><b>${fmt(N)}</b></div><div><small>Distinct</small><b>${ks.length}</b></div><div><small>Floor for this model</small><b class="t">${fmt(Math.ceil(N * H / 8))} bytes</b></div>`;
      const top = ks.sort((a, b) => cnt[b] - cnt[a]).slice(0, 8), mx = cnt[top[0]];
      el.querySelector('#en-hist').innerHTML = top.map(c => `<div class="r"><span style="font-family:var(--mono)">${esc(c === ' ' ? 'space' : vis(c))}</span><span class="tr"><i style="width:${100 * cnt[c] / mx}%;background:var(--ink2)"></i></span><span class="v">${cnt[c]}</span></div>`).join('');
    };
    ta.addEventListener('input', () => { sg.clear(); draw(); });
    draw();
  }

  /* ---------- Plate 8: experiment ---------- */
  function exp(el) {
    const D = [
      ['One sentence repeated 2,000 times', '78,000 B', [0.4, 0.2, 0.2]],
      ['English text (the transcript)', '14,240 B', [37.1, 34.1, 36.3]],
      ['The transcript after zlib, compressed again', '5,282 B', [100.2, 109.2, 101.2]],
      ['100 KB of random bytes', '100,000 B', [100.0, 100.8, 100.1]]
    ], T = ['zlib -9 (DEFLATE)', 'bzip2 -9', 'xz -9 (LZMA)'], MAX = 115;
    el.innerHTML = D.map(([n, o, v]) => `<div style="margin-bottom:20px"><div style="display:flex;justify-content:space-between;gap:12px;font-family:var(--disp);margin-bottom:8px"><b style="font-weight:600">${n}</b><span style="color:var(--ink2);font-size:14px;white-space:nowrap">original ${o}</span></div>
      <div class="bars">${v.map((x, i) => `<div class="r${x > 100 ? ' hi' : ''}"><span>${T[i]}</span><span class="tr" style="position:relative"><i style="width:${Math.max(x / MAX * 100, .6)}%"></i><b style="position:absolute;left:${100 / MAX * 100}%;top:-3px;bottom:-3px;width:2px;background:var(--ink)"></b></span><span class="v">${x.toFixed(1)}%</span></div>`).join('')}</div></div>`).join('')
      + `<div class="hint">The black tick on each bar is 100%, the original size.</div>`;
  }

  /* ---------- Plate 9: 3D JPEG block ---------- */
  const QT = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
  const ZZ = [0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63];
  const C = u => u ? 1 : Math.SQRT1_2;
  function dct(f) { const F = []; for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) { let s = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) s += (f[y * 8 + x] - 128) * Math.cos((2 * x + 1) * u * Math.PI / 16) * Math.cos((2 * y + 1) * v * Math.PI / 16); F[v * 8 + u] = s * C(u) * C(v) / 4; } return F; }
  function idct(F) { const f = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { let s = 0; for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) s += C(u) * C(v) * F[v * 8 + u] * Math.cos((2 * x + 1) * u * Math.PI / 16) * Math.cos((2 * y + 1) * v * Math.PI / 16); f[y * 8 + x] = Math.max(0, Math.min(255, Math.round(s / 4 + 128))); } return f; }
  const BLOCKS = {
    'Soft gradient': (x, y) => 70 + 14 * x + 7 * y,
    'Sharp edge': (x, y) => (x + 0.6 * y > 5 ? 205 : 55),
    'Fine checker': (x, y) => ((x + y) % 2 ? 190 : 70) + 3 * x
  };
  function jpeg(el, plate) {
    el.innerHTML = `<div class="ctrls"><span id="jp-b"></span><label for="jp-q">Quality</label><input type="range" id="jp-q" min="1" max="100" value="50"><b id="jp-qv" style="font-family:var(--disp);font-size:18px;min-width:2ch"></b></div>
      <div class="split" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)">
        <div id="jp-3d" style="position:relative;aspect-ratio:4/3;border-radius:12px;background:var(--wash);overflow:hidden;touch-action:pan-y;cursor:grab"><span class="hint" style="position:absolute;left:14px;top:10px;margin:0">Loading the 3D view…</span></div>
        <div><div style="display:flex;gap:16px;flex-wrap:wrap;font-family:var(--disp);font-size:14px;color:var(--ink2)">
          <figure style="margin:0"><canvas id="jp-o" width="8" height="8" style="width:120px;height:120px;image-rendering:pixelated;border-radius:6px;display:block"></canvas><figcaption>Original block</figcaption></figure>
          <figure style="margin:0"><canvas id="jp-r" width="8" height="8" style="width:120px;height:120px;image-rendering:pixelated;border-radius:6px;display:block"></canvas><figcaption>After quantising</figcaption></figure></div>
          <div class="readout" id="jp-read"></div>
          <div class="hint" style="margin-top:14px">Zigzag order, as JPEG stores it:</div><div id="jp-zz" style="font-family:var(--mono);font-size:13px;line-height:1.7;overflow-wrap:anywhere;margin-top:4px"></div></div></div>`;
    let name = 'Soft gradient', q = 50, F0 = [], Fq = [], api = null;
    const sg = seg(Object.keys(BLOCKS).map(label => ({ label })), name, p => { name = p.label; calc(); });
    el.querySelector('#jp-b').appendChild(sg);
    const qr = el.querySelector('#jp-q');
    qr.addEventListener('input', () => { q = +qr.value; calc(); });
    const paintCanvas = (cv, px) => { const c = cv.getContext('2d'), im = c.createImageData(8, 8); px.forEach((v, i) => { im.data.set([v, v, v, 255], i * 4); }); c.putImageData(im, 0, 0); };
    function calc() {
      el.querySelector('#jp-qv').textContent = q;
      const f = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) f.push(Math.round(BLOCKS[name](x, y)));
      F0 = dct(f);
      const S = q < 50 ? 5000 / q : 200 - 2 * q, Qs = QT.map(v => Math.max(1, Math.floor((v * S + 50) / 100)));
      const Z = F0.map((v, i) => Math.round(v / Qs[i])); Fq = Z.map((v, i) => v * Qs[i]);
      const rec = idct(Fq), nz = Z.filter(v => v).length;
      let lastNZ = -1; ZZ.forEach((p, i) => { if (Z[p]) lastNZ = i; });
      const err = Math.max(...rec.map((v, i) => Math.abs(v - f[i])));
      paintCanvas(el.querySelector('#jp-o'), f); paintCanvas(el.querySelector('#jp-r'), rec);
      el.querySelector('#jp-read').innerHTML = `<div><small>Coefficients kept</small><b class="t">${nz} of 64</b></div><div><small>Zeros after the last one</small><b>${63 - lastNZ}</b></div><div><small>Worst pixel error</small><b>${err}</b></div>`;
      el.querySelector('#jp-zz').innerHTML = ZZ.slice(0, lastNZ + 1).map(p => `<span style="${Z[p] ? '' : 'color:var(--ink2)'}">${Z[p]}</span>`).join(' ') + ` <b style="background:var(--t);color:var(--t-on);padding:1px 6px;border-radius:4px;font-family:var(--disp);white-space:nowrap">end of block</b>`;
      api?.update(F0, Fq);
    }
    calc();
    // the 3D view loads only when the plate comes near the screen
    const box = el.querySelector('#jp-3d');
    const near = new IntersectionObserver(es => { if (es[0].isIntersecting) { near.disconnect(); start3d(); } }, { rootMargin: '400px' });
    near.observe(box); stops.push(() => near.disconnect());
    function fallback(msg) {
      box.style.cursor = 'default';
      box.innerHTML = `<div id="jp-2d" style="position:absolute;inset:16px 16px 34px;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);gap:4px"></div><span class="hint" style="position:absolute;left:14px;bottom:6px;margin:0">${msg}</span>`;
      api = { update(a, b) { const m = Math.max(...a.map(Math.abs)); box.querySelector('#jp-2d').innerHTML = b.map((v, i) => `<span style="border-radius:4px;background:${v ? 'var(--t)' : 'var(--rule)'};opacity:${v ? .25 + .75 * Math.sqrt(Math.abs(v) / m) : 1}"></span>`).join(''); } };
      api.update(F0, Fq);
    }
    function start3d() {
      const go = () => { try { build3d(); } catch (e) { console.error('3d', e); fallback('Flat view: this browser could not start 3D.'); } };
      if (window.THREE) return go();
      const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
      s.onload = go; s.onerror = () => fallback('Flat view: the 3D library could not load.'); document.head.appendChild(s);
    }
    function build3d() {
      const T = window.THREE, W = () => box.clientWidth, H = () => box.clientHeight;
      const r = new T.WebGLRenderer({ antialias: true, alpha: true });
      r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.innerHTML = ''; box.appendChild(r.domElement);
      const sc = new T.Scene(), cam = new T.PerspectiveCamera(36, W() / H(), .1, 100);
      cam.position.set(0, 10.5, 15.5); cam.lookAt(0, 1.3, 0);
      sc.add(new T.AmbientLight(0xffffff, .62)); const dl = new T.DirectionalLight(0xffffff, .75); dl.position.set(5, 12, 7); sc.add(dl);
      const g = new T.Group(); sc.add(g);
      const tc = new T.Color(resolve(box, '--t')), ink = new T.Color(resolve(box, '--ink')), rule = new T.Color(resolve(box, '--rule'));
      const base = new T.Mesh(new T.BoxGeometry(8.6, .12, 8.6), new T.MeshLambertMaterial({ color: rule })); base.position.y = -.06; g.add(base);
      const bars = [], ghosts = [];
      for (let i = 0; i < 64; i++) {
        const u = i % 8, v = Math.floor(i / 8), x = (u - 3.5) * 1.02, z = (v - 3.5) * 1.02;
        const m = new T.Mesh(new T.BoxGeometry(.78, 1, .78), new T.MeshLambertMaterial({ color: tc })); m.position.set(x, 0, z); g.add(m); bars.push(m);
        const gm = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.8, 1, .8)), new T.LineBasicMaterial({ color: ink, transparent: true, opacity: .4 })); gm.position.set(x, 0, z); g.add(gm); ghosts.push(gm);
      }
      const target = new Array(64).fill(0.02), cur = new Array(64).fill(0.02), gt = new Array(64).fill(0.02);
      let rotY = -0.55, rotX = 0, drag = null, auto = !reduce.matches, visible = true, raf = 0, idle = 0;
      api = {
        update(a, b) {
          const mx = Math.sqrt(Math.max(...a.map(Math.abs))) || 1;
          for (let i = 0; i < 64; i++) { gt[i] = Math.max(.02, 3.6 * Math.sqrt(Math.abs(a[i])) / mx); target[i] = b[i] ? Math.max(.06, 3.6 * Math.sqrt(Math.abs(b[i])) / mx) : 0.02; bars[i].material.color.copy(b[i] ? tc : rule); }
          kick();
        }
      };
      api.update(F0, Fq);
      function kick() { if (!raf && visible) raf = requestAnimationFrame(frame); }
      function frame() {
        raf = 0; let moving = false;
        for (let i = 0; i < 64; i++) {
          const d = target[i] - cur[i]; if (Math.abs(d) > .002) { cur[i] += reduce.matches ? d : d * .16; moving = true; } else cur[i] = target[i];
          bars[i].scale.y = cur[i]; bars[i].position.y = cur[i] / 2; ghosts[i].scale.y = gt[i]; ghosts[i].position.y = gt[i] / 2;
        }
        if (auto && !drag) { rotY += .0028; moving = true; }
        g.rotation.y = rotY; g.rotation.x = rotX;
        r.render(sc, cam);
        if (moving && visible) raf = requestAnimationFrame(frame);
      }
      const cv = r.domElement; cv.style.touchAction = 'pan-y';
      cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ry: rotY, rx: rotX }; cv.setPointerCapture(e.pointerId); box.style.cursor = 'grabbing'; auto = false; clearTimeout(idle); });
      cv.addEventListener('pointermove', e => { if (!drag) return; rotY = drag.ry + (e.clientX - drag.x) * .008; rotX = Math.max(-.35, Math.min(.5, drag.rx + (e.clientY - drag.y) * .004)); kick(); });
      const up = () => { if (!drag) return; drag = null; box.style.cursor = 'grab'; if (!reduce.matches) idle = setTimeout(() => { auto = true; kick(); }, 4000); };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      const ro = new ResizeObserver(() => { r.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); kick(); }); ro.observe(box);
      const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }); io.observe(box);
      box.insertAdjacentHTML('beforeend', `<span class="hint" style="position:absolute;left:14px;bottom:8px;margin:0;pointer-events:none">Wireframe: before quantising · solid: what survives</span>`);
      stops.push(() => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); clearTimeout(idle); r.dispose(); });
      kick();
    }
  }

  /* ---------- Plate 10: benchmark ---------- */
  function bench(el) {
    const D = [['LZ4', 20.7, 770, 1158], ['gzip -1', 13.5, 306, 805], ['zstd -3 (its default)', 12.2, 328, 889], ['gzip -6 (its default)', 10.6, 130, 968], ['gzip -9', 10.5, 53, 1095], ['Brotli -5', 10.1, 48, 568], ['zstd -19', 8.1, 1.3, 1008], ['Brotli -11', 7.8, 0.4, 593], ['xz -6 (LZMA)', 7.7, 2.1, 150], ['bzip2 -9', 6.4, 7.0, 25]];
    const cols = [['Codec and level', 0], ['Compressed size', 1], ['Compress speed', 2], ['Decompress speed', 3]];
    let sort = 1, dir = -1;
    const lg = v => (Math.log10(v) + 1) / (Math.log10(2000) + 1) * 100;
    const cell = (v, c) => c === 1 ? `<span style="display:flex;align-items:center;gap:10px"><span class="tr" style="flex:1;height:16px;background:var(--wash);border-radius:4px;overflow:hidden;min-width:60px"><i style="display:block;height:100%;width:${v / 22 * 100}%;background:var(--t)"></i></span><b style="min-width:3.2em;text-align:right">${v}%</b></span>`
      : `<span style="display:flex;align-items:center;gap:10px"><span class="tr" style="flex:1;height:16px;background:var(--wash);border-radius:4px;overflow:hidden;min-width:60px"><i style="display:block;height:100%;width:${lg(v)}%;background:var(--ink)"></i></span><b style="min-width:5.6em;text-align:right">${v < 10 ? v.toFixed(1) : fmt(v)} MB/s</b></span>`;
    const draw = () => {
      const rows = [...D].sort((a, b) => sort ? (a[sort] - b[sort]) * dir : 0);
      el.innerHTML = `<div class="tw" style="margin:0"><table style="min-width:640px"><thead><tr>${cols.map(([l, c]) => `<th aria-sort="${c === sort ? (dir > 0 ? 'ascending' : 'descending') : 'none'}" style="${c ? 'width:27%' : ''}"><button type="button" data-c="${c}" style="all:unset;cursor:pointer;display:inline-flex;gap:6px;align-items:center;min-height:32px">${l}${c === sort ? (dir > 0 ? ' ↑' : ' ↓') : ''}</button></th>`).join('')}</tr></thead>
        <tbody>${rows.map(r => `<tr><td><b style="font-weight:600">${r[0]}</b></td><td>${cell(r[1], 1)}</td><td>${cell(r[2], 2)}</td><td>${cell(r[3], 3)}</td></tr>`).join('')}</tbody></table></div>`;
      el.querySelectorAll('th button').forEach(b => b.addEventListener('click', () => { const c = +b.dataset.c; if (c === sort) dir = -dir; else { sort = c; dir = c === 1 ? -1 : -1; } draw(); el.querySelector(`th button[data-c="${c}"]`).focus(); }));
    };
    draw();
  }

  /* ---------- Plate 11: arithmetic coding ---------- */
  function arith(el) {
    const SY = ['A', 'B', 'R', 'C', 'D'], PR = { A: 5 / 11, B: 2 / 11, R: 2 / 11, C: 1 / 11, D: 1 / 11 }, HC = { A: 1, B: 3, R: 3, C: 3, D: 3 };
    const P = [{ label: 'ABRA' }, { label: 'CAD' }, { label: 'AAAA' }, { label: 'DDD' }];
    el.innerHTML = `<div class="ctrls"></div><input class="inp" id="ar-in" maxlength="8" spellcheck="false" autocomplete="off" aria-label="Word made of A, B, C, D and R" style="text-transform:uppercase;max-width:280px"><div id="ar-rows" style="margin-top:18px"></div><div class="readout" id="ar-r"></div>`;
    const inp = el.querySelector('#ar-in'); inp.value = 'ABRA';
    const sg = seg(P, 'ABRA', p => { inp.value = p.label; draw(); });
    el.querySelector('.ctrls').appendChild(sg);
    const draw = () => {
      const w = inp.value.toUpperCase().replace(/[^ABRCD]/g, '');
      let lo = 0, hi = 1, html = '', bits = 0;
      [...w].forEach((ch, k) => {
        let a = 0; const sl = SY.map(s => { const r = [s, a, a + PR[s]]; a += PR[s]; return r; });
        const [, x1, x2] = sl.find(s => s[0] === ch), wdt = hi - lo;
        bits += -log2(PR[ch]);
        html += `<div style="display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:14px;align-items:center;animation:arrive .45s ${k * 80}ms var(--ease) both">
          <div><div style="display:flex;height:38px;border-radius:6px;overflow:hidden;border:1.5px solid var(--ink)">${sl.map(([s, p1, p2]) => `<span style="flex:${p2 - p1} 1 0;display:grid;place-items:center;font:600 14px var(--disp);border-left:1px solid var(--rule);background:${s === ch ? 'var(--t)' : 'var(--paper)'};color:${s === ch ? 'var(--t-on)' : 'var(--ink2)'}">${s}</span>`).join('')}</div>
          ${k < w.length - 1 ? `<svg viewBox="0 0 100 18" preserveAspectRatio="none" style="display:block;width:100%;height:18px" aria-hidden="true"><polygon points="${x1 * 100},0 ${x2 * 100},0 100,18 0,18" fill="var(--t)" fill-opacity=".22"/></svg>` : '<div style="height:8px"></div>'}</div>
          <div style="font-family:var(--disp);font-size:14px;color:var(--ink2);line-height:1.3">${ch} costs <b style="color:var(--ink)">${(-log2(PR[ch])).toFixed(2)} bits</b><br>width now ${(wdt * PR[ch]).toPrecision(3)}</div></div>`;
        const nlo = lo + wdt * x1; hi = lo + wdt * x2; lo = nlo;
      });
      el.querySelector('#ar-rows').innerHTML = html || '<p class="hint">Type a word using A, B, C, D and R.</p>';
      const hb = [...w].reduce((a, c) => a + HC[c], 0);
      el.querySelector('#ar-r').innerHTML = w ? `<div><small>Final interval</small><b style="font-size:17px">[${lo.toFixed(6)}, ${hi.toFixed(6)})</b></div><div><small>Arithmetic coding</small><b class="t">${bits.toFixed(2)} bits</b></div><div><small>Huffman (Plate 4 codes)</small><b>${hb} bits</b></div><div><small>ASCII</small><b>${w.length * 8} bits</b></div>` : '';
    };
    inp.addEventListener('input', () => { sg.clear(); draw(); });
    draw();
  }

  /* ---------- context-order bars ---------- */
  function ctx(el) {
    const D = [['None (order 0)', 4.41, 55.2], ['Previous 1 character', 3.73, 46.7], ['Previous 2 characters', 3.74, 46.8], ['Previous 3 characters', 4.24, 53.0], ['Previous 4 characters', 4.75, 59.4]];
    el.innerHTML = D.map(([l, b, p], i) => `<div class="r${i === 1 ? ' hi' : ''}"><span>${l}</span><span class="tr"><i style="width:${p / 60 * 100}%"></i></span><span class="v" style="width:auto">${p}%</span></div>`).join('')
      + `<div class="hint">Size versus the original. Bits per character, in the same order: ${D.map(d => d[1]).join(', ')}.</div>`;
  }

  function checks(root) {
    const K = 'shelfmark-checks-compression'; let s = {};
    try { s = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) {}
    root.querySelectorAll('[data-keep]').forEach(c => { c.checked = !!s[c.dataset.keep]; c.addEventListener('change', () => { s[c.dataset.keep] = c.checked; try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {} }); });
  }

  const PL = { squeeze, rle, dict, lz77: lzPlate, huff: huffPlate, zip, pigeon, entropy, exp, jpeg, bench, arith, ctx };
  function init(root) {
    stops.forEach(f => f()); stops = [];
    root.querySelectorAll('[data-plate]').forEach(el => {
      const f = PL[el.dataset.plate], plate = el.closest('.plate') || el;
      if (!f) return;
      try { f(el, plate); } catch (e) { console.error('plate', el.dataset.plate, e); el.innerHTML = '<p class="hint">This plate could not start in this browser.</p>'; }
    });
    checks(root);
  }
  return { init, stop() { stops.forEach(f => f()); stops = []; } };
})();
