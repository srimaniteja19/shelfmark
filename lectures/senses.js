window.SM_PLATES = (() => {
  const { esc, fmt, rng, gauss, clamp, seg, bars, readout, slider, col, canvas } = SMK;
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  /* ---------- diffusion on 2D points with the exact score of a Gaussian mixture ---------- */
  const CENT = (() => { const c = []; for (let i = 0; i < 64; i++) { const t = i / 64 * 2 * Math.PI, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); c.push([x / 18, y / 18 + .1]); } return c; })();
  const S2 = .03 * .03;
  function score(x, y, sig) {
    const v = S2 + sig * sig; let mx = -Infinity; const lw = CENT.map(([a, b]) => { const l = -((x - a) ** 2 + (y - b) ** 2) / (2 * v); if (l > mx) mx = l; return l; });
    let z = 0, gx = 0, gy = 0; lw.forEach((l, k) => { const w = Math.exp(l - mx); z += w; gx += w * (CENT[k][0] - x); gy += w * (CENT[k][1] - y); });
    return [gx / z / v, gy / z / v];
  }
  function sampler(n, steps, seed, stochastic) {
    const r = rng(seed), smax = 2.5, smin = .02, sig = Array.from({ length: steps + 1 }, (_, i) => smax * (smin / smax) ** (i / steps)).concat(0);
    let P = Array.from({ length: n }, () => [gauss(r) * smax, gauss(r) * smax]); const frames = [P.map(p => [...p])];
    for (let i = 0; i <= steps; i++) {
      const s = sig[i], sn = sig[i + 1];
      P = P.map(([x, y]) => { const [gx, gy] = score(x, y, s); if (stochastic && sn > 0) { const nx = x + (s * s - sn * sn) * gx, ny = y + (s * s - sn * sn) * gy, a = Math.sqrt(Math.max(0, sn * sn * (s * s - sn * sn) / (s * s))); return [nx + gauss(r) * a * .9, ny + gauss(r) * a * .9]; } return [x + (s - sn) * s * gx, y + (s - sn) * s * gy]; });
      frames.push(P.map(p => [...p]));
    }
    return { frames, sig };
  }
  function drawPts(cv, P, A, K, show) {
    const { x, w, h } = cv; x.clearRect(0, 0, w, h);
    if (show) { x.fillStyle = 'rgba(128,128,128,.25)'; CENT.forEach(([a, b]) => { x.beginPath(); x.arc(w / 2 + a * w / 3, h / 2 - b * h / 3, 3, 0, 7); x.fill(); }); }
    P.forEach(([a, b]) => { const px = w / 2 + a * w / 3, py = h / 2 - b * h / 3; if (px < -5 || px > w + 5 || py < -5 || py > h + 5) return; x.beginPath(); x.arc(px, py, 2.6, 0, 7); x.fillStyle = rgba(A, .95); x.fill(); x.lineWidth = .8; x.strokeStyle = rgba(K, .9); x.stroke(); });
  }

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    el.innerHTML = `<div id="sc-c"></div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:12px"><span class="lbl" id="sc-l"></span><button type="button" class="pbtn" id="sc-go">Denoise again</button></div>`;
    const cv = canvas(el.querySelector('#sc-c'), 400, 300, 'Points denoising into a heart shape'), A = col(el, '--t'), K = col(el, '--ink');
    let tm, seed = 3;
    function run() { T.clear(tm); const { frames, sig } = sampler(260, 40, seed++, false); let i = 0; tm = T.every(() => { drawPts(cv, frames[i], A, K); el.querySelector('#sc-l').textContent = i < frames.length - 1 ? `Noise level ${sig[Math.min(i, sig.length - 1)].toFixed(2)}` : 'Done: pure noise became the shape'; if (++i >= frames.length) T.clear(tm); }, 70); }
    el.querySelector('#sc-go').addEventListener('click', run); run();
  }

  /* ---------- Plate 1: convolution ---------- */
  function conv(el) {
    const N = 32, img = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => { let v = .08; if ((x - 10) ** 2 + (y - 11) ** 2 < 42) v = .95; if (x >= 18 && x <= 28 && y >= 17 && y <= 27) v = .7; if (Math.abs(x - y) < 1 && x > 2 && x < 14 && y > 18) v = 1; if (y > 18 && Math.abs(x - (34 - y)) < 1 && y < 31 && x < 15) v = 1; return v; }));
    const KS = { 'Vertical edges': [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], 'Horizontal edges': [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], 'Blur': [[1, 2, 1], [2, 4, 2], [1, 2, 1]].map(r => r.map(v => v / 16)), 'Sharpen': [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] };
    let kn = 'Vertical edges', pos = [10, 6];
    el.innerHTML = `<div class="ctrls" id="cv-k"></div><div class="split"><div><div class="lbl" style="margin-bottom:6px">Input pixels</div><div id="cv-i"></div></div><div><div class="lbl" style="margin-bottom:6px">Output of the filter</div><div id="cv-o"></div></div></div><div class="split" style="margin-top:12px"><div id="cv-m" style="font:13px var(--mono)"></div><p class="say" id="cv-say" style="margin-top:0">Click any output pixel to see the arithmetic behind it.</p></div>`;
    el.querySelector('#cv-k').appendChild(seg(Object.keys(KS), kn, x => { kn = x; draw(); }));
    const ci = canvas(el.querySelector('#cv-i'), 256, 256, 'Input image'), co = canvas(el.querySelector('#cv-o'), 256, 256, 'Filtered image'); const A = col(el, '--t'), K = col(el, '--ink');
    const at = (x, y) => img[clamp(y, 0, N - 1)][clamp(x, 0, N - 1)];
    const out = (x, y) => { const k = KS[kn]; let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += k[j + 1][i + 1] * at(x + i, y + j); return s; };
    function paint(cv, f, abs) { const s = cv.w / N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = f(x, y); v = abs ? clamp(Math.abs(v) / 2.5, 0, 1) : clamp(v, 0, 1); const c = Math.round(v * 255); cv.x.fillStyle = `rgb(${c},${c},${c})`; cv.x.fillRect(x * s, y * s, s + .5, s + .5); } cv.x.strokeStyle = rgba(A, 1); cv.x.lineWidth = 3; cv.x.strokeRect((pos[0] - 1) * s, (pos[1] - 1) * s, 3 * s, 3 * s); }
    function draw() {
      const edge = kn.includes('edges'); paint(ci, (x, y) => img[y][x], false); paint(co, out, edge);
      const k = KS[kn]; let rows = '', s = 0;
      for (let j = -1; j <= 1; j++) { rows += '<tr>'; for (let i = -1; i <= 1; i++) { const p = at(pos[0] + i, pos[1] + j), w = k[j + 1][i + 1]; s += p * w; rows += `<td style="padding:4px 6px;border:1px solid var(--rule)">${p.toFixed(2)} × ${w.toFixed(2).replace(/\.00$/, '')}</td>`; } rows += '</tr>'; }
      el.querySelector('#cv-m').innerHTML = `<div class="lbl" style="margin-bottom:6px">Pixel (${pos[0]}, ${pos[1]}): nine products, summed</div><table style="border-collapse:collapse">${rows}</table><div style="margin-top:8px;font:700 15px var(--disp)">= ${s.toFixed(2)}</div>`;
      el.querySelector('#cv-say').textContent = edge ? `Bright output where brightness changes ${kn.startsWith('Vertical') ? 'from left to right' : 'from top to bottom'}; flat areas give zero. One filter, nine weights, reused everywhere.` : kn === 'Blur' ? 'Each output is a weighted average of its neighbourhood, so edges soften.' : 'Sharpen boosts the centre pixel against its neighbours, exaggerating edges.';
    }
    co.c.addEventListener('click', e => { const r = co.c.getBoundingClientRect(); pos = [Math.floor((e.clientX - r.left) / r.width * N), Math.floor((e.clientY - r.top) / r.height * N)]; draw(); });
    draw();
  }

  /* ---------- Plate 2: patches ---------- */
  function patches(el) {
    let size = 512, p = 16;
    el.innerHTML = `<div class="ctrls">${slider('pt-s', 'Image size (pixels)', 224, 2048, 32, size)}</div><div class="ctrls"><span class="lbl">Patch size</span><span id="pt-p"></span></div><div class="split" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div id="pt-c"></div><div><div id="pt-r"></div><p class="say" id="pt-say"></p></div></div>`;
    el.querySelector('#pt-p').appendChild(seg(['8', '14', '16', '32'], '16', x => { p = +x; draw(); }));
    const cv = canvas(el.querySelector('#pt-c'), 320, 320, 'An image divided into patches'), A = col(el, '--t'), B = col(el, '--p1'), K = col(el, '--ink');
    el.querySelector('#pt-s').addEventListener('input', e => { size = +e.target.value; draw(); });
    function draw() {
      const { x, w, h } = cv, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rgba(B, .9)); g.addColorStop(1, rgba(A, .5)); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = rgba([255, 220, 80], 1); x.beginPath(); x.arc(w * .72, h * .3, w * .1, 0, 7); x.fill();
      x.fillStyle = rgba(K, .85); x.beginPath(); x.moveTo(0, h * .75); x.quadraticCurveTo(w * .3, h * .5, w * .6, h * .78); x.quadraticCurveTo(w * .8, h * .62, w, h * .7); x.lineTo(w, h); x.lineTo(0, h); x.fill();
      const n = Math.floor(size / p), step = w / n; x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = n > 60 ? .3 : 1;
      for (let i = 1; i < n; i++) { x.beginPath(); x.moveTo(i * step, 0); x.lineTo(i * step, h); x.stroke(); x.beginPath(); x.moveTo(0, i * step); x.lineTo(w, i * step); x.stroke(); }
      x.strokeStyle = rgba(K, 1); x.lineWidth = 3; x.strokeRect(step * 2, step * 2, step, step);
      const tok = n * n, base = (224 / 16) ** 2;
      el.querySelector('#pt-r').innerHTML = readout([['Patches per side', n], ['Image tokens', fmt(tok), true], ['Numbers per patch', fmt(p * p * 3)], ['Attention cost vs a 224 px image', fmt((tok / base) ** 2) + '×']]);
      el.querySelector('#pt-say').textContent = tok > 4000 ? 'That is thousands of tokens for one picture, and attention cost grows with the square. Models resize images or merge patches to keep this down.' : 'Each square becomes one token: its pixels are flattened into a vector and projected to the model width, just as a word becomes an embedding.';
      el.querySelector('#pt-s-v').textContent = size;
    }
    draw();
  }

  /* ---------- Plate 3: diffusion ---------- */
  function diffusion(el, root, T) {
    let steps = 30, mode = 'Deterministic', tm, seed = 1, fwd = 0;
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="df-s">Generate</button>${slider('df-n', 'Denoising steps', 2, 60, 1, steps)}<span id="df-m"></span></div><div class="ctrls">${slider('df-f', 'Forward process: noise level', 0, 100, 1, 0)}</div><div class="split" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)"><div id="df-c"></div><div><div id="df-r"></div><p class="say" id="df-say"></p></div></div>`;
    el.querySelector('#df-m').appendChild(seg(['Deterministic', 'Add fresh noise'], mode, x => { mode = x; }));
    const cv = canvas(el.querySelector('#df-c'), 400, 320, 'Diffusion sampling of 2D points'), A = col(el, '--t'), K = col(el, '--ink');
    const data = (() => { const r = rng(5); return Array.from({ length: 300 }, () => { const c = CENT[Math.floor(r() * CENT.length)]; return [c[0] + gauss(r) * .03, c[1] + gauss(r) * .03]; }); })();
    function forward() { const s = 2.5 * (fwd / 100) ** 2, r = rng(9); const P = data.map(([a, b]) => [a + gauss(r) * s, b + gauss(r) * s]); drawPts(cv, P, A, K); el.querySelector('#df-r').innerHTML = readout([['Noise level σ', s.toFixed(2), true]]); el.querySelector('#df-say').textContent = fwd === 0 ? 'Real data: points sampled from the shape. Drag the noise slider to run the forward process, or press generate.' : s > 1.5 ? 'At this noise level the shape is gone: it looks like a random Gaussian blob. Generation starts here.' : 'The forward process just adds Gaussian noise. Nothing is learned here; the network learns to undo it.'; }
    function gen() {
      T.clear(tm); fwd = 0; el.querySelector('#df-f').value = 0;
      const { frames, sig } = sampler(300, steps, seed++, mode !== 'Deterministic'); let i = 0;
      tm = T.every(() => { drawPts(cv, frames[i], A, K, i === frames.length - 1); const s = sig[Math.min(i, sig.length - 1)];
        let err = 0; frames[i].forEach(([x, y]) => { let b = 9; CENT.forEach(([a, c]) => { b = Math.min(b, Math.hypot(x - a, y - c)); }); err += b; });
        el.querySelector('#df-r').innerHTML = readout([['Step', `${Math.min(i, frames.length - 1)} / ${frames.length - 1}`], ['Noise level σ', s.toFixed(2)], ['Average distance from the shape', (err / frames[i].length).toFixed(3), true]]);
        el.querySelector('#df-say').textContent = i < frames.length - 1 ? 'Each step moves every point a little way towards where the data is likely to be, given the current noise level.' : steps < 8 ? 'With very few steps each jump is too big, and points land off the shape. Real samplers use smarter schedules to get away with fewer steps.' : 'Pure noise has become the shape. The faint dots show the true clusters.';
        if (++i >= frames.length) T.clear(tm); }, Math.max(20, 1200 / steps));
    }
    el.querySelector('#df-s').addEventListener('click', gen);
    el.querySelector('#df-n').addEventListener('input', e => { steps = +e.target.value; el.querySelector('#df-n-v').textContent = steps; });
    el.querySelector('#df-f').addEventListener('input', e => { T.clear(tm); fwd = +e.target.value; forward(); });
    el.querySelector('#df-n-v').textContent = steps; forward();
  }

  /* ---------- Plate 4: spectrogram ---------- */
  function spectro(el) {
    const SR = 16000, LEN = 19200;
    function synth(kind) {
      const a = new Float32Array(LEN), r = rng(4);
      for (let i = 0; i < LEN; i++) {
        const t = i / SR; let v = 0;
        if (kind === 'Two notes') v = .5 * Math.sin(2 * Math.PI * 440 * t) + .3 * Math.sin(2 * Math.PI * 880 * t);
        else if (kind === 'Rising sweep') { const f0 = 200, f1 = 3500, T = LEN / SR; v = .6 * Math.sin(2 * Math.PI * (f0 * t + (f1 - f0) * t * t / (2 * T))); }
        else if (kind === 'Noise, then a note') v = t < .5 ? (r() * 2 - 1) * .4 : .6 * Math.sin(2 * Math.PI * 660 * t);
        a[i] = v;
      }
      if (kind === 'Vowels "ah" then "ee"') {
        const F = t => t < .6 ? [[700, 1], [1220, .5], [2600, .25]] : [[300, 1], [2300, .45], [3000, .3]];
        for (let i = 0; i < LEN; i++) { const t = i / SR; let v = 0; const fm = F(t); for (let h = 1; h * 120 < 4000; h++) { const f = h * 120; let amp = 0; fm.forEach(([c, g]) => { amp += g * Math.exp(-(((f - c) / 110) ** 2)); }); v += (amp + .02) * Math.sin(2 * Math.PI * f * t); } a[i] = v * .25 * Math.min(1, t * 20, (LEN / SR - t) * 20); }
      }
      return a;
    }
    function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), xr = re[i + k + len / 2] * c - im[i + k + len / 2] * s, xi = re[i + k + len / 2] * s + im[i + k + len / 2] * c; re[i + k + len / 2] = re[i + k] - xr; im[i + k + len / 2] = im[i + k] - xi; re[i + k] += xr; im[i + k] += xi; } } }
    let kind = 'Vowels "ah" then "ee"', sig;
    el.innerHTML = `<div class="ctrls" id="sp-k"></div><div class="ctrls"><button type="button" class="pbtn go" id="sp-p">Play the sound</button></div><div class="lbl" style="margin-bottom:6px">Waveform</div><div id="sp-w"></div><div class="lbl" style="margin:10px 0 6px">Spectrogram: time →, frequency ↑ (0 to 8,000 Hz)</div><div id="sp-s"></div><p class="say" id="sp-say"></p>`;
    el.querySelector('#sp-k').appendChild(seg(['Two notes', 'Rising sweep', 'Vowels "ah" then "ee"', 'Noise, then a note'], kind, x => { kind = x; draw(); }));
    const cw = canvas(el.querySelector('#sp-w'), 640, 80, 'Waveform'), cs = canvas(el.querySelector('#sp-s'), 640, 220, 'Spectrogram'); const A = col(el, '--t'), K = col(el, '--ink');
    function draw() {
      sig = synth(kind); const { x, w, h } = cw; x.clearRect(0, 0, w, h); x.strokeStyle = rgba(K, 1); x.lineWidth = 1; x.beginPath();
      for (let i = 0; i < w; i++) { let mn = 1, mx = -1; for (let j = Math.floor(i * LEN / w); j < Math.floor((i + 1) * LEN / w); j++) { mn = Math.min(mn, sig[j]); mx = Math.max(mx, sig[j]); } x.moveTo(i + .5, h / 2 - mx * h * .45); x.lineTo(i + .5, h / 2 - mn * h * .45); } x.stroke();
      const W = 512, H = 128, frames = Math.floor((LEN - W) / H), mags = [];
      let mxm = 1e-9; for (let f = 0; f < frames; f++) { const re = new Float64Array(W), im = new Float64Array(W); for (let i = 0; i < W; i++) re[i] = sig[f * H + i] * (.5 - .5 * Math.cos(2 * Math.PI * i / (W - 1))); fft(re, im); const m = []; for (let k = 0; k < W / 2; k++) { const v = Math.log10(1e-6 + re[k] * re[k] + im[k] * im[k]); m.push(v); mxm = Math.max(mxm, v); } mags.push(m); }
      const s = cs.x, fw = cs.w / frames, fh = cs.h / (W / 2), BG = col(el, '--paper');
      const mixc = (a, b, t) => a.map((q, i) => Math.round(q + (b[i] - q) * t));
      for (let f = 0; f < frames; f++) for (let k = 0; k < W / 2; k++) { const v = clamp((mags[f][k] - (mxm - 4.5)) / 4.5, 0, 1); const c = v < .6 ? mixc(BG, A, v / .6) : mixc(A, K, (v - .6) / .4); s.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; s.fillRect(f * fw, cs.h - (k + 1) * fh, fw + .5, fh + .5); }
      el.querySelector('#sp-say').textContent = { 'Two notes': 'Two steady tones are two horizontal lines: one at 440 Hz and its octave at 880 Hz.', 'Rising sweep': 'A sweep is a line climbing from low to high frequency over time.', 'Vowels "ah" then "ee"': 'A voiced sound is many harmonics of the pitch (the fine horizontal stripes). The vowel is the pattern of loud bands, called formants. "ah" has two low bands; "ee" has one very low and one high. This is what speech models learn to read.', 'Noise, then a note': 'Noise smears energy across every frequency; then a single tone is one clean line.' }[kind];
    }
    el.querySelector('#sp-p').addEventListener('click', () => { try { const ac = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SR }); const b = ac.createBuffer(1, LEN, SR); b.copyToChannel(sig, 0); const n = ac.createBufferSource(); n.buffer = b; const g = ac.createGain(); g.gain.value = .5; n.connect(g).connect(ac.destination); n.start(); n.onended = () => ac.close(); } catch (e) { el.querySelector('#sp-say').textContent = 'This browser could not play audio here.'; } });
    draw();
  }

  /* ---------- Plate 5: voice latency ---------- */
  function voice(el) {
    let mode = 'Cascade, streaming';
    const v = { eos: 500, asr: 200, ttft: 600, gen: 3000, tts: 300, net: 150, s2s: 500 };
    const ST = { 'Cascade, streaming': [['eos', 'Detect the user stopped', 150, 1200], ['asr', 'Finish the transcript', 50, 800], ['ttft', 'LLM first token', 150, 2500], ['tts', 'TTS first audio', 80, 1000], ['net', 'Network round trips', 30, 500]],
      'Cascade, no streaming': [['eos', 'Detect the user stopped', 150, 1200], ['asr', 'Finish the transcript', 50, 800], ['gen', 'LLM writes the whole reply', 500, 8000], ['tts', 'TTS renders the whole reply', 300, 4000], ['net', 'Network round trips', 30, 500]],
      'Speech to speech': [['eos', 'Detect the user stopped', 150, 1200], ['s2s', 'Model first audio', 150, 1500], ['net', 'Network round trips', 30, 500]] };
    el.innerHTML = `<div class="ctrls" id="vc-m"></div><div class="split"><div id="vc-s" style="display:grid;gap:8px"></div><div><div id="vc-b"></div><div id="vc-r"></div><p class="say" id="vc-say"></p></div></div>`;
    el.querySelector('#vc-m').appendChild(seg(Object.keys(ST), mode, x => { mode = x; if (mode === 'Cascade, no streaming') v.tts = Math.max(v.tts, 1200); build(); }));
    const COLS = ['var(--t)', 'var(--p1)', 'var(--p2)', 'var(--ink2)', 'var(--rule)'];
    function build() {
      el.querySelector('#vc-s').innerHTML = ST[mode].map(([k, l, lo, hi]) => `<label style="display:grid;grid-template-columns:minmax(0,1fr) 70px;gap:2px 10px;font:700 12px var(--label);text-transform:uppercase"><span>${l}</span><b id="vc-${k}v" style="text-align:right"></b><input type="range" id="vc-${k}" min="${lo}" max="${hi}" step="10" value="${clamp(v[k], lo, hi)}" style="grid-column:1/-1;width:100%"></label>`).join('');
      ST[mode].forEach(([k, , lo, hi]) => { v[k] = clamp(v[k], lo, hi); el.querySelector('#vc-' + k).addEventListener('input', e => { v[k] = +e.target.value; draw(); }); }); draw();
    }
    function draw() {
      const st = ST[mode], tot = st.reduce((a, [k]) => a + v[k], 0);
      st.forEach(([k]) => el.querySelector(`#vc-${k}v`).textContent = fmt(v[k]) + ' ms');
      el.querySelector('#vc-b').innerHTML = `<div style="display:flex;height:40px;border:2px solid var(--ink);position:relative">${st.map(([k, l], i) => `<div title="${esc(l)}" style="width:${v[k] / Math.max(tot, 2000) * 100}%;background:${COLS[i]};border-right:2px solid var(--ink)"></div>`).join('')}<div style="position:absolute;left:${Math.min(100, 1000 / Math.max(tot, 2000) * 100)}%;top:-6px;bottom:-6px;border-left:3px dashed var(--ink)"></div></div><p class="hint">${st.map(([k, l], i) => `<span style="display:inline-block;width:.85em;height:.85em;background:${COLS[i]};border:1.5px solid var(--ink);vertical-align:-.08em;margin:0 .35em 0 ${i ? 10 : 0}px"></span>${esc(l)}`).join('')} · dashed line = 1 second</p>`;
      el.querySelector('#vc-r').innerHTML = readout([['Silence before the reply', (tot / 1000).toFixed(2) + ' s', true]]);
      el.querySelector('#vc-say').textContent = tot < 900 ? 'Under a second: this will feel like a natural conversation.' : tot < 1600 ? 'Noticeably laggy but usable. The biggest stage is the place to cut first.' : mode.includes('no streaming') ? 'Waiting for the whole reply to be written and rendered before speaking is the killer. Streaming starts speaking after the first sentence.' : 'Over a second and a half: users will start talking over the agent.';
    }
    build();
  }

  /* ---------- Plate 6: world model ---------- */
  function world(el) {
    const G = 9.8, KD = .045;
    function fly(v0, ang, g, k) { let x = 0, y = 0, vx = v0 * Math.cos(ang), vy = v0 * Math.sin(ang); const P = [[0, 0]]; for (let i = 0; i < 800 && y >= 0; i++) { const s = Math.hypot(vx, vy); vx += (-k * vx * s) * .01; vy += (-g - k * vy * s) * .01; x += vx * .01; y += vy * .01; if (i % 4 === 3) P.push([x, Math.max(0, y)]); } return P; }
    const r = rng(17), THROWS = Array.from({ length: 10 }, () => { const v0 = 10 + r() * 10, a = .5 + r() * .6; return { v0, a, obs: fly(v0, a, G, KD).map(([x, y]) => [x + gauss(r) * .15, y + gauss(r) * .15]) }; });
    const TEST = { v0: 17, a: .9 };
    let n = 0;
    function fit(k) {
      if (!k) return [6, 0];
      let best = [1e9, 6, 0];
      for (let g = 6; g <= 14; g += .2) for (let d = 0; d <= .1; d += .01) { let e = 0; THROWS.slice(0, k).forEach(t => { const P = fly(t.v0, t.a, g, d); t.obs.forEach((o, i) => { const p = P[Math.min(i, P.length - 1)]; e += (p[0] - o[0]) ** 2 + (p[1] - o[1]) ** 2; }); }); if (e < best[0]) best = [e, g, d]; }
      return [best[1], best[2]];
    }
    const FITS = {}; const getFit = k => FITS[k] || (FITS[k] = fit(k));
    el.innerHTML = `<div class="ctrls">${slider('wm-n', 'Throws observed', 0, 8, 1, n)}</div><svg id="wm-g" viewBox="0 0 560 260" style="width:100%;border:2px solid var(--ink);background:var(--paper)"></svg><div id="wm-r"></div><p class="say" id="wm-say"></p>`;
    function draw() {
      const [g, k] = getFit(n), truth = fly(TEST.v0, TEST.a, G, KD), pred = fly(TEST.v0, TEST.a, g, k), X = x => 20 + x / 34 * 520, Y = y => 240 - y / 13 * 220;
      const path = (P, c, w, d) => `<path d="${P.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('')}" fill="none" stroke="${c}" stroke-width="${w}" ${d ? 'stroke-dasharray="6 5"' : ''}/>`;
      el.querySelector('#wm-g').innerHTML = `<path d="M20 240H545" stroke="var(--ink)" stroke-width="2"/>${THROWS.slice(0, n).map(t => t.obs.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(Math.max(0, y))}" r="2" fill="var(--ink2)"/>`).join('')).join('')}${path(truth, 'var(--ink)', 3, false)}${path(pred, 'var(--t)', 4, true)}<circle cx="${X(truth[truth.length - 1][0])}" cy="240" r="7" fill="var(--ink)"/><circle cx="${X(pred[pred.length - 1][0])}" cy="240" r="7" fill="var(--t)" stroke="var(--ink)" stroke-width="2"/>`;
      const miss = Math.abs(pred[pred.length - 1][0] - truth[truth.length - 1][0]);
      el.querySelector('#wm-r').innerHTML = readout([['Learned gravity', g.toFixed(1) + ' m/s²'], ['Learned drag', k.toFixed(3)], ['Landing prediction off by', miss.toFixed(2) + ' m', true]]);
      el.querySelector('#wm-say').innerHTML = n === 0 ? 'With no observations the model starts from a poor guess and predicts the wrong landing spot (dashed line).' : `From ${n} noisy throw${n > 1 ? 's' : ''} (grey dots) it has estimated the physics and can now predict a throw it has never seen. Solid line: what really happens. Dashed: what the model imagines.`;
      el.querySelector('#wm-n-v').textContent = n;
    }
    el.querySelector('#wm-n').addEventListener('input', e => { n = +e.target.value; draw(); }); draw();
  }

  return SMK.plates({ cover, conv, patches, diffusion, spectro, voice, world });
})();
