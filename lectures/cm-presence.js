window.SM_PLATES = (() => {
  const { esc, readout, quiz } = SMK;

  /* chart data: monthly signups (thousands), made up */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const SERIES = [['North America', [42, 44, 47, 49, 52, 54, 57, 59, 61, 64, 66, 69]], ['Europe', [38, 40, 41, 43, 45, 46, 39, 35, 33, 31, 30, 29]], ['Asia Pacific', [20, 22, 25, 27, 29, 31, 33, 36, 38, 40, 43, 45]], ['Latin America', [12, 13, 13, 14, 15, 16, 16, 17, 18, 18, 19, 20]]];
  const PAL = ['#3FD0FF', '#FF3E9A', '#C6F432', '#FFE14D'];

  function drawChart(on, w = 560, h = 260, mini = false) {
    const L = 46, R = on.has('labels') ? 120 : 16, T = on.has('title') ? 46 : 22, B = on.has('legend') ? 54 : 30, X = i => L + i / 11 * (w - L - R), Y = v => T + (1 - v / 75) * (h - T - B);
    let s = on.has('border') ? '' : `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
    if (!on.has('grid')) for (let v = 0; v <= 75; v += 5) s += `<path d="M${L} ${Y(v)}H${w - R}" stroke="var(--ink)" stroke-width="${v % 25 ? .5 : 1}" opacity="${v % 25 ? .35 : .55}"/>`;
    else s += `<path d="M${L} ${Y(0)}H${w - R}" stroke="var(--ink)" stroke-width="1.5"/>`;
    [0, 25, 50, 75].forEach(v => s += `<text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="${mini ? 9 : 10}" font-family="var(--label)" fill="var(--ink)">${v}k</text>`);
    MONTHS.forEach((m, i) => { if (!on.has('grid') || i % 3 === 0) s += `<text x="${X(i)}" y="${h - B + 16}" text-anchor="middle" font-size="${mini ? 9 : 10}" font-family="var(--label)" fill="var(--ink)">${m}</text>`; });
    if (on.has('focus')) s += `<path d="M${X(5)} ${T}V${h - B}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 4"/><text x="${X(5) + 5}" y="${T + 12}" font-size="10" font-family="var(--label)" fill="var(--ink)">PRICE CHANGE</text>`;
    SERIES.forEach(([n, d], k) => { const hi = k === 1, col = on.has('focus') ? (hi ? '#FF3E9A' : '#9a978f') : PAL[k], sw = on.has('focus') ? (hi ? 4.5 : 2) : 2.5;
      s += `<path d="${d.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('')}" fill="none" stroke="${col}" stroke-width="${sw}"${!on.has('focus') ? '' : ''}/>`;
      if (!on.has('focus') && !on.has('border')) d.forEach((v, i) => s += `<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="${col}" stroke="var(--ink)" stroke-width=".8"/>`);
      if (on.has('labels')) s += `<text x="${X(11) + 6}" y="${Y(d[11]) + 4}" font-size="11" font-weight="${hi && on.has('focus') ? 700 : 400}" font-family="var(--disp)" fill="${on.has('focus') && !hi ? '#77746d' : 'var(--ink)'}">${n}</text>`; });
    if (on.has('legend')) SERIES.forEach(([n], k) => s += `<rect x="${L + k * 125}" y="${h - 20}" width="12" height="12" fill="${on.has('focus') ? (k === 1 ? '#FF3E9A' : '#9a978f') : PAL[k]}" stroke="var(--ink)"/><text x="${L + k * 125 + 17}" y="${h - 10}" font-size="10" font-family="var(--disp)" fill="var(--ink)">${n}</text>`);
    s += on.has('title') ? `<text x="${L}" y="20" font-size="15" font-weight="700" font-family="var(--disp)" fill="var(--ink)">Europe’s signups have fallen every month since the June price change</text><text x="${L}" y="36" font-size="11" font-family="var(--read)" fill="var(--ink)">Monthly signups by region, 2026, thousands</text>` : `<text x="${L}" y="16" font-size="12" font-weight="700" font-family="var(--disp)" fill="var(--ink)">Signups by region</text>`;
    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${w}px;display:block;background:var(--paper)" role="img" aria-label="Monthly signups by region">${s}</svg>`;
  }

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    const steps = [new Set(['legend']), new Set(['grid', 'border', 'legend']), new Set(['grid', 'border', 'labels']), new Set(['grid', 'border', 'labels', 'focus', 'title'])];
    let k = 0;
    const draw = () => { const on = new Set(steps[k % 4]); if (!on.has('legend') && !on.has('labels')) on.add('legend'); el.innerHTML = `<div style="max-width:440px;margin:0 auto;border:3px solid var(--ink)">${drawChart(on, 440, 230, true)}</div>`; k++; };
    draw(); T.every(draw, 1700);
  }

  /* ---------- Plate 1: SCQA ---------- */
  const SC = [['S', 'Situation', 'Checkout is where most of our revenue comes in, and desktop conversion is healthy.'], ['C', 'Complication', 'But since March, one in five mobile shoppers abandons at the payment step.'], ['Q', 'Question', 'So how do we win those shoppers back before the holiday peak?'], ['A', 'Answer', 'Add wallet payments: our two-week test recovered half of them, and it ships in three sprints.']];
  const SHUF = [2, 0, 3, 1];
  function scqa(el) {
    let seq = [];
    el.innerHTML = `<div id="sq-b" style="display:grid;gap:8px"></div><div class="ctrls" style="margin-top:10px"><button type="button" class="pbtn" id="sq-r">Start again</button></div><div class="lbl" style="margin:10px 0 6px">What the audience hears</div><div id="sq-p" style="border:2px solid var(--ink);padding:12px 14px;font:400 15.5px/1.65 var(--read);min-height:60px"></div><div id="sq-o"></div>`;
    el.querySelector('#sq-b').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || seq.includes(+b.dataset.i)) return; seq.push(+b.dataset.i); draw(); });
    el.querySelector('#sq-r').addEventListener('click', () => { seq = []; draw(); });
    function draw() {
      el.querySelector('#sq-b').innerHTML = SHUF.map(i => { const pos = seq.indexOf(i); return `<button type="button" data-i="${i}" ${pos >= 0 ? 'disabled' : ''} style="text-align:left;border:2px solid var(--ink);padding:9px 12px;font:400 15px/1.45 var(--read);background:${pos >= 0 ? 'var(--t-tint)' : 'var(--paper)'};color:var(--ink);display:grid;grid-template-columns:30px 1fr;gap:10px;align-items:start"><b style="font:700 13px var(--label)">${pos >= 0 ? pos + 1 : '·'}</b><span>${esc(SC[i][2])}</span></button>`; }).join('');
      el.querySelector('#sq-p').innerHTML = seq.length ? seq.map(i => esc(SC[i][2])).join(' ') : '<span class="hint">Click the sentences in order.</span>';
      const done = seq.length === 4, ok = done && seq.every((v, k) => v === k);
      el.querySelector('#sq-o').innerHTML = readout([['Placed', seq.length + ' of 4'], ['Structure', done ? (ok ? 'Situation → Complication → Question → Answer' : 'Out of order: ' + seq.map(i => SC[i][1]).join(' → ')) : '—', ok]]) + (done && !ok ? '<p class="hint">Try leading with what the audience already agrees with, then what went wrong, then the question it raises, then your answer.</p>' : '');
    }
    draw();
  }

  /* ---------- Plate 2: declutter ---------- */
  const FIX = [['border', 'Remove border and markers'], ['grid', 'Lighten the gridlines'], ['labels', 'Label lines directly'], ['focus', 'Grey the context, highlight one'], ['title', 'Title with the takeaway']];
  function chart(el) {
    const on = new Set();
    el.innerHTML = `<div class="ctrls" id="ch-t"></div><div id="ch-c" style="border:2px solid var(--ink);max-width:564px"></div><div id="ch-o"></div>`;
    el.querySelector('#ch-t').innerHTML = FIX.map(([k, l]) => `<button type="button" class="pbtn" data-k="${k}" aria-pressed="false">${l}</button>`).join('');
    el.querySelector('#ch-t').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); b.classList.toggle('go', on.has(k)); draw(); });
    function draw() {
      const s = new Set(on); if (!s.has('labels')) s.add('legend');
      el.querySelector('#ch-c').innerHTML = drawChart(s);
      el.querySelector('#ch-o').innerHTML = readout([['Fixes applied', on.size + ' of 5', on.size === 5], ['Can a viewer get the point in 5 seconds?', on.has('focus') && on.has('title') ? 'Yes' : on.has('focus') || on.has('title') ? 'Maybe' : 'No']]);
    }
    draw();
  }

  /* ---------- Plate 3: demo survival ---------- */
  const STEPS = [['Laptop wakes, projector connects', .95, 'rehearse'], ['Log in to the demo account', .93, 'seed'], ['Load the customer’s data', .9, 'local'], ['Run the AI summary', .82, 'pin'], ['Show the generated invoice', .93, 'seed'], ['Send it by email', .88, 'local'], ['Show the dashboard update', .92, 'rehearse']];
  const PREP = [['rehearse', 'Rehearsed on the exact setup', .04], ['seed', 'Seeded, reset demo account', .05], ['local', 'Local data, no venue Wi-Fi', .09], ['pin', 'Tested prompts, low temperature', .12], ['backup', 'Recorded fallback ready', 0]];
  function demo(el) {
    const on = new Set();
    el.innerHTML = `<div class="ctrls" id="dm-t"></div><div id="dm-s" style="display:grid;gap:5px"></div><div id="dm-o"></div>`;
    el.querySelector('#dm-t').innerHTML = PREP.map(([k, l]) => `<button type="button" class="pbtn" data-k="${k}" aria-pressed="false">${l}</button>`).join('');
    el.querySelector('#dm-t').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); b.classList.toggle('go', on.has(k)); draw(); });
    function draw() {
      let all = 1;
      el.querySelector('#dm-s').innerHTML = STEPS.map(([n, p, k], i) => { const boost = on.has(k) ? PREP.find(x => x[0] === k)[2] : 0, q = Math.min(.995, p + boost); all *= q;
        return `<div style="display:grid;grid-template-columns:26px minmax(0,1fr) minmax(0,1.2fr) 52px;gap:10px;align-items:center;font:500 14px var(--disp)"><b style="font:700 12px var(--label)">${i + 1}</b><span>${esc(n)}</span><span style="height:18px;border:2px solid var(--ink);position:relative"><i style="position:absolute;inset:0 auto 0 0;width:${q * 100}%;background:${boost ? 'var(--t)' : 'var(--ink)'};opacity:${boost ? 1 : .35};transition:width .3s"></i></span><span style="font:700 12px var(--label);text-align:right">${Math.round(q * 1000) / 10}%</span></div>`; }).join('');
      const fallback = on.has('backup');
      el.querySelector('#dm-o').innerHTML = readout([['Whole demo works live', Math.round(all * 100) + '%', all > .85], ['If it fails', fallback ? 'Switch to the recording' : 'Awkward silence'], ['Audience sees the story', Math.round((fallback ? all + (1 - all) * .95 : all) * 100) + '%', fallback]]);
    }
    draw();
  }

  /* ---------- Plate 4: skeptics ---------- */
  const OBJ = [
    ['“Our scheduler has run for six years. Why replace something that works?”', [['It’s legacy code and nobody wants to maintain it.', 'Dismisses their work and their point. Expect them to dig in.'], ['Fair: it has been reliable. The issue is that two of the three people who know it have left, and last month’s outage took nine hours to diagnose.', 'Credits what’s true, then gives a concrete reason they can weigh.'], ['Industry best practice is to use a managed service.', 'An appeal to authority that ignores their actual experience.'], ['Let’s discuss that offline.', 'Avoids the objection in front of everyone, which reads as having no answer.']], 1],
    ['“The migration will break jobs. It always does.”', [['It won’t; the new system is much better.', 'Overconfident, and it contradicts their experience.'], ['That’s pessimistic.', 'Attacks the person, not the point.'], ['You’re right that it’s the biggest risk. We’d run both systems side by side for a month, comparing every job’s result, and move jobs over one team at a time with instant rollback.', 'Agrees with the risk and shows a specific way to contain it.'], ['We’ll fix bugs as they come.', 'Confirms their fear.']], 2],
    ['“This will cost more than you think.”', [['What’s your estimate based on? I’d like to check our numbers against it.', 'Curious, and treats their estimate as evidence worth hearing.'], ['We’ve already done the maths.', 'Shuts down a useful challenge.'], ['Everything costs money.', 'Not an answer.'], ['Finance approved a rough budget.', 'Relevant, but sidesteps their concern rather than engaging it.']], 0],
    ['“I don’t want my team spending a quarter on this.”', [['It’s a company priority.', 'Pulls rank instead of addressing their constraint.'], ['Could we start with a two-week pilot on just the reporting jobs, owned by my team? If it doesn’t show clear benefit, we stop.', 'Offers a smaller, reversible yes that respects their team’s time.'], ['Everyone has to make sacrifices.', 'Dismissive.'], ['We’ll do it without your team, then.', 'Turns a skeptic into an opponent.']], 1]];
  function skeptic(el) {
    const pick = new Array(OBJ.length).fill(-1);
    el.innerHTML = `<div id="sk-l" style="display:grid;gap:12px"></div><div id="sk-o"></div>`;
    el.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; pick[+b.dataset.q] = +b.dataset.o; draw(); });
    function draw() {
      el.querySelector('#sk-l').innerHTML = OBJ.map(([q, opts, ok], i) => `<div style="border:2px solid var(--ink);padding:10px 12px"><p style="margin:0 0 8px;font:700 15.5px/1.4 var(--disp)">${esc(q)}</p><div style="display:grid;gap:5px">${opts.map(([t], j) => `<button type="button" data-q="${i}" data-o="${j}" aria-pressed="${pick[i] === j}" style="text-align:left;border:2px solid var(--ink);padding:7px 10px;font:400 14px/1.4 var(--read);background:${pick[i] === j ? (j === ok ? 'var(--t)' : 'var(--ink)') : 'var(--paper)'};color:${pick[i] === j ? (j === ok ? 'var(--t-on)' : 'var(--paper)') : 'var(--ink)'}">${esc(t)}</button>`).join('')}</div>${pick[i] >= 0 ? `<p style="margin:8px 0 0;font:400 14px/1.45 var(--read)"><strong>${pick[i] === ok ? 'Good.' : 'Risky.'}</strong> ${esc(opts[pick[i]][1])}</p>` : ''}</div>`).join('');
      const g = pick.filter((p, i) => p === OBJ[i][2]).length;
      el.querySelector('#sk-o').innerHTML = readout([['Objections engaged well', g + ' of ' + OBJ.length, g === OBJ.length]]);
    }
    draw();
  }

  /* ---------- Plate 5: listening ---------- */
  const SAY = [
    ['“I’ve been on call three weekends in a row and nobody seems to notice.”', [['That’s nothing, I did five in a row last year.', 'One-upping: the conversation is now about you.'], ['Three in a row sounds exhausting, and it sounds like it’s gone unacknowledged. What’s been the hardest part?', 'Reflects both the fact and the feeling, then invites more.'], ['You should just tell your manager.', 'Advice before understanding; maybe they already did.'], ['I’m sure they notice.', 'Reassurance that dismisses what they said.']], 1],
    ['“The new design review process is slowing everything down.”', [['It’s there for good reasons.', 'Defends before understanding what they mean.'], ['Slowing it down how? Where are things getting stuck?', 'An open question that gets to the specifics.'], ['Everyone complains about process.', 'Dismissive generalisation.'], ['We could drop it for your team.', 'Jumps to a solution for a problem you haven’t understood.']], 1],
    ['“I’m not sure the customer actually wants this feature.”', [['They asked for it in the survey.', 'Counters instead of exploring their doubt.'], ['What makes you doubt it? Have you heard something from them?', 'Curious about the evidence behind the worry.'], ['Let’s not overthink it.', 'Shuts the concern down.'], ['Good point, let’s cancel it.', 'Overreacts without understanding.']], 1]];
  function listen(el) {
    const pick = new Array(SAY.length).fill(-1);
    el.innerHTML = `<div id="li-l" style="display:grid;gap:12px"></div><div id="li-o"></div>`;
    el.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; pick[+b.dataset.q] = +b.dataset.o; draw(); });
    function draw() {
      el.querySelector('#li-l').innerHTML = SAY.map(([q, opts, ok], i) => `<div style="border:2px solid var(--ink);padding:10px 12px"><p style="margin:0 0 8px;font:700 15.5px/1.4 var(--disp)">${esc(q)}</p><div style="display:grid;gap:5px">${opts.map(([t], j) => `<button type="button" data-q="${i}" data-o="${j}" aria-pressed="${pick[i] === j}" style="text-align:left;border:2px solid var(--ink);padding:7px 10px;font:400 14px/1.4 var(--read);background:${pick[i] === j ? (j === ok ? 'var(--t)' : 'var(--ink)') : 'var(--paper)'};color:${pick[i] === j ? (j === ok ? 'var(--t-on)' : 'var(--paper)') : 'var(--ink)'}">${esc(t)}</button>`).join('')}</div>${pick[i] >= 0 ? `<p style="margin:8px 0 0;font:400 14px/1.45 var(--read)"><strong>${pick[i] === ok ? 'Listening.' : 'Not quite.'}</strong> ${esc(opts[pick[i]][1])}</p>` : ''}</div>`).join('');
      const g = pick.filter((p, i) => p === SAY[i][2]).length;
      el.querySelector('#li-o').innerHTML = readout([['Replies that listened', g + ' of ' + SAY.length, g === SAY.length]]);
    }
    draw();
  }

  /* ---------- quiz ---------- */
  const QUIZ = [
    ['What does the “C” in SCQA stand for?', ['Conclusion', 'Complication', 'Context', 'Call to action'], 1, 'Situation, Complication, Question, Answer: the complication creates the tension the answer resolves.'],
    ['Why open a pitch with something the audience already agrees with?', ['To fill time', 'It establishes shared ground before introducing the problem', 'It’s polite', 'It hides the ask'], 1, 'The situation sets up common ground, which makes the complication land.'],
    ['Which chart title is best for a presentation?', ['Revenue by region', 'Q3 data', 'Europe’s revenue fell after the June price change', 'Figure 2'], 2, 'Title with the takeaway: the audience knows what to look for.'],
    ['What’s the purpose of greying most lines and colouring one?', ['Saving ink', 'Directing attention to what matters', 'Accessibility only', 'Making it look modern'], 1, 'Grey for context, one strong colour for the point.'],
    ['A seven-step demo where each step works 90% of the time succeeds overall about…', ['90% of the time', '70% of the time', '48% of the time', '10% of the time'], 2, '0.9 to the 7th power is about 0.48. Every step you remove or harden matters.'],
    ['What is “steelmanning” a skeptic’s view?', ['Stating it in its strongest form', 'Exaggerating it to refute it', 'Ignoring it', 'Asking them to put it in writing'], 0, 'The opposite of a straw man: understand it at its best before answering it.'],
    ['A skeptic says the plan will cost more than you think. Best first response?', ['“We’ve done the maths.”', '“What’s your estimate based on?”', '“Everything costs money.”', '“Finance approved it.”'], 1, 'Curiosity treats their concern as evidence and often reveals something you missed.'],
    ['Which reply shows active listening?', ['“That’s nothing compared to my week.”', '“I’m sure it’s fine.”', '“Sounds frustrating. What’s been the hardest part?”', '“You should just quit.”'], 2, 'It reflects the feeling and invites them to say more.']];

  return SMK.plates({ cover, scqa, chart, demo, skeptic, listen, quiz: el => quiz(el, QUIZ) });
})();
