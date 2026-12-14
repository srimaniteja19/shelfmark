window.SM_PLATES = (() => {
  const { esc, seg, readout, quiz } = SMK;

  /* ---------- text helpers (shared by plates) ---------- */
  const sentences = t => (t.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+["”’)]?|[^.!?]+$/g) || []).map(s => s.trim()).filter(s => /[A-Za-z]/.test(s));
  const words = t => t.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  const syl = w => { w = w.toLowerCase().replace(/[^a-z]/g, ''); if (w.length <= 3) return 1; w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, ''); const m = w.match(/[aeiouy]{1,2}/g); return Math.max(1, m ? m.length : 1); };
  const INFLATED = { 'utilise': 'use', 'utilize': 'use', 'utilisation': 'use', 'utilization': 'use', 'commence': 'start', 'facilitate': 'help', 'in order to': 'to', 'with regard to': 'about', 'with respect to': 'about', 'prior to': 'before', 'subsequent to': 'after', 'endeavour': 'try', 'endeavor': 'try', 'approximately': 'about', 'sufficient': 'enough', 'additional': 'more', 'assistance': 'help', 'demonstrate': 'show', 'leverage': 'use', 'at this point in time': 'now', 'due to the fact that': 'because', 'in the event that': 'if', 'a number of': 'some', 'terminate': 'end', 'obtain': 'get', 'it has been determined that': 'we found that', 'make a decision': 'decide', 'conduct an investigation': 'investigate', 'at the earliest possible opportunity': 'soon', 'going forward': '(cut)', 'in terms of': '(rephrase)' };
  const PASSIVE = /\b(am|is|are|was|were|be|been|being)\s+(?:\w+ly\s+)?(\w+(?:ed|en)|made|done|built|sent|kept|set|put|run)\b/gi;

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    const A = 'It has been determined that the utilisation of the legacy endpoint should be discontinued at the earliest possible opportunity.', B = 'Please stop using the old endpoint soon.';
    el.innerHTML = `<div style="max-width:420px;margin:0 auto"><p id="cb-t" style="margin:0;font:700 clamp(17px,2.1vw,24px)/1.3 var(--disp);letter-spacing:-.02em;min-height:5.2em;transition:opacity .4s"></p><div class="lbl" id="cb-l" style="margin-top:12px"></div></div>`;
    let k = 0;
    const draw = () => { const t = k % 2 ? B : A, p = el.querySelector('#cb-t'); p.style.opacity = 0; setTimeout(() => { p.textContent = t; p.style.opacity = 1; }, 250); const w = words(t).length; el.querySelector('#cb-l').textContent = `${w} words · ${k % 2 ? 'plain' : 'inflated'}`; k++; };
    draw(); T.every(draw, 2600);
  }

  /* ---------- Plate 1: plain-language checker ---------- */
  const SAMPLES = {
    'Before': 'It has been determined that the utilisation of the legacy authentication endpoint should be discontinued at the earliest possible opportunity, due to the fact that a number of security vulnerabilities have been identified by the platform team in the course of a review that was conducted subsequent to the incident in March. In order to facilitate a smooth transition, additional documentation will be provided prior to the commencement of the migration. Teams are requested to make a decision regarding their timeline and to inform the platform team accordingly.',
    'After': 'Please stop using the old login endpoint by 31 January. The platform team found security holes in it while reviewing March’s incident. We’ll publish a migration guide next week. Reply in #platform with your planned date so we can help you move.'};
  function plain(el) {
    el.innerHTML = `<div class="ctrls" id="pl-s"></div><label class="lbl" for="pl-in" style="display:block;margin-bottom:6px">Your text (editable)</label><textarea id="pl-in" rows="6" style="width:100%;box-sizing:border-box;border:2px solid var(--ink);background:var(--paper);color:var(--ink);padding:10px 12px;font:14.5px/1.55 var(--read);resize:vertical"></textarea><div class="lbl" style="margin:14px 0 6px">Flags</div><div id="pl-v" style="border:2px solid var(--ink);padding:12px 14px;font:400 15px/1.75 var(--read)"></div><div class="hint">Underlined: sentences over 25 words. Shaded: likely passive voice. Boxed: inflated words (hover for a plainer one).</div><div id="pl-o"></div>`;
    const ta = el.querySelector('#pl-in');
    el.querySelector('#pl-s').appendChild(seg(Object.keys(SAMPLES), 'Before', v => { ta.value = SAMPLES[v]; draw(); }));
    ta.value = SAMPLES.Before; ta.addEventListener('input', draw);
    function draw() {
      const t = ta.value, S = sentences(t), W = words(t), sy = W.reduce((a, w) => a + syl(w), 0);
      const wps = W.length / Math.max(1, S.length), spw = sy / Math.max(1, W.length), flesch = 206.835 - 1.015 * wps - 84.6 * spw;
      let nPass = 0, nInf = 0, nLong = 0;
      const html = S.map(s => { const n = words(s).length; let h = esc(s);
        Object.keys(INFLATED).sort((a, b) => b.length - a.length).forEach(k => { h = h.replace(new RegExp(`\\b(${k})\\b`, 'gi'), m => { nInf++; return `<span title="Try: ${INFLATED[k]}" style="outline:2px solid var(--ink);outline-offset:1px;padding:0 2px">${m}</span>`; }); });
        h = h.replace(PASSIVE, m => { nPass++; return `<span style="background:var(--t-tint)">${m}</span>`; });
        if (n > 25) { nLong++; h = `<span style="text-decoration:underline;text-decoration-color:var(--t);text-decoration-thickness:3px;text-underline-offset:3px">${h}</span>`; }
        return h; }).join(' ');
      el.querySelector('#pl-v').innerHTML = html || '<span class="hint">Type something.</span>';
      const band = flesch >= 70 ? 'Easy' : flesch >= 60 ? 'Plain' : flesch >= 50 ? 'Fairly hard' : flesch >= 30 ? 'Hard' : 'Very hard';
      el.querySelector('#pl-o').innerHTML = readout([['Reading ease (Flesch)', W.length ? Math.round(flesch) + ' · ' + band : '—', flesch >= 60], ['Words per sentence', wps.toFixed(1)], ['Long sentences', nLong], ['Passive', nPass], ['Inflated words', nInf]]);
    }
    draw();
  }

  /* ---------- Plate 2: hand-waving finder ---------- */
  const NOTE = `Proposal: move search to the new cluster

We should simply move the search index to the new cluster. It will obviously be faster, and the migration is just a matter of re-indexing. Costs should be fine. We'll handle the edge cases somehow, and the old cluster can be turned off soon. A few teams depend on it, but they can easily switch. Rollback: TBD.`;
  const VAGUE = ['simply', 'just', 'obviously', 'clearly', 'easily', 'somehow', 'soon', 'should be fine', 'a few', 'some', 'many', 'faster', 'better', 'etc', 'trivially', 'of course', 'basically', 'probably'];
  function handwave(el) {
    el.innerHTML = `<label class="lbl" for="hw-in" style="display:block;margin-bottom:6px">Design note (editable)</label><textarea id="hw-in" rows="8" style="width:100%;box-sizing:border-box;border:2px solid var(--ink);background:var(--paper);color:var(--ink);padding:10px 12px;font:14px/1.55 var(--read);resize:vertical"></textarea><div class="split" style="margin-top:12px"><div id="hw-v" style="border:2px solid var(--ink);padding:12px 14px;font:400 14.5px/1.7 var(--read);white-space:pre-wrap"></div><div><div class="lbl" style="margin-bottom:6px">Questions a reader will ask</div><ul id="hw-q" style="margin:0;padding-left:1.2em;font:400 14.5px/1.55 var(--read)"></ul></div></div><div id="hw-o"></div>`;
    const ta = el.querySelector('#hw-in'); ta.value = NOTE; ta.addEventListener('input', draw);
    const Q = { 'simply': 'What makes it simple? What could go wrong?', 'just': 'Is it really only that? What else is involved?', 'obviously': 'Why is it obvious? Show the evidence.', 'faster': 'How much faster, measured how?', 'should be fine': 'What will it cost, in numbers?', 'somehow': 'How, specifically?', 'soon': 'By what date?', 'a few': 'Which teams, exactly?', 'easily': 'Have you asked them? What do they need to change?' };
    function draw() {
      const t = ta.value; let h = esc(t); const found = new Set();
      VAGUE.sort((a, b) => b.length - a.length).forEach(v => { h = h.replace(new RegExp(`\\b(${v})\\b`, 'gi'), m => { found.add(v); return `<mark style="background:var(--t);color:var(--t-on);padding:0 2px">${m}</mark>`; }); });
      h = h.replace(/\b(TBD|TODO|\?\?\?)\b/g, m => { found.add('TBD'); return `<mark style="background:var(--ink);color:var(--paper);padding:0 2px">${m}</mark>`; });
      el.querySelector('#hw-v').innerHTML = h;
      const nums = (t.match(/\d/g) || []).length;
      const qs = [...found].map(v => v === 'TBD' ? 'The rollback plan is missing. What happens if this goes wrong?' : Q[v] || `What does “${v}” mean here, concretely?`);
      if (!nums) qs.push('There are no numbers at all: how big, how fast, how much, by when?');
      el.querySelector('#hw-q').innerHTML = qs.map(q => `<li>${esc(q)}</li>`).join('') || '<li style="list-style:none;margin-left:-1.2em">Nothing flagged. Now ask a colleague what they’d question.</li>';
      el.querySelector('#hw-o').innerHTML = readout([['Vague words', [...found].filter(f => f !== 'TBD').length, found.size === 0], ['Numbers in the note', nums ? 'Yes' : 'None', nums > 0], ['Open questions', qs.length]]);
    }
    draw();
  }

  /* ---------- Plate 3: pick the picture ---------- */
  const KINDS = ['Boxes and arrows', 'Flowchart', 'Line chart', 'Bar chart', 'Table', 'Scatter plot'];
  const MSG = [
    ['Checkout calls auth, inventory and payments; payments calls the bank.', 0, 'It’s about how parts connect, which is exactly what boxes and arrows show.'],
    ['The error rate jumped after Tuesday’s release.', 2, 'It’s a change over time with a moment that matters; a line with the release marked shows the jump instantly.'],
    ['Which of five regions has the slowest page loads?', 3, 'Comparing amounts across categories: a sorted bar chart puts the answer at the top.'],
    ['What happens when a refund request arrives, including the approval branch.', 1, 'Steps in order, with a decision: that is a flowchart.'],
    ['Three vendors compared on price, uptime promise, data residency and SDKs.', 4, 'Several options against several criteria, many of them not numbers: a table lets readers scan both ways.'],
    ['Bigger prompts make responses slower.', 5, 'A relationship between two quantities: each request is a dot, and the trend shows.']];
  const WHY_NOT = ['shows connections, but there are none here to show', 'implies steps and decisions in sequence', 'implies change over a continuous axis such as time', 'compares amounts across categories', 'organises options against criteria', 'shows how two numeric quantities relate'];
  function drawKind(k) {
    const S = (b) => `<svg viewBox="0 0 220 120" style="width:100%;max-width:260px;display:block;border:2px solid var(--ink);background:var(--paper)">${b}</svg>`, K = 'var(--ink)', T = 'var(--t)';
    if (k === 0) return S(`<rect x="10" y="48" width="50" height="24" fill="${T}" stroke="${K}" stroke-width="2"/>${[14, 48, 82].map(y => `<rect x="90" y="${y}" width="50" height="22" fill="var(--paper)" stroke="${K}" stroke-width="2"/><path d="M60 60L90 ${y + 11}" stroke="${K}" stroke-width="2"/>`).join('')}<rect x="165" y="82" width="45" height="22" fill="var(--paper)" stroke="${K}" stroke-width="2"/><path d="M140 93H165" stroke="${K}" stroke-width="2"/>`);
    if (k === 1) return S(`<rect x="10" y="10" width="60" height="22" fill="${T}" stroke="${K}" stroke-width="2"/><path d="M40 32V44" stroke="${K}" stroke-width="2"/><path d="M40 44L60 60L40 76L20 60Z" fill="var(--paper)" stroke="${K}" stroke-width="2"/><path d="M60 60H110" stroke="${K}" stroke-width="2"/><rect x="110" y="49" width="60" height="22" fill="var(--paper)" stroke="${K}" stroke-width="2"/><path d="M40 76V92" stroke="${K}" stroke-width="2"/><rect x="10" y="92" width="60" height="22" fill="var(--paper)" stroke="${K}" stroke-width="2"/>`);
    if (k === 2) return S(`<path d="M15 105H210M15 105V10" stroke="${K}" stroke-width="2"/><path d="M15 90L45 88L75 91L105 87L125 50L155 46L185 48L210 45" fill="none" stroke="${T}" stroke-width="4"/><path d="M118 15V105" stroke="${K}" stroke-dasharray="4 3"/>`);
    if (k === 3) return S(`${[90, 70, 55, 40, 25].map((w, i) => `<rect x="15" y="${10 + i * 21}" width="${w * 2}" height="15" fill="${i ? 'var(--paper)' : T}" stroke="${K}" stroke-width="2"/>`).join('')}`);
    if (k === 4) return S(`${[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => `<rect x="${10 + c * 50}" y="${10 + r * 25}" width="50" height="25" fill="${r === 0 ? T : 'var(--paper)'}" stroke="${K}" stroke-width="1.5"/>`).join('')).join('')}`);
    return S(`<path d="M15 105H210M15 105V10" stroke="${K}" stroke-width="2"/>${Array.from({ length: 22 }, (_, i) => { const x = 25 + i * 8.5, y = 95 - i * 3.6 + ((i * 37) % 17) - 8; return `<circle cx="${x}" cy="${y}" r="4" fill="${T}" stroke="${K}" stroke-width="1.2"/>`; }).join('')}`);
  }
  function picture(el) {
    const pick = new Array(MSG.length).fill(-1);
    el.innerHTML = `<div id="pc-l" style="display:grid;gap:12px"></div><div id="pc-o"></div>`;
    el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; pick[+b.dataset.m] = +b.dataset.k; draw(); });
    function draw() {
      el.querySelector('#pc-l').innerHTML = MSG.map(([m, ok, why], i) => { const p = pick[i];
        return `<div style="border:2px solid var(--ink);padding:10px 12px"><p style="margin:0 0 8px;font:700 15px/1.4 var(--disp)">“${esc(m)}”</p><div style="display:flex;flex-wrap:wrap;gap:6px">${KINDS.map((k, j) => `<button type="button" class="pbtn" data-m="${i}" data-k="${j}" aria-pressed="${p === j}" style="${p === j ? (j === ok ? 'background:var(--t);color:var(--t-on)' : 'background:var(--ink);color:var(--paper)') : ''}">${k}</button>`).join('')}</div>${p >= 0 ? `<div class="split" style="margin-top:10px;grid-template-columns:auto minmax(0,1fr);align-items:center">${drawKind(p)}<p style="margin:0;font:400 14.5px/1.5 var(--read)"><strong>${p === ok ? 'Good fit.' : 'Not the best fit.'}</strong> ${p === ok ? esc(why) : `A ${KINDS[p].toLowerCase()} ${WHY_NOT[p]}. Try a ${KINDS[ok].toLowerCase()}.`}</p></div>` : ''}</div>`; }).join('');
      const right = pick.filter((p, i) => p === MSG[i][1]).length;
      el.querySelector('#pc-o').innerHTML = readout([['Matched', right + ' of ' + MSG.length, right === MSG.length]]);
    }
    draw();
  }

  /* ---------- Plate 4: question builder ---------- */
  const PARTS = [
    ['goal', 'The goal', 'I’m trying to ship the pricing-page fix to production before tomorrow’s launch.', 'What are you trying to do?'],
    ['spec', 'The specifics', 'Since about 10:40, `deploy web --env prod` fails at the “push image” step with: “denied: requested access to the resource is denied”.', 'Which deploy? Broken how? Since when? What’s the exact error?'],
    ['tried', 'What I tried', 'I re-ran it twice and logged in to the registry again; staging deploys still work.', 'Have you tried logging in again? Does staging work?'],
    ['ask', 'A specific ask', 'Did the production registry permissions change today, and if so who can grant me push access?', 'What exactly do you need from me?'],
    ['urgency', 'Urgency', 'Not an emergency yet, but I need it working by 4 pm.', 'How urgent is this?']];
  function question(el) {
    const on = new Set();
    el.innerHTML = `<div class="ctrls" id="qb-t"></div><div class="split"><div><div class="lbl" style="margin-bottom:6px">Message</div><div id="qb-m" style="border:2px solid var(--ink);padding:12px 14px;font:400 14.5px/1.6 var(--read);min-height:120px"></div></div><div><div class="lbl" style="margin-bottom:6px">The helper has to ask first</div><ul id="qb-f" style="margin:0;padding-left:1.2em;font:400 14.5px/1.55 var(--read)"></ul></div></div><div id="qb-o"></div>`;
    el.querySelector('#qb-t').innerHTML = PARTS.map(([k, l]) => `<button type="button" class="pbtn" data-k="${k}" aria-pressed="false">${l}</button>`).join('');
    el.querySelector('#qb-t').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); b.classList.toggle('go', on.has(k)); draw(); });
    function draw() {
      const body = PARTS.filter(([k]) => on.has(k)).map(p => esc(p[2]).replace(/`([^`]+)`/g, '<code>$1</code>'));
      el.querySelector('#qb-m').innerHTML = body.length ? body.join(' ') : 'Hey, is the deploy thing broken?';
      const miss = PARTS.filter(([k]) => !on.has(k));
      el.querySelector('#qb-f').innerHTML = miss.map(p => `<li>${esc(p[3])}</li>`).join('') || '<li style="list-style:none;margin-left:-1.2em">Nothing. They can answer straight away.</li>';
      el.querySelector('#qb-o').innerHTML = readout([['Follow-ups before an answer', miss.length, miss.length === 0], ['Likely wait', miss.length === 0 ? 'one reply' : miss.length + 1 + ' round trips']]);
    }
    draw();
  }

  /* ---------- Plate 5: quiz ---------- */
  const QUIZ = [
    ['Where should the main request or conclusion go in a work message?', ['At the end, after the context', 'In the first sentence or two', 'In a separate follow-up message', 'In the subject line only'], 1, 'Busy readers may only read the start. Put the point first; background can follow for those who want it.'],
    ['Which rewrite of “a decision was made to conduct an investigation” is plainest?', ['An investigation was decided upon', 'We decided to investigate', 'The decision to investigate was made', 'It was decided an investigation would be conducted'], 1, 'Active voice, an actor (“we”), and the nouns turned back into verbs.'],
    ['What does a Flesch reading-ease score measure?', ['Whether the text is correct', 'How persuasive it is', 'Sentence length and word length, as a proxy for difficulty', 'How many readers finish it'], 2, 'It’s a formula over words per sentence and syllables per word. Useful for spotting dense text, blind to meaning.'],
    ['You can’t write your proposal’s conclusion in one sentence. What does that tell you?', ['You need a longer document', 'You haven’t worked out what you think yet', 'The reader won’t care', 'You should use slides'], 1, 'Writing exposes unfinished thinking. Work out the conclusion before polishing the document.'],
    ['Which words often hide an unexamined step?', ['“because” and “therefore”', '“simply”, “just” and “somehow”', '“we” and “you”', 'Numbers and dates'], 1, 'They assert that something is easy or will happen without saying how.'],
    ['You want to show which of eight services has the most incidents. Which picture?', ['Pie chart', 'Line chart', 'Sorted bar chart', 'Boxes and arrows'], 2, 'Comparing amounts across categories: sorted bars make the ranking obvious. Pies make close values hard to compare.'],
    ['What is the “XY problem”?', ['Asking about your attempted solution instead of your actual goal', 'Asking two questions at once', 'Asking without a deadline', 'Asking in a private message'], 0, 'Help gets aimed at X (the attempt) when the real problem is Y. State the goal.'],
    ['Why send the whole question in one message instead of “hi” first?', ['It’s more polite', 'It saves a round trip and lets anyone answer asynchronously', 'Messaging tools require it', 'It hides urgency'], 1, 'The helper can answer immediately, whenever they see it, without waiting for the actual question.']];
  const quizPlate = el => quiz(el, QUIZ);

  return SMK.plates({ cover, plain, handwave, picture, question, quiz: quizPlate });
})();
