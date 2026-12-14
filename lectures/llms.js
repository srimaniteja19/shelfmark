window.SM_PLATES = (() => {
  let stops = [];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const later = (f, ms) => { const t = setTimeout(f, reduce.matches ? 0 : ms); stops.push(() => clearTimeout(t)); return t; };
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const money = v => v >= 100 ? '$' + fmt(v) : v >= 1 ? '$' + v.toFixed(2) : v >= .01 ? '$' + v.toFixed(3) : '$' + v.toFixed(5);
  function seg(items, cur, on) {
    const w = document.createElement('div'); w.className = 'seg';
    w.innerHTML = items.map((it, i) => `<button type="button" data-i="${i}" aria-pressed="${it === cur}">${esc(it)}</button>`).join('');
    w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; w.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); on(items[+b.dataset.i]); });
    return w;
  }
  const bars = (rows, max = 1, dig = 2) => `<div class="bars">${rows.map(([l, v, hi]) => `<div class="r${hi ? ' hi' : ''}"><span>${esc(l)}</span><span class="tr"><i style="width:${Math.max(0, v) / max * 100}%"></i></span><span class="v">${typeof v === 'number' ? v.toFixed(dig) : v}</span></div>`).join('')}</div>`;

  /* ---------- a tiny word-level language model ---------- */
  const CORPUS = `the cat sat on the mat . the cat sat on the sofa . the dog sat on the mat . the dog slept on the sofa .
the cat chased the dog . the dog chased the ball . the cat watched the bird . the bird sat on the fence .
the model reads the text . the model predicts the next word . the model predicts the next token . the model writes one word at a time .
the model reads the whole conversation . the model forgets everything between requests . the model cannot see past its context window .
the next word depends on the words before it . the next token depends on the tokens before it .
a token is a small piece of text . a token is about four characters . a word can be one token or several tokens .
the bill depends on the tokens you send . the bill depends on the tokens the model writes . output tokens cost more than input tokens .
the capital of france is paris . the capital of italy is rome . the capital of japan is tokyo . the capital of spain is madrid .
paris is a city in france . rome is a city in italy . tokyo is a city in japan .
the assistant answers the question . the assistant follows the instructions . the assistant explains the answer step by step .
the user asks a question . the user sends a message . the user reads the answer .
a good answer is short and clear . a good prompt is short and clear . a long context is slow and expensive .
the model sometimes makes things up . the model sometimes guesses the answer . the model sometimes says it does not know .
the cat sat on the windowsill . the dog sat by the door . the bird sat in the tree .`.replace(/\n/g, ' ').split(/\s+/).filter(Boolean);
  const LM = (() => {
    const uni = {}, bi = {}, tri = {};
    const add = (o, k, w) => { (o[k] = o[k] || {})[w] = (o[k][w] || 0) + 1; };
    CORPUS.forEach((w, i) => { uni[w] = (uni[w] || 0) + 1; if (i > 0) add(bi, CORPUS[i - 1], w); if (i > 1) add(tri, CORPUS[i - 2] + ' ' + CORPUS[i - 1], w); });
    function dist(words) {
      const a = words[words.length - 2], b = words[words.length - 1];
      let src = 'pairs of words', d = a && tri[a + ' ' + b];
      if (!d) { d = bi[b]; src = 'single words'; }
      if (!d) { d = uni; src = 'overall word counts'; }
      const tot = Object.values(d).reduce((x, y) => x + y, 0);
      return { src, list: Object.entries(d).map(([w, c]) => [w, c / tot]).sort((x, y) => y[1] - x[1]) };
    }
    return { dist };
  })();
  const sampleFrom = (list, temp, r) => {
    if (temp <= .05) return list[0][0];
    const w = list.map(([t, p]) => [t, Math.pow(p, 1 / temp)]), z = w.reduce((a, x) => a + x[1], 0);
    let u = r() * z; for (const [t, v] of w) { u -= v; if (u <= 0) return t; } return w[w.length - 1][0];
  };

  /* ---------- cover ---------- */
  function cover(el) {
    el.innerHTML = `<div style="font-family:var(--disp)"><div id="cv-txt" style="font:700 clamp(22px,2.6vw,32px)/1.25 var(--disp);letter-spacing:-.02em;min-height:3.8em"></div>
      <div class="lbl" style="margin:14px 0 8px">Next word probabilities</div><div id="cv-bars"></div>
      <button type="button" class="pbtn" id="cv-go" style="margin-top:14px">Write again</button></div>`;
    const txt = el.querySelector('#cv-txt'), bx = el.querySelector('#cv-bars');
    let mine = [];
    function run() {
      mine.forEach(clearTimeout); mine = [];
      const words = ['the', 'model'], r = rng(11);
      const paint = (d, pick) => { txt.innerHTML = words.map((w, i) => i === words.length - 1 && pick ? `<span style="background:var(--t);color:var(--t-on);padding:0 .12em">${esc(w)}</span>` : esc(w)).join(' '); if (d) bx.innerHTML = bars(d.list.slice(0, 4).map(([w, p]) => [w, p, w === pick]), 1); };
      paint(null);
      for (let k = 0; k < 9; k++) mine.push(later(() => { const d = LM.dist(words); const w = sampleFrom(d.list, .7, r); words.push(w); paint(d, w); }, 500 + k * 700));
    }
    el.querySelector('#cv-go').addEventListener('click', run); run();
  }

  /* ---------- Plate 1: history ---------- */
  function history(el) {
    const EV = [
      [1950, 'Turing asks if machines can think', 'Alan Turing\'s paper "Computing Machinery and Intelligence" proposes the imitation game, later called the Turing test.'],
      [1956, 'The field gets its name', 'The Dartmouth summer workshop, organised by John McCarthy, Marvin Minsky, Nathaniel Rochester and Claude Shannon, launches "artificial intelligence" as a research field.'],
      [1958, 'The perceptron', 'Frank Rosenblatt\'s perceptron learns to classify simple patterns by adjusting weights: an early neural network.'],
      [1966, 'ELIZA', 'Joseph Weizenbaum\'s chatbot imitates a therapist with simple pattern-matching rules. People confide in it anyway.'],
      [1969, 'Perceptrons, the book', 'Minsky and Papert show the limits of single-layer perceptrons, cooling interest in neural networks for years.'],
      [1973, 'The Lighthill report', 'A critical UK government review leads to deep funding cuts. The first "AI winter" sets in through the 1970s.'],
      [1980, 'Expert systems boom', 'Hand-written rule systems such as XCON, which configured computer orders at DEC, go into business use and money returns.'],
      [1986, 'Backpropagation', 'Rumelhart, Hinton and Williams popularise backpropagation, the method still used to train neural networks.'],
      [1987, 'Second winter', 'The market for specialised AI hardware collapses and expert systems prove brittle and costly to maintain. Funding dries up again.'],
      [1997, 'Deep Blue', 'IBM\'s chess computer beats world champion Garry Kasparov, using search and hand-tuned evaluation rather than learning.'],
      [2012, 'AlexNet', 'A deep neural network trained on GPUs wins the ImageNet image-recognition contest by a wide margin. The deep learning era begins.'],
      [2016, 'AlphaGo', 'DeepMind\'s system, trained partly by playing itself, beats Go champion Lee Sedol.'],
      [2017, 'The transformer', 'The paper "Attention Is All You Need" introduces the architecture behind almost every modern LLM.'],
      [2020, 'GPT-3', 'A 175-billion-parameter model shows that scale alone brings surprising abilities, including learning tasks from a few examples in the prompt.'],
      [2022, 'ChatGPT', 'OpenAI releases a chat assistant built with instruction tuning and human feedback. It reaches a mass audience within weeks.'],
      [2024, 'Reasoning models', 'OpenAI\'s o1 is trained to think at length before answering, trading time and tokens for accuracy on hard problems.'],
      [2025, 'Open reasoning', 'DeepSeek-R1 shows strong reasoning from reinforcement learning, with open weights, intensifying competition.']];
    const MOOD = [[1950, 1956, 'early ideas', .25], [1956, 1974, 'first boom', 1], [1974, 1980, 'first winter', 0], [1980, 1987, 'expert systems boom', 1], [1987, 1993, 'second winter', 0], [1993, 2012, 'quiet progress', .5], [2012, 2026, 'deep learning boom', 1]];
    let cur = EV.length - 4;
    el.innerHTML = `<div id="hi-svg"></div><div id="hi-card" style="margin-top:16px"></div><div class="ctrls" style="margin-top:14px"><button type="button" class="pbtn" id="hi-p">Earlier</button><button type="button" class="pbtn go" id="hi-n">Later</button></div>`;
    const X = y => 20 + (y - 1948) / (2027 - 1948) * 860;
    function draw() {
      el.querySelector('#hi-svg').innerHTML = `<svg viewBox="0 0 900 120" style="width:100%;font-family:var(--label)" role="img" aria-label="Timeline of AI from 1950 to 2025">
        ${MOOD.map(([a, b, n, v]) => `<rect x="${X(a)}" y="20" width="${X(b) - X(a)}" height="26" fill="${v === 1 ? 'var(--t)' : v === 0 ? 'var(--ink)' : 'var(--wash)'}" opacity="${v === 1 ? 1 : v === 0 ? .85 : 1}"/><text x="${(X(a) + X(b)) / 2}" y="37" text-anchor="middle" font-size="10" fill="${v === 0 ? 'var(--paper)' : 'var(--ink)'}" style="text-transform:uppercase">${X(b) - X(a) > 70 ? n : ''}</text>`).join('')}
        <path d="M20 70H880" stroke="var(--ink)" stroke-width="2"/>
        ${EV.map(([y], i) => `<g data-i="${i}" style="cursor:pointer"><line x1="${X(y)}" y1="60" x2="${X(y)}" y2="80" stroke="var(--ink)" stroke-width="2"/><circle cx="${X(y)}" cy="70" r="${i === cur ? 9 : 6}" fill="${i === cur ? 'var(--t)' : 'var(--paper)'}" stroke="var(--ink)" stroke-width="2.5"/></g>`).join('')}
        ${[1950, 1970, 1990, 2010, 2025].map(y => `<text x="${X(y)}" y="104" text-anchor="middle" font-size="12" fill="var(--ink2)">${y}</text>`).join('')}</svg>`;
      el.querySelectorAll('#hi-svg g[data-i]').forEach(g => g.addEventListener('click', () => { cur = +g.dataset.i; draw(); }));
      const [y, t, d] = EV[cur];
      el.querySelector('#hi-card').innerHTML = `<div style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px;align-items:start"><span style="font:700 46px/1 var(--disp);letter-spacing:-.04em">${y}</span><div><b style="font:700 20px/1.2 var(--disp);text-transform:uppercase;letter-spacing:-.02em">${esc(t)}</b><p style="margin:6px 0 0;font:500 16px/1.5 var(--disp)">${esc(d)}</p></div></div>`;
      el.querySelector('#hi-p').disabled = cur === 0; el.querySelector('#hi-n').disabled = cur === EV.length - 1;
    }
    el.querySelector('#hi-p').addEventListener('click', () => { cur = Math.max(0, cur - 1); draw(); });
    el.querySelector('#hi-n').addEventListener('click', () => { cur = Math.min(EV.length - 1, cur + 1); draw(); });
    draw();
  }

  /* ---------- Plate 2: glossary ---------- */
  function glossary(el) {
    const G = [
      ['Agent', 'A model that works in a loop: it decides on an action, calls a tool, reads the result and continues until the task is done.', 9],
      ['Alignment', 'Making a model\'s behaviour match what its developers and users intend, including being honest and avoiding harm.', 17],
      ['Attention', 'The mechanism that lets each token in a transformer weigh every other token when computing its meaning.', 3],
      ['Base model', 'A model straight out of pretraining. It continues text but doesn\'t reliably follow instructions.', 1],
      ['Benchmark', 'A fixed test set used to compare models. Useful, but easy to over-fit and often unlike your task.', 5],
      ['Chain of thought', 'Intermediate reasoning steps a model writes before its answer.', 1],
      ['Context window', 'The most tokens a model can take in one request, input and output together.', 1],
      ['Distillation', 'Training a small model to imitate a large one\'s outputs.', 5],
      ['Embedding', 'A list of numbers representing the meaning of a piece of text, so similar meanings sit close together.', 7],
      ['Eval', 'A repeatable test of a model or AI feature on examples you care about.', 15],
      ['Fine-tuning', 'Further training an existing model on your own examples to change its behaviour.', 6],
      ['Guardrail', 'A check on inputs or outputs that blocks or fixes unsafe or off-policy content.', 16],
      ['Hallucination', 'A fluent, confident answer that is false.', 1],
      ['Inference', 'Running a trained model to get outputs, as opposed to training it.', 13],
      ['LLM', 'Large language model: a neural network trained on vast text to predict the next token.', 1],
      ['MCP', 'Model Context Protocol: an open standard for connecting models to tools and data sources.', 10],
      ['Mixture of experts', 'A model made of many sub-networks where only a few run for each token, saving compute.', 3],
      ['Neural network', 'Layers of simple numeric units whose connection strengths (weights) are learned from data.', 2],
      ['Parameters', 'The learned numbers (weights) inside a model. Model size is usually quoted in parameters.', 1],
      ['Post-training', 'Training after pretraining (SFT, preference tuning, RL) that turns a base model into an assistant.', 1],
      ['Pretraining', 'The first, largest training stage: next-token prediction on trillions of tokens of text.', 1],
      ['Prompt', 'The text you send a model: instructions, context and the question.', 6],
      ['Prompt injection', 'Hidden instructions in content a model reads that try to hijack its behaviour.', 16],
      ['Quantization', 'Storing a model\'s weights with fewer bits to make it smaller and faster, at some cost in quality.', 14],
      ['RAG', 'Retrieval-augmented generation: fetch relevant documents and put them in the prompt so the model can answer from them.', 7],
      ['Reasoning model', 'A model trained to think at length before answering.', 1],
      ['RLHF', 'Reinforcement learning from human feedback: training toward answers people prefer.', 1],
      ['System prompt', 'Instructions that frame a whole conversation, set by the app rather than the user.', 6],
      ['Temperature', 'A setting that controls how random the choice of next token is.', 6],
      ['Token', 'A chunk of text (often part of a word) that the model reads and writes. Billing and limits are in tokens.', 1],
      ['Tool calling', 'A model asking the app to run a function, such as a search or a database query, and reading the result.', 6],
      ['Transformer', 'The neural network architecture behind modern LLMs, built around attention.', 3]];
    el.innerHTML = `<input class="inp" id="gl-q" type="search" placeholder="Filter terms, for example token or RAG" aria-label="Filter glossary terms" style="font-family:var(--disp);margin-bottom:14px"><div id="gl-l" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px"></div><p class="hint" id="gl-n"></p>`;
    const q = el.querySelector('#gl-q');
    function draw() {
      const s = q.value.trim().toLowerCase(), list = G.filter(([t, d]) => !s || t.toLowerCase().includes(s) || d.toLowerCase().includes(s));
      el.querySelector('#gl-l').innerHTML = list.map(([t, d, m]) => `<div style="border:2px solid var(--ink);padding:12px 14px;background:var(--paper)"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font:700 17px var(--disp);text-transform:uppercase;letter-spacing:-.01em">${esc(t)}</b><span class="lbl" style="color:var(--ink2)">Module ${m}</span></div><p style="margin:6px 0 0;font:500 14.5px/1.45 var(--disp)">${esc(d)}</p></div>`).join('');
      el.querySelector('#gl-n').textContent = `${list.length} of ${G.length} terms`;
    }
    q.addEventListener('input', draw); draw();
  }

  /* ---------- Plate 3: next token ---------- */
  function nexttoken(el) {
    const STARTS = ['the cat', 'the model', 'the capital of', 'a token', 'the bill depends', 'the capital of germany'];
    let words, temp = .8, r = rng(7);
    el.innerHTML = `<div class="ctrls" id="nt-s"></div><div id="nt-txt" style="font:700 clamp(20px,2.4vw,28px)/1.35 var(--disp);letter-spacing:-.02em;min-height:2.8em;padding:14px 16px;border:2px solid var(--ink);background:var(--paper)"></div>
      <div class="ctrls" style="margin-top:14px"><button type="button" class="pbtn go" id="nt-top">Add the top word</button><button type="button" class="pbtn" id="nt-smp">Sample a word</button><button type="button" class="pbtn" id="nt-ten">Sample 10</button><label for="nt-t">Temperature</label><input type="range" id="nt-t" min="0" max="2" step=".1" value=".8"><b id="nt-tv" style="font-family:var(--label)"></b></div>
      <div class="split"><div><div class="lbl" style="margin-bottom:8px">Next word, most likely first</div><div id="nt-b"></div></div><p class="say" id="nt-say" style="margin-top:0"></p></div>`;
    el.querySelector('#nt-s').appendChild(seg(STARTS, STARTS[1], v => { words = v.split(' '); draw(); }));
    const t = el.querySelector('#nt-t'); t.addEventListener('input', () => { temp = +t.value; draw(); });
    const add = w => { words.push(w); draw(w); };
    el.querySelector('#nt-top').addEventListener('click', () => add(LM.dist(words).list[0][0]));
    el.querySelector('#nt-smp').addEventListener('click', () => add(sampleFrom(LM.dist(words).list, temp, r)));
    el.querySelector('#nt-ten').addEventListener('click', () => { for (let i = 0; i < 10; i++) words.push(sampleFrom(LM.dist(words).list, temp, r)); draw(words[words.length - 1]); });
    function draw(last) {
      el.querySelector('#nt-tv').textContent = temp.toFixed(1);
      el.querySelector('#nt-txt').innerHTML = words.map((w, i) => i === words.length - 1 && last ? `<span style="background:var(--t);color:var(--t-on);padding:0 .12em">${esc(w)}</span>` : esc(w)).join(' ');
      const d = LM.dist(words);
      el.querySelector('#nt-b').innerHTML = bars(d.list.slice(0, 7).map(([w, p], i) => [w, p, i === 0]), Math.max(.3, d.list[0][1]));
      el.querySelector('#nt-say').innerHTML = `Context used: <b>${d.src}</b>. ${d.src === 'pairs of words' ? 'It has seen these last two words together before, so its guess is specific.' : d.src === 'single words' ? 'It has never seen the last two words together, so it backs off to the last word alone. The guess gets vaguer.' : 'It has never seen even the last word, so it falls back on how common each word is overall: a confident-sounding guess with nothing behind it.'} ${temp <= .05 ? 'At temperature 0 sampling always picks the top word.' : temp > 1.3 ? 'High temperature flattens the odds, so unlikely words get picked often.' : ''}`;
    }
    words = STARTS[1].split(' '); draw();
  }

  /* ---------- Plate 4: chat request ---------- */
  function chat(el) {
    const SYS = 'You are a concise assistant for Spoke & Chain bike shop. Answer in two sentences or fewer.';
    const TURNS = [['Do you fix e-bikes?', 'Yes, we service most e-bike brands, including motors and batteries.'],
      ['How long does a tune-up take?', 'A standard tune-up takes about two days; an express one is same-day if you drop it off before 10am.'],
      ['What does the express one cost?', 'The express tune-up is $95, and parts are extra.'],
      ['Can I book for Saturday?', 'Saturday mornings are open; reply with a time and your bike model and we will hold a slot.'],
      ['Thanks! It is a 2023 model, 9am please.', 'Booked: Saturday at 9am for your 2023 e-bike. See you then.']];
    let n = 1;
    const est = s => Math.ceil(s.length / 4);
    el.innerHTML = `<div class="ctrls"><button type="button" class="pbtn go" id="ch-s">Send the next turn</button><button type="button" class="pbtn" id="ch-r">New conversation</button></div>
      <div class="split" style="grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)"><div><div class="lbl" style="margin-bottom:6px" id="ch-h"></div><pre id="ch-j" style="margin:0;max-height:360px;overflow:auto;background:#111;color:#F2EFE6;padding:14px 16px;font:13px/1.55 var(--mono);border:2px solid var(--ink)"></pre></div>
      <div><div class="lbl" style="margin-bottom:8px">Input tokens per request</div><div id="ch-b"></div><div class="readout" id="ch-r2"></div><p class="say" id="ch-say"></p></div></div>`;
    function body(k) {
      const msgs = [];
      TURNS.slice(0, k).forEach(([u, a], i) => { msgs.push({ role: 'user', content: u }); if (i < k - 1) msgs.push({ role: 'assistant', content: a }); });
      return { model: 'some-model-name', max_tokens: 300, system: SYS, messages: msgs };
    }
    const inTok = k => est(JSON.stringify(body(k)));
    function draw() {
      const b = body(n), json = JSON.stringify(b, null, 2);
      el.querySelector('#ch-h').textContent = `Request ${n}: what the app sends`;
      el.querySelector('#ch-j').innerHTML = esc(json).replace(/("role": )"(user|assistant)"/g, (m, a, r) => `${a}<span style="color:${r === 'user' ? '#C6F432' : '#FF5FAE'}">"${r}"</span>`) + `\n\n<span style="color:#8F8A80">// reply: "${esc(TURNS[n - 1][1])}"</span>`;
      const rows = []; for (let k = 1; k <= TURNS.length; k++) rows.push([`Request ${k}`, k <= n ? inTok(k) : 0, k === n]);
      el.querySelector('#ch-b').innerHTML = bars(rows, inTok(TURNS.length), 0);
      let tot = 0; for (let k = 1; k <= n; k++) tot += inTok(k);
      el.querySelector('#ch-r2').innerHTML = `<div><small>This request</small><b class="t">${inTok(n)}</b></div><div><small>All requests so far</small><b>${tot}</b></div><div><small>Remembered by the model</small><b>0</b></div>`;
      el.querySelector('#ch-say').textContent = n === 1 ? 'The first request carries the system prompt and one question.' : `Request ${n} resends the system prompt and all ${n - 1} earlier exchange${n > 2 ? 's' : ''}. The model has no memory of them; it reads them again.`;
      el.querySelector('#ch-s').disabled = n >= TURNS.length;
    }
    el.querySelector('#ch-s').addEventListener('click', () => { n = Math.min(TURNS.length, n + 1); draw(); });
    el.querySelector('#ch-r').addEventListener('click', () => { n = 1; draw(); });
    draw();
  }

  /* ---------- Plate 5: BPE tokenizer ---------- */
  function bpe(el, root) {
    const text = [...root.querySelectorAll('.col p, .col li, .opener p:not(.orig)')].map(e => e.textContent).join(' ');
    const words = {}; (text.match(/ ?[A-Za-z]+|[0-9]|[^\sA-Za-z0-9]/g) || []).forEach(w => { words[w] = (words[w] || 0) + 1; });
    let vocab = Object.entries(words).map(([w, c]) => [[...w], c]);
    const merges = [], MAX = 400;
    for (let m = 0; m < MAX; m++) {
      const pc = new Map();
      for (const [sym, c] of vocab) for (let i = 0; i < sym.length - 1; i++) { const k = sym[i] + '\u0001' + sym[i + 1]; pc.set(k, (pc.get(k) || 0) + c); }
      let best = null, bc = 1; for (const [k, c] of pc) if (c > bc) { bc = c; best = k; }
      if (!best) break;
      const [a, b] = best.split('\u0001'); merges.push([a, b, bc]);
      vocab = vocab.map(([sym, c]) => { const o = []; for (let i = 0; i < sym.length; i++) { if (i < sym.length - 1 && sym[i] === a && sym[i + 1] === b) { o.push(a + b); i++; } else o.push(sym[i]); } return [o, c]; });
    }
    const rank = new Map(merges.map(([a, b], i) => [a + '\u0001' + b, i]));
    function tokenize(s, k) {
      const out = [];
      for (const w of (s.match(/ ?[A-Za-zÀ-ɏ]+| ?[^\s]|\s/g) || [])) {
        let sym = [...w];
        for (;;) { let bi = -1, br = Infinity; for (let i = 0; i < sym.length - 1; i++) { const r = rank.get(sym[i] + '\u0001' + sym[i + 1]); if (r !== undefined && r < k && r < br) { br = r; bi = i; } } if (bi < 0) break; sym.splice(bi, 2, sym[bi] + sym[bi + 1]); }
        out.push(...sym);
      }
      return out;
    }
    const SAMPLES = ['The model predicts the next token, one piece at a time.', 'Tokenization explains why pricing varies.', 'El modelo predice la siguiente palabra.', 'Order 4417 shipped on 2026-12-13.', 'const total = price * 1.08;'];
    let k = 200, inp = SAMPLES[0];
    el.innerHTML = `<div class="ctrls" id="bp-s"></div><input class="inp" id="bp-i" aria-label="Text to tokenize"><div class="ctrls" style="margin-top:14px"><label for="bp-k">Merges learned</label><input type="range" id="bp-k" min="0" max="${merges.length}" value="${k}"><b id="bp-kv" style="font-family:var(--label)"></b></div>
      <div id="bp-t" style="display:flex;flex-wrap:wrap;gap:4px;font:15px var(--mono);padding:12px;border:2px solid var(--ink);background:var(--paper);min-height:56px"></div>
      <div class="readout" id="bp-r"></div><div class="split" style="margin-top:12px"><p class="say" id="bp-say" style="margin-top:0"></p><div><div class="lbl" style="margin-bottom:6px">Latest merges</div><div id="bp-m" style="display:flex;flex-wrap:wrap;gap:4px;font:13px var(--mono)"></div></div></div>`;
    const sel = el.querySelector('#bp-s'); sel.appendChild(seg(['English', 'Short', 'Spanish', 'Numbers', 'Code'], 'English', v => { inp = SAMPLES[['English', 'Short', 'Spanish', 'Numbers', 'Code'].indexOf(v)]; i.value = inp; draw(); }));
    const i = el.querySelector('#bp-i'); i.value = inp; i.addEventListener('input', () => { inp = i.value; draw(); });
    const sl = el.querySelector('#bp-k'); sl.addEventListener('input', () => { k = +sl.value; draw(); });
    const COL = ['var(--t-tint)', 'color-mix(in oklab,var(--p1) 30%,var(--paper))', 'color-mix(in oklab,var(--p2) 35%,var(--paper))'];
    const show = t => esc(t).replace(/ /g, '<span style="opacity:.45">·</span>');
    function draw() {
      el.querySelector('#bp-kv').textContent = k;
      const toks = tokenize(inp, k), chars = inp.length;
      el.querySelector('#bp-t').innerHTML = toks.map((t, j) => `<span style="padding:3px 4px;border:1.5px solid var(--ink);background:${COL[j % 3]};white-space:pre">${show(t)}</span>`).join('');
      el.querySelector('#bp-r').innerHTML = `<div><small>Characters</small><b>${chars}</b></div><div><small>Tokens</small><b class="t">${toks.length}</b></div><div><small>Characters per token</small><b>${toks.length ? (chars / toks.length).toFixed(1) : '0'}</b></div>`;
      el.querySelector('#bp-m').innerHTML = merges.slice(Math.max(0, k - 12), k).reverse().map(([a, b]) => `<span style="border:1.5px solid var(--rule);padding:2px 5px">${show(a)}+${show(b)}</span>`).join('') || '<span class="hint" style="margin:0">None yet: every character is its own token</span>';
      el.querySelector('#bp-say').innerHTML = k === 0 ? 'With no merges, every character is a token: long and wasteful.' : inp === SAMPLES[2] ? 'Spanish splits into more, smaller pieces than English, because this tokenizer learned its merges from English text. Real tokenizers show the same effect, more mildly.' : inp === SAMPLES[3] || inp === SAMPLES[4] ? 'Digits and symbols stay small: this tokenizer saw few of them. Real tokenizers handle numbers and code with special rules and more data.' : `Common words such as "${toks.find(t => t.trim().length > 3) || 'the'}" have become single tokens. Rare words still break into pieces.`;
    }
    draw();
  }

  /* ---------- Plate 6: bill ---------- */
  function bill(el) {
    const P = { 'Small model': [0.25, 1.25], 'Mid model': [3, 15], 'Large model': [15, 75] };
    let model = 'Mid model'; const v = { sys: 1200, turn: 250, turns: 12, convs: 2000 };
    const S = [['sys', 'System prompt tokens', 0, 6000, 100], ['turn', 'Tokens per exchange', 50, 1000, 50], ['turns', 'Exchanges per chat', 1, 40, 1], ['convs', 'Chats per day', 100, 50000, 100]];
    el.innerHTML = `<div class="ctrls" id="bl-m"></div><div class="split"><div id="bl-s" style="display:grid;gap:8px"></div><div><div class="lbl" style="margin-bottom:6px">Input tokens sent on each exchange of one chat</div><div id="bl-c"></div></div></div><div class="readout" id="bl-r"></div><p class="say" id="bl-say"></p>`;
    el.querySelector('#bl-m').appendChild(seg(Object.keys(P).map(k => `${k} ($${P[k][0]} / $${P[k][1]})`), `${model} ($${P[model][0]} / $${P[model][1]})`, x => { model = x.split(' (')[0]; draw(); }));
    el.querySelector('#bl-s').innerHTML = S.map(([k, l, lo, hi, st]) => `<label style="display:grid;grid-template-columns:minmax(0,1fr) 70px;gap:2px 10px;font:700 12px var(--label);text-transform:uppercase;letter-spacing:.03em"><span>${l}</span><b id="bl-${k}v" style="text-align:right"></b><input type="range" id="bl-${k}" min="${lo}" max="${hi}" step="${st}" value="${v[k]}" style="grid-column:1/-1;width:100%"></label>`).join('');
    S.forEach(([k]) => { const i = el.querySelector('#bl-' + k); i.addEventListener('input', () => { v[k] = +i.value; draw(); }); });
    function draw() {
      S.forEach(([k]) => el.querySelector(`#bl-${k}v`).textContent = fmt(v[k]));
      const [pi, po] = P[model], u = v.turn * .4, o = v.turn * .6;
      const per = []; let inT = 0; for (let k = 1; k <= v.turns; k++) { const t = v.sys + (k - 1) * v.turn + u; per.push(t); inT += t; }
      const outT = v.turns * o, chat = inT / 1e6 * pi + outT / 1e6 * po, flat = (v.turns * (v.sys + u)) / 1e6 * pi + outT / 1e6 * po;
      const mx = Math.max(...per), W = 420, H = 120, bw = W / per.length;
      el.querySelector('#bl-c').innerHTML = `<svg viewBox="0 0 ${W} ${H + 18}" style="width:100%;font-family:var(--label)" role="img" aria-label="Input tokens per exchange">${per.map((t, k) => { const h = t / mx * H, hs = v.sys / mx * H; return `<rect x="${k * bw + 1}" y="${H - h}" width="${bw - 2}" height="${h - hs}" fill="var(--t)" stroke="var(--ink)" stroke-width="1.5"/><rect x="${k * bw + 1}" y="${H - hs}" width="${bw - 2}" height="${hs}" fill="var(--ink)"/>`; }).join('')}<text x="0" y="${H + 14}" font-size="10" fill="var(--ink2)">exchange 1</text><text x="${W}" y="${H + 14}" text-anchor="end" font-size="10" fill="var(--ink2)">${v.turns}</text></svg><p class="hint" style="margin-top:2px"><i class="sw k"></i>System prompt <i class="sw t" style="margin-left:10px"></i>Conversation history</p>`;
      el.querySelector('#bl-r').innerHTML = `<div><small>Per chat</small><b>${money(chat)}</b></div><div><small>Per day</small><b>${money(chat * v.convs)}</b></div><div><small>Per month (30 days)</small><b class="t">${money(chat * v.convs * 30)}</b></div><div><small>Input tokens per chat</small><b>${fmt(inT)}</b></div>`;
      el.querySelector('#bl-say').innerHTML = `Resending history makes each chat cost <b>${(chat / flat).toFixed(1)}×</b> what it would if every exchange stood alone. ${v.sys > 2 * v.turn ? 'The system prompt is a large share of every request: a prime target for prompt caching.' : ''}`;
    }
    draw();
  }

  /* ---------- Plate 7: context window ---------- */
  function windowPlate(el) {
    const GOAL = ['Goal: plan 5 days in Lisbon under $1,500. Vegetarian. No flights before 9am.', 120];
    const TOPICS = ['Which neighbourhood to stay in?', 'Best day trip from Lisbon?', 'Is a transit card worth it?', 'Vegetarian dinner near Alfama?', 'Can we fit in Sintra and Cascais?', 'What about fado on day 3?', 'Rainy-day backup plans?', 'Museum passes: worth it?', 'Airport to hotel: metro or taxi?', 'Rearrange days 2 and 4?'];
    const WIN = 1000;
    let msgs, strat = 'Drop the oldest', r;
    const reset = () => { r = rng(9); msgs = [GOAL.concat('goal')]; for (let i = 0; i < 3; i++) addTurn(); draw(); };
    function addTurn() { const i = msgs.length - 1; msgs.push([TOPICS[i % TOPICS.length], 110 + Math.floor(r() * 90), 'turn']); }
    el.innerHTML = `<div class="ctrls" id="wn-s"></div><div class="ctrls"><button type="button" class="pbtn go" id="wn-a">Add an exchange</button><button type="button" class="pbtn" id="wn-r">Start over</button></div><div id="wn-v"></div><div class="readout" id="wn-r2"></div><p class="say" id="wn-say"></p>`;
    el.querySelector('#wn-s').appendChild(seg(['Drop the oldest', 'Summarise old turns', 'Pin the goal, drop the oldest'], strat, v => { strat = v; draw(); }));
    el.querySelector('#wn-a').addEventListener('click', () => { addTurn(); draw(); });
    el.querySelector('#wn-r').addEventListener('click', reset);
    function fit() {
      const total = msgs.reduce((a, m) => a + m[1], 0) + 150; // 150 reserved for the reply
      if (total <= WIN) return msgs.map(m => [...m, 'in']);
      const out = msgs.map(m => [...m, 'out']);
      if (strat === 'Summarise old turns') {
        let used = 150 + 90, keep = []; for (let i = msgs.length - 1; i >= 0; i--) { if (used + msgs[i][1] > WIN) break; used += msgs[i][1]; keep.push(i); }
        const firstKept = Math.min(...keep);
        return [['Summary of earlier turns' + (firstKept > 0 ? ': trip to Lisbon, ' + (firstKept - 1) + ' topics covered' : ''), 90, 'sum', 'in'], ...msgs.map((m, i) => [...m, keep.includes(i) ? 'in' : 'gone']).filter(m => m[3] === 'in')];
      }
      const pin = strat.startsWith('Pin');
      let used = 150 + (pin ? msgs[0][1] : 0);
      if (pin) out[0][3] = 'in';
      for (let i = msgs.length - 1; i >= (pin ? 1 : 0); i--) { if (used + msgs[i][1] > WIN) break; used += msgs[i][1]; out[i][3] = 'in'; }
      return out;
    }
    function draw() {
      const f = fit(), inW = f.filter(m => m[3] === 'in'), used = inW.reduce((a, m) => a + m[1], 0) + 150;
      const goalIn = inW.some(m => m[2] === 'goal'), sum = inW.some(m => m[2] === 'sum');
      el.querySelector('#wn-v').innerHTML = `<div style="display:grid;gap:4px">${f.map(([t, n, kind, st]) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 64px;gap:10px;align-items:center;padding:7px 10px;border:2px ${st === 'in' ? 'solid' : 'dashed'} var(--ink);background:${st !== 'in' ? 'transparent' : kind === 'goal' ? 'var(--t)' : kind === 'sum' ? 'var(--t-tint)' : 'var(--paper)'};color:${kind === 'goal' && st === 'in' ? 'var(--t-on)' : 'var(--ink)'};opacity:${st === 'in' ? 1 : .4};font:500 14px var(--disp)"><span>${kind === 'goal' ? '<b>' + esc(t) + '</b>' : esc(t)}${st !== 'in' ? ' <span class="lbl">(dropped)</span>' : ''}</span><span class="lbl" style="text-align:right">${n} tok</span></div>`).join('')}<div style="padding:7px 10px;border:2px dotted var(--ink);font:700 12px var(--label);text-transform:uppercase;display:flex;justify-content:space-between"><span>Room for the reply</span><span>150 tok</span></div></div>`;
      el.querySelector('#wn-r2').innerHTML = `<div><small>Window used</small><b>${Math.min(used, WIN)} / ${WIN}</b></div><div><small>Original goal visible</small><b class="t">${goalIn ? 'Yes' : sum ? 'Only in summary' : 'No'}</b></div>`;
      el.querySelector('#wn-say').textContent = used <= WIN && f.every(m => m[3] === 'in') ? 'Everything still fits. Keep adding exchanges.' : strat === 'Drop the oldest' ? (goalIn ? 'Older turns are being dropped from the top.' : 'The goal was the oldest message, so it went first. The model no longer knows the budget or that you are vegetarian.') : strat.startsWith('Pin') ? 'The app always keeps the goal and drops the oldest ordinary turns. This is roughly what good chat apps and agents do.' : 'Old turns are squeezed into a short summary. The gist survives, but exact details such as "$1,500" may not.';
    }
    reset();
  }

  /* ---------- Plate 8: guess or abstain ---------- */
  function hallu(el) {
    let know = 70, scoring = 'Accuracy only';
    el.innerHTML = `<div class="ctrls" id="hl-s"></div><div class="ctrls"><label for="hl-k">Questions the model actually knows</label><input type="range" id="hl-k" min="20" max="95" step="5" value="70"><b id="hl-kv" style="font-family:var(--label)"></b></div><div class="split" id="hl-v"></div><p class="say" id="hl-say"></p>`;
    el.querySelector('#hl-s').appendChild(seg(['Accuracy only', 'Wrong answers cost a point'], scoring, v => { scoring = v; draw(); }));
    const k = el.querySelector('#hl-k'); k.addEventListener('input', () => { know = +k.value; draw(); });
    function sim(strategy) {
      const r = rng(23); let right = 0, wrong = 0, idk = 0;
      for (let q = 0; q < 100; q++) { const knows = q < know; if (knows) { right++; continue; } if (strategy === 'abstain') { idk++; continue; } if (r() < .25) right++; else wrong++; }
      const score = scoring === 'Accuracy only' ? right : right - wrong;
      return { right, wrong, idk, score };
    }
    function card(t, s, win) {
      return `<div style="border:var(--bw) solid var(--ink);padding:14px;background:${win ? 'var(--t)' : 'var(--paper)'};color:${win ? 'var(--t-on)' : 'var(--ink)'}"><b style="font:700 18px var(--disp);text-transform:uppercase">${t}</b>${win ? ' <span class="lbl" style="background:#111;color:#fff;padding:3px 6px;margin-left:6px">Wins</span>' : ''}
        <div style="display:grid;grid-template-columns:repeat(20,1fr);gap:2px;margin:12px 0">${Array.from({ length: 100 }, (_, i) => { const c = i < s.right ? 'r' : i < s.right + s.wrong ? 'w' : 'i'; return `<i style="aspect-ratio:1;border:1px solid #111;background:${c === 'r' ? '#111' : c === 'w' ? 'var(--pink)' : 'transparent'}"></i>`; }).join('')}</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px 18px;font:700 12px var(--label);text-transform:uppercase"><span>Right ${s.right}</span><span>Made up ${s.wrong}</span><span>"I don't know" ${s.idk}</span><span>Score ${s.score}</span></div></div>`;
    }
    function draw() {
      el.querySelector('#hl-kv').textContent = know + '%';
      const g = sim('guess'), a = sim('abstain');
      el.querySelector('#hl-v').innerHTML = card('Always guesses', g, g.score > a.score) + card('Says "I don\'t know"', a, a.score > g.score);
      el.querySelector('#hl-say').innerHTML = scoring === 'Accuracy only' ? `Scored on accuracy alone, the guesser wins (${g.score} to ${a.score}) while inventing <b>${g.wrong}</b> wrong answers. A leaderboard would rank it higher, and training on such scores teaches models to guess.` : `When a made-up answer costs a point, admitting uncertainty ${a.score >= g.score ? 'wins' : 'nearly ties'} (${a.score} to ${g.score}). Change the incentive and honest abstention stops being a losing strategy.`;
    }
    draw();
  }

  const PL = { cover, history, glossary, nexttoken, chat, bpe, bill, window: windowPlate, hallu };
  function init(root) {
    stops.forEach(f => f()); stops = [];
    root.querySelectorAll('[data-plate]').forEach(el => { const f = PL[el.dataset.plate]; if (!f) return; try { f(el, root); } catch (e) { console.error('plate', el.dataset.plate, e); el.innerHTML = '<p class="hint">This plate could not start in this browser.</p>'; } });
  }
  return { init, stop() { stops.forEach(f => f()); stops = []; } };
})();
