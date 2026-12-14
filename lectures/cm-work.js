window.SM_PLATES = (() => {
  const { esc, fmt, seg, readout, slider, quiz } = SMK;

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    el.innerHTML = `<div style="max-width:420px;margin:0 auto;border:3px solid var(--ink);background:var(--paper)"><div style="background:var(--ink);color:var(--paper);font:700 11px var(--label);padding:6px 10px;text-transform:uppercase">#launch-checkout · Weekly status</div><div style="padding:12px 14px"><div id="cw-s" style="display:inline-block;font:700 12px var(--label);padding:3px 8px;border:2px solid var(--ink);margin-bottom:8px"></div><p id="cw-t" style="margin:0;font:700 17px/1.35 var(--disp)"></p><div style="margin-top:10px;display:grid;gap:5px">${[90, 75, 82, 60].map(w => `<i style="display:block;height:6px;width:${w}%;background:var(--ink);opacity:.18"></i>`).join('')}</div></div></div>`;
    const S = [['ON TRACK', 'Launch on 3 March. Payments done; QA starts Monday.', 'var(--t)'], ['AT RISK', 'Launch may slip a week: the tax API is late. Decision by Thursday.', 'var(--yellow)'], ['ON TRACK', 'Back on plan: the tax API arrived. Launch 3 March.', 'var(--t)']];
    let k = 0;
    const draw = () => { const [s, t, c] = S[k % 3]; const b = el.querySelector('#cw-s'); b.textContent = s; b.style.background = c; b.style.color = '#111'; el.querySelector('#cw-t').textContent = t; k++; };
    draw(); T.every(draw, 2400);
  }

  /* ---------- Plate 1: curse of knowledge ---------- */
  const UPDATE = 'Quick update: per the RFC we moved checkout to the new k8s cluster behind a feature flag. p99 dropped to 210 ms, and the SLO burn rate is back under 1. Next sprint we ship the idempotency keys and run the DR drill before GA. Blocker: the PSP sandbox is flaky, so our E2E suite is red on main.';
  const TERMS = {
    'RFC': ['design proposal', 'pm'], 'k8s': ['Kubernetes, the system that runs our servers', 'pm,exec,cust,new'], 'cluster': ['group of servers', 'exec,cust'], 'feature flag': ['switch that lets us turn it on for some users first', 'exec,cust'], 'p99': ['the slowest 1% of requests', 'pm,exec,cust,new'], 'SLO': ['reliability target', 'exec,cust,new'], 'burn rate': ['how fast we use up our error allowance', 'pm,exec,cust,new'], 'sprint': ['two-week work period', 'cust'], 'idempotency keys': ['protection against charging someone twice', 'pm,exec,cust,new'], 'DR drill': ['disaster-recovery rehearsal', 'pm,exec,cust,new'], 'GA': ['launch to all customers', 'exec,cust'], 'PSP': ['payment provider', 'exec,cust,new'], 'sandbox': ['test environment', 'exec,cust'], 'E2E suite': ['full end-to-end tests', 'pm,exec,cust,new'], 'red on main': ['failing on the main code branch', 'pm,exec,cust,new'], 'checkout': ['the payment page', '']};
  const READERS = [['Teammate', 'team'], ['New hire', 'new'], ['Product manager', 'pm'], ['Executive', 'exec'], ['Customer', 'cust']];
  function curse(el) {
    let who = 'exec', explain = false;
    el.innerHTML = `<div class="ctrls" id="cu-r"></div><div class="ctrls" id="cu-e"></div><div id="cu-t" style="border:2px solid var(--ink);padding:14px 16px;font:400 16px/1.7 var(--read)"></div><div id="cu-o"></div>`;
    el.querySelector('#cu-r').appendChild(seg(READERS.map(r => r[0]), 'Executive', (_, i) => { who = READERS[i][1]; draw(); }));
    el.querySelector('#cu-e').appendChild(seg(['As written', 'Explain terms for this reader'], 'As written', (_, i) => { explain = !!i; draw(); }));
    function draw() {
      let h = esc(UPDATE), unknown = 0;
      const keys = Object.keys(TERMS).sort((a, b) => b.length - a.length), total = keys.filter(k => UPDATE.includes(k)).length;
      const tok = []; keys.forEach((k, i) => { h = h.replace(new RegExp(k.replace(/ /g, '\\s'), 'g'), () => { tok.push(k); return `@@${tok.length - 1}@@`; }); });
      h = h.replace(/@@(\d+)@@/g, (_, i) => { const k = tok[+i], [def, unk] = TERMS[k], miss = unk.split(',').includes(who); if (miss) unknown++;
        if (!miss) return k; return explain ? `<span style="background:var(--t-tint);border-bottom:3px solid var(--t)">${esc(def)}</span>` : `<mark style="background:var(--ink);color:var(--paper);padding:0 3px">${esc(k)}</mark>`; });
      el.querySelector('#cu-t').innerHTML = h;
      const words = UPDATE.split(/\s+/).length;
      el.querySelector('#cu-o').innerHTML = readout([['Terms this reader won’t know', explain ? '0 (explained)' : unknown, explain || unknown === 0], ['Jargon in the update', total + ' terms in ' + words + ' words'], ['Writer’s impression', 'Perfectly clear']]);
    }
    draw();
  }

  /* ---------- Plate 2: memo order vs attention ---------- */
  const MEMO = [
    ['bg', 'Background', 'Over the last quarter the billing team has been preparing to migrate invoices from the old provider to the new platform. We evaluated three approaches in October and ran a pilot with two hundred customers in November, which surfaced several issues with tax calculation for customers in more than one country. The vendor has since released a fix, but it arrived three weeks later than promised, and our own QA found two further edge cases involving credit notes that need code changes on our side.'],
    ['opt', 'Options', 'We could keep the 1 February date and launch without multi-country support, which affects about four percent of revenue. We could slip to 1 March and launch everything together. Or we could slip only the multi-country customers to March while everyone else moves in February, which doubles the migration effort and support load.'],
    ['ask', 'The ask', 'Please approve moving the billing migration to 1 March, by this Friday, so we can tell customers next week.'],
    ['why', 'Why', 'A March launch lets us fix the credit-note bugs properly, keeps one migration instead of two, and still finishes before the old provider’s renewal on 31 March.'],
    ['risk', 'Risks', 'If the vendor slips again we would miss the renewal date; we have negotiated a one-month extension option as a fallback.']];
  const ORDERS = { 'Chronological (background first)': ['bg', 'opt', 'risk', 'why', 'ask'], 'Bottom line up front': ['ask', 'why', 'opt', 'risk', 'bg'] };
  function memo(el) {
    let secs = 30;
    el.innerHTML = `<div class="ctrls">${slider('mm-s', 'Decider’s attention (seconds)', 5, 120, 5, secs)}</div><div id="mm-c" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px"></div><div id="mm-o"></div>`;
    const s = el.querySelector('#mm-s'); s.addEventListener('input', () => { secs = +s.value; draw(); });
    function draw() {
      el.querySelector('#mm-s-v').textContent = secs + ' s';
      const budget = Math.round(secs * 238 / 60); const R = {};
      el.querySelector('#mm-c').innerHTML = Object.entries(ORDERS).map(([name, ord]) => { let used = 0, reached = false;
        const html = ord.map(id => { const [, h, t] = MEMO.find(m => m[0] === id), w = t.split(/\s+/), n = w.length, read = Math.max(0, Math.min(n, budget - used)); used += n + 2;
          if (id === 'ask' && read >= Math.min(n, 12)) reached = true;
          return `<div style="margin-bottom:8px;${id === 'ask' ? 'border-left:5px solid var(--t);padding-left:8px' : ''}"><div class="lbl">${h}</div><p style="margin:3px 0 0;font:400 13.5px/1.5 var(--read)"><span>${esc(w.slice(0, read).join(' '))}</span>${read < n ? ` <span style="opacity:.25">${esc(w.slice(read).join(' '))}</span>` : ''}</p></div>`; }).join('');
        R[name] = reached;
        return `<div style="border:2px solid var(--ink);padding:12px 14px"><div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:8px"><b style="font:700 13px var(--label);text-transform:uppercase">${name}</b><span style="font:700 11px var(--label);padding:2px 6px;border:2px solid var(--ink);${reached ? 'background:var(--t);color:var(--t-on)' : 'background:var(--ink);color:var(--paper)'}">${reached ? 'ASK SEEN' : 'ASK MISSED'}</span></div>${html}</div>`; }).join('');
      el.querySelector('#mm-o').innerHTML = readout([['Words read in that time', fmt(budget)], ['Chronological: decider sees the ask', R['Chronological (background first)'] ? 'Yes' : 'No'], ['Bottom line up front', R['Bottom line up front'] ? 'Yes' : 'No', R['Bottom line up front']]]);
    }
    draw();
  }

  /* ---------- Plate 3: status update builder ---------- */
  const SLOTS = [
    ['Status', ['Things are progressing well overall.', 'AT RISK for 3 March: tax API is 2 weeks late.']],
    ['Done', ['Made good progress on the migration.', 'Migrated 3 of 5 payment endpoints; refunds and payouts left.']],
    ['Next', ['Will keep working on the remaining items.', 'Refunds by Wed (Ana), payouts by Fri (Raj).']],
    ['Risks', ['A few challenges remain.', 'If the tax API slips past 10 Feb, launch moves 1 week.']],
    ['Asks', ['Let us know if you have any questions.', 'Sam: approve the fallback plan (link) by Thursday.']]];
  function status(el) {
    const pick = [0, 0, 0, 0, 0];
    el.innerHTML = `<div id="st-s" style="display:grid;gap:8px"></div><div class="split" style="margin-top:14px"><div><div class="lbl" style="margin-bottom:6px">The update</div><div id="st-u" style="border:2px solid var(--ink);padding:12px 14px;font:400 14.5px/1.6 var(--read)"></div></div><div><div class="lbl" style="margin-bottom:6px">Notification preview</div><div style="border:2px solid var(--ink);padding:10px 12px;display:grid;grid-template-columns:36px 1fr;gap:10px;align-items:start"><i style="display:block;width:36px;height:36px;background:var(--t);border:2px solid var(--ink)"></i><div><b style="font:700 13px var(--disp)">Checkout launch</b><p id="st-p" style="margin:2px 0 0;font:400 13.5px/1.4 var(--read)"></p></div></div></div></div><div id="st-o"></div>`;
    el.querySelector('#st-s').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; pick[+b.dataset.s] = +b.dataset.o; draw(); });
    function draw() {
      el.querySelector('#st-s').innerHTML = SLOTS.map(([n, o], i) => `<div style="display:grid;grid-template-columns:70px 1fr 1fr;gap:6px;align-items:stretch"><span class="lbl" style="align-self:center">${n}</span>${o.map((t, j) => `<button type="button" data-s="${i}" data-o="${j}" aria-pressed="${pick[i] === j}" style="text-align:left;border:2px solid var(--ink);padding:6px 9px;font:400 13.5px/1.35 var(--read);background:${pick[i] === j ? 'var(--t)' : 'var(--paper)'};color:${pick[i] === j ? 'var(--t-on)' : 'var(--ink)'}">${esc(t)}</button>`).join('')}</div>`).join('');
      const lines = SLOTS.map(([n, o], i) => [n, o[pick[i]]]), text = lines.map(([n, t]) => `${n}: ${t}`).join(' ');
      el.querySelector('#st-u').innerHTML = lines.map(([n, t]) => `<div><b>${n}:</b> ${esc(t)}</div>`).join('');
      el.querySelector('#st-p').textContent = text.length > 110 ? text.slice(0, 107) + '…' : text;
      const spec = pick.filter(p => p === 1).length, nums = (lines.map(l => l[1]).join(' ').match(/\d/g) || []).length;
      el.querySelector('#st-o').innerHTML = readout([['Specific lines', spec + ' of 5', spec === 5], ['Preview says if we’re on track', pick[0] ? 'Yes' : 'No', !!pick[0]], ['Numbers and dates', nums ? 'Yes' : 'None']]);
    }
    draw();
  }

  /* ---------- Plate 4: Diátaxis sorter ---------- */
  const KINDS = ['Tutorial', 'How-to guide', 'Reference', 'Explanation'];
  const DOCS = [
    ['In this guide you’ll build a tiny shop that takes its first test payment. By the end you’ll have seen a charge appear in your dashboard.', 0, 'A guided first experience for a learner, with a promised outcome: a tutorial.'],
    ['To refund part of a charge: 1. Find the charge id. 2. Call POST /refunds with amount. 3. Check the refund.updated webhook.', 1, 'Steps for one specific task, for someone who already knows the basics: a how-to guide.'],
    ['amount (integer, required): Amount in the smallest currency unit, e.g. cents. Maximum 99,999,999.', 2, 'A precise, dry fact to look up: reference.'],
    ['We charge in two steps (authorise, then capture) because card networks hold funds differently from bank transfers, and…', 3, 'It explains why the system works as it does: explanation.'],
    ['Error 402 card_declined: the issuer declined the card. Fields: decline_code, message, charge.', 2, 'Looking up what an error means and its fields: reference.'],
    ['To rotate your API key without downtime: create a new key, deploy it, confirm traffic, then revoke the old one.', 1, 'A recipe for a task: a how-to guide.'],
    ['Webhooks may arrive out of order or more than once. This page discusses why, and how idempotent handlers make that safe.', 3, 'Background and reasoning for understanding: explanation.'],
    ['Lesson 2: now that your shop takes payments, let’s add a receipt email. Copy this code into receipt.js and run it.', 0, 'Part of a guided, step-by-step learning path: a tutorial.']];
  function diataxis(el) {
    const pick = new Array(DOCS.length).fill(-1);
    el.innerHTML = `<div id="dx-l" style="display:grid;gap:10px"></div><div id="dx-o"></div>`;
    el.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; pick[+b.dataset.d] = +b.dataset.k; draw(); });
    function draw() {
      el.querySelector('#dx-l').innerHTML = DOCS.map(([t, ok, why], i) => { const p = pick[i];
        return `<div style="border:2px solid var(--ink);padding:10px 12px"><p style="margin:0 0 8px;font:400 14.5px/1.5 var(--read)">${esc(t)}</p><div style="display:flex;flex-wrap:wrap;gap:6px">${KINDS.map((k, j) => `<button type="button" class="pbtn" data-d="${i}" data-k="${j}" aria-pressed="${p === j}" style="${p === j ? (j === ok ? 'background:var(--t);color:var(--t-on)' : 'background:var(--ink);color:var(--paper)') : ''}">${k}</button>`).join('')}</div>${p >= 0 ? `<p style="margin:8px 0 0;font:400 13.5px/1.45 var(--read)"><strong>${p === ok ? 'Yes.' : 'Not quite.'}</strong> ${esc(why)}</p>` : ''}</div>`; }).join('');
      const right = pick.filter((p, i) => p === DOCS[i][1]).length;
      el.querySelector('#dx-o').innerHTML = readout([['Sorted correctly', right + ' of ' + DOCS.length, right === DOCS.length]]);
    }
    draw();
  }

  /* ---------- Plate 5: time zones and meeting cost ---------- */
  const CITIES = [['San Francisco', -8], ['New York', -5], ['London', 0], ['Berlin', 1], ['Bangalore', 5.5], ['Tokyo', 9], ['Sydney', 11]];
  function async(el) {
    const on = new Set([0, 2, 4]); let people = 8, mins = 60, rate = 120;
    el.innerHTML = `<div class="ctrls" id="as-c"></div><div id="as-g"></div><div class="ctrls" style="margin-top:12px">${slider('as-p', 'Attendees', 2, 30, 1, people)}</div><div class="ctrls">${slider('as-m', 'Minutes', 15, 120, 15, mins)}</div><div class="ctrls">${slider('as-r', 'Loaded cost per person-hour ($)', 40, 300, 10, rate)}</div><div id="as-o"></div>`;
    el.querySelector('#as-c').innerHTML = CITIES.map(([c], i) => `<button type="button" class="pbtn${on.has(i) ? ' go' : ''}" data-i="${i}" aria-pressed="${on.has(i)}">${c}</button>`).join('');
    el.querySelector('#as-c').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; on.has(i) ? on.size > 1 && on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); b.classList.toggle('go', on.has(i)); draw(); });
    [['as-p', v => people = v], ['as-m', v => mins = v], ['as-r', v => rate = v]].forEach(([id, f]) => { const e = el.querySelector('#' + id); e.addEventListener('input', () => { f(+e.value); draw(); }); });
    function draw() {
      el.querySelector('#as-p-v').textContent = people; el.querySelector('#as-m-v').textContent = mins; el.querySelector('#as-r-v').textContent = '$' + rate;
      const sel = [...on].sort((a, b) => a - b).map(i => CITIES[i]), slots = new Array(48).fill(0);
      sel.forEach(([, off]) => { for (let h = 0; h < 48; h++) { const local = ((h / 2 + off) % 24 + 24) % 24; if (local >= 9 && local < 17) slots[h]++; } });
      const all = slots.map(v => v === sel.length), overlap = all.filter(Boolean).length / 2;
      const W = 560, rowH = 22, X = h => 120 + h / 48 * (W - 130);
      let svg = sel.map(([c, off], r) => { let o = `<text x="0" y="${r * (rowH + 6) + 15}" font-size="11" font-weight="700" font-family="var(--label)" fill="var(--ink)">${c.toUpperCase()}</text>`;
        for (let h = 0; h < 48; h++) { const local = ((h / 2 + off) % 24 + 24) % 24; if (local >= 9 && local < 17) o += `<rect x="${X(h)}" y="${r * (rowH + 6)}" width="${(W - 130) / 48 + .3}" height="${rowH}" fill="${all[h] ? 'var(--t)' : 'var(--t-tint)'}"/>`; }
        return o + `<rect x="120" y="${r * (rowH + 6)}" width="${W - 130}" height="${rowH}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`; }).join('');
      const H = sel.length * (rowH + 6) + 20;
      svg += [0, 6, 12, 18].map(u => `<text x="${X(u * 2)}" y="${H - 4}" text-anchor="middle" font-size="10" font-family="var(--label)" fill="var(--ink)">${String(u).padStart(2, '0')}:00 UTC</text>`).join('');
      el.querySelector('#as-g').innerHTML = `<svg viewBox="-4 0 ${W + 8} ${H}" style="width:100%;max-width:${W}px;display:block" role="img" aria-label="Working hours per city across a UTC day">${svg}</svg><div class="hint">Shaded: 09:00–17:00 local working hours. Strong colour: hours when everyone selected is working.</div>`;
      const cost = people * mins / 60 * rate;
      el.querySelector('#as-o').innerHTML = readout([['Shared working hours', overlap ? overlap + ' h' : 'none', overlap >= 2], ['One meeting costs', '$' + fmt(cost)], ['Weekly for a year', '$' + fmt(cost * 48)], ['Reading a 1-page doc instead', '$' + fmt(people * 5 / 60 * rate)]]);
    }
    draw();
  }

  /* ---------- Plate 6: quiz ---------- */
  const QUIZ = [
    ['In Elizabeth Newton’s tapping study, what did tappers get wrong?', ['They tapped too fast', 'They hugely overestimated how many songs listeners would recognise', 'They chose obscure songs', 'They couldn’t hear the songs themselves'], 1, 'They predicted about half; listeners got 3 of 120. Knowing the tune made it impossible to hear the tapping as a listener does.'],
    ['What’s the best first defence against the curse of knowledge?', ['Writing longer', 'Naming a specific reader and testing the text on someone like them', 'Using more acronyms consistently', 'Adding a glossary at the end'], 1, 'You can’t un-know things, but a real outsider’s stumbles show exactly where you lost them.'],
    ['What goes first in a one-page memo?', ['Background', 'The options considered', 'The ask and the recommendation', 'Risks'], 2, 'Bottom line up front: the decider may stop reading early, so the decision they need to make comes first.'],
    ['Which status line is most useful?', ['Good progress this week', 'Mostly done, a few issues', '3 of 5 endpoints migrated; refunds and payouts left, done by Friday', 'Team is working hard'], 2, 'Specific, measurable and dated: the reader can tell whether to worry.'],
    ['Why should a status rarely jump from green straight to red?', ['Colours confuse readers', 'Risks should be flagged early as yellow, while there’s still time to act', 'Red is reserved for outages', 'It makes the team look bad'], 1, 'An early “at risk” is a plan; a surprise red is a crisis.'],
    ['“amount (integer, required): Amount in cents.” Which kind of documentation is this?', ['Tutorial', 'How-to guide', 'Reference', 'Explanation'], 2, 'A precise fact to look up: reference.'],
    ['What’s wrong with a getting-started page that also explains the architecture and lists every option?', ['Nothing, completeness is good', 'It mixes tutorial, explanation and reference, so it serves none of those readers well', 'It should be a video', 'It’s too short'], 1, 'Keep each page one kind of document and link between them.'],
    ['When is a synchronous meeting worth it?', ['For every weekly update', 'For conflict, sensitive topics, messy brainstorming, or a thread that’s gone round in circles', 'Whenever anyone has a question', 'Never'], 1, 'Async by default; meet when real-time conversation clearly adds something.']];

  return SMK.plates({ cover, curse, memo, status, diataxis, async, quiz: el => quiz(el, QUIZ) });
})();
