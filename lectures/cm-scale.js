window.SM_PLATES = (() => {
  const { esc, readout, slider, quiz } = SMK;

  /* ---------- cover ---------- */
  function cover(el, root, T) {
    el.innerHTML = `<svg viewBox="0 0 320 150" style="width:100%;max-width:400px;display:block;margin:0 auto" role="img" aria-label="Incident timeline with regular updates"><path d="M14 90H306" stroke="var(--ink)" stroke-width="4"/><rect x="14" y="78" width="250" height="24" fill="var(--t-tint)" stroke="var(--ink)" stroke-width="2"/><text x="18" y="70" font-size="10" font-weight="700" font-family="var(--label)" fill="var(--ink)">OUTAGE</text><g id="cs-u"></g><text x="268" y="70" font-size="10" font-weight="700" font-family="var(--label)" fill="var(--ink)">RESOLVED</text></svg>`;
    let n = 0; const g = el.querySelector('#cs-u');
    const draw = () => { n = n % 9 + 1; let o = ''; for (let i = 0; i < n; i++) { const x = 26 + i * 30; o += `<path d="M${x} 90V122" stroke="var(--ink)" stroke-width="2"/><rect x="${x - 9}" y="118" width="18" height="14" fill="var(--t)" stroke="var(--ink)" stroke-width="2"/>`; } g.innerHTML = o; };
    draw(); T.every(draw, 600);
  }

  /* ---------- Plate 1: crisis updates ---------- */
  const PARTS = [['ack', 'Acknowledge', 'We’re investigating failed payments at checkout, starting 14:05 UTC.'], ['impact', 'Impact, precisely', 'About 30% of card payments are failing in Europe and North America. If yours failed, you have not been charged.'], ['doing', 'What we’re doing', 'Our payment provider has confirmed an outage; we’re switching card traffic to our backup provider.'], ['action', 'What you can do', 'Wallet payments (Apple Pay, Google Pay) are working normally.'], ['empathy', 'Empathy', 'We’re sorry; we know this is the busiest week of the year for many of you.'], ['next', 'Next update time', 'Next update by 15:00 UTC, or sooner if things change.']];
  function crisis(el) {
    const on = new Set(['ack']); let first = 45, every = 60;
    el.innerHTML = `<div class="ctrls" id="cr-t"></div><div class="split"><div><div class="lbl" style="margin-bottom:6px">Status page update</div><div id="cr-u" style="border:2px solid var(--ink);padding:12px 14px;font:400 14.5px/1.6 var(--read);min-height:110px"></div></div><div><div class="ctrls">${slider('cr-f', 'First update after (min)', 5, 90, 5, first)}</div><div class="ctrls">${slider('cr-e', 'Then every (min)', 15, 120, 15, every)}</div><div id="cr-l"></div></div></div><div id="cr-o"></div>`;
    el.querySelector('#cr-t').innerHTML = PARTS.map(([k, l]) => `<button type="button" class="pbtn${on.has(k) ? ' go' : ''}" data-k="${k}" aria-pressed="${on.has(k)}">${l}</button>`).join('');
    el.querySelector('#cr-t').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); b.classList.toggle('go', on.has(k)); draw(); });
    [['cr-f', v => first = v], ['cr-e', v => every = v]].forEach(([id, f]) => { const s = el.querySelector('#' + id); s.addEventListener('input', () => { f(+s.value); draw(); }); });
    function draw() {
      el.querySelector('#cr-f-v').textContent = first; el.querySelector('#cr-e-v').textContent = every;
      el.querySelector('#cr-u').innerHTML = `<div style="font:700 11px var(--label);margin-bottom:6px">INVESTIGATING · CHECKOUT</div>` + (PARTS.filter(([k]) => on.has(k)).map(p => esc(p[2])).join(' ') || '<span class="hint">Empty update.</span>');
      const D = 180, ups = []; for (let t = first; t < D; t += every) ups.push(t); ups.push(D);
      let gap = first; for (let i = 1; i < ups.length; i++) gap = Math.max(gap, ups[i] - ups[i - 1]);
      const W = 520, X = t => 10 + t / D * (W - 20);
      el.querySelector('#cr-l').innerHTML = `<svg viewBox="0 0 ${W} 90" style="width:100%;display:block;margin-top:8px" role="img" aria-label="Updates over a three-hour outage"><rect x="10" y="30" width="${W - 20}" height="22" fill="var(--t-tint)" stroke="var(--ink)" stroke-width="2"/>${ups.map((t, i) => `<path d="M${X(t)} 22V60" stroke="var(--ink)" stroke-width="3"/><circle cx="${X(t)}" cy="22" r="6" fill="${i === ups.length - 1 ? 'var(--ink)' : 'var(--t)'}" stroke="var(--ink)" stroke-width="2"/>`).join('')}${[0, 60, 120, 180].map(t => `<text x="${X(t)}" y="78" text-anchor="middle" font-size="10" font-family="var(--label)" fill="var(--ink)">${t ? '+' + t / 60 + 'h' : '14:05'}</text>`).join('')}</svg><div class="hint">Dots are updates; the last one is “resolved”.</div>`;
      const content = on.size;
      el.querySelector('#cr-o').innerHTML = readout([['Customers wait for first news', first + ' min', first <= 15], ['Longest silence', gap + ' min', gap <= 30], ['Updates posted', ups.length], ['Update quality', content + ' of 6 parts', content === 6]]) + (on.has('next') && every > 30 ? '<p class="hint">You promise a next-update time; keep the rhythm short enough to keep it.</p>' : '');
    }
    draw();
  }

  /* ---------- Plate 2: public post checker ---------- */
  const DRAFT = `How we made search 10x faster

Last quarter Project Falcon replaced our old search cluster and saved us $1.2M a year. It is now the fastest search engine ever built, and it never goes down. Acme Corp, our biggest customer, saw results in under 50 ms.

Here's exactly how we did it, including the mistakes. Questions? Email me at dev.lead@ourcompany.com.`;
  const CODE = /\b(Project\s+[A-Z][a-z]+|[A-Z]{2,}-\d{2,})\b/g, MONEY = /[$€£]\s?\d[\d,.]*\s?(?:[MKB]|million|billion)?/g, ABS = /\b(always|never|guaranteed|100%|zero downtime|never goes down)\b/gi, SUP = /\b(fastest|best|first|only|ever built|world-class|revolutionary)\b/gi, MAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g, CUST = /\b(?:our (?:biggest|largest) customer|customer)\b/gi;
  function publiccheck(el) {
    el.innerHTML = `<label class="lbl" for="pc-in" style="display:block;margin-bottom:6px">Draft (editable)</label><textarea id="pc-in" rows="8" style="width:100%;box-sizing:border-box;border:2px solid var(--ink);background:var(--paper);color:var(--ink);padding:10px 12px;font:14px/1.55 var(--read);resize:vertical"></textarea><div class="split" style="margin-top:12px"><div id="pc-v" style="border:2px solid var(--ink);padding:12px 14px;font:400 14.5px/1.7 var(--read);white-space:pre-wrap"></div><div><div class="lbl" style="margin-bottom:6px">Feed preview</div><div style="border:2px solid var(--ink);padding:10px 12px;margin-bottom:12px"><b id="pc-h" style="font:700 15px/1.3 var(--disp)"></b><p id="pc-p" style="margin:4px 0 0;font:400 13.5px/1.45 var(--read);opacity:.85"></p></div><div class="lbl" style="margin-bottom:6px">Check before posting</div><ul id="pc-f" style="margin:0;padding-left:1.2em;font:400 14px/1.5 var(--read)"></ul></div></div><div id="pc-o"></div>`;
    const ta = el.querySelector('#pc-in'); ta.value = DRAFT; ta.addEventListener('input', draw);
    function draw() {
      const t = ta.value, F = [];
      const mark = (re, label, why) => { const m = t.match(re); if (m) [...new Set(m)].forEach(x => F.push([label, x, why])); };
      mark(CODE, 'Internal name', 'Is this code name public?'); mark(MONEY, 'Money figure', 'Cleared to share?'); mark(ABS, 'Absolute claim', 'Can you prove it?'); mark(SUP, 'Superlative', 'Compared with what?'); mark(MAIL, 'Email address', 'Do you want this public?'); mark(CUST, 'Customer reference', 'Do you have their permission?');
      let h = esc(t); [CODE, MONEY, ABS, SUP, MAIL].forEach(re => { h = h.replace(new RegExp(re.source, re.flags), m => `<mark style="background:var(--t);color:var(--t-on);padding:0 2px">${m}</mark>`); });
      el.querySelector('#pc-v').innerHTML = h;
      const lines = t.split('\n').filter(l => l.trim()), head = lines[0] || '', body = lines.slice(1).join(' ');
      el.querySelector('#pc-h').textContent = head; el.querySelector('#pc-p').textContent = body.length > 140 ? body.slice(0, 137) + '…' : body;
      el.querySelector('#pc-f').innerHTML = F.map(([l, x, w]) => `<li><strong>${l}</strong>: “${esc(x)}”. ${w}</li>`).join('') || '<li style="list-style:none;margin-left:-1.2em">Nothing flagged. Still: would the people you mention be happy to read it?</li>';
      const words = (t.match(/\S+/g) || []).length;
      el.querySelector('#pc-o').innerHTML = readout([['Things to check', F.length, F.length === 0], ['Reading time', Math.max(1, Math.round(words / 238)) + ' min'], ['Headline length', head.length + ' chars', head.length > 0 && head.length <= 70]]);
    }
    draw();
  }

  /* ---------- quiz ---------- */
  const QUIZ = [
    ['What does “be first” mean in crisis communication?', ['Fix the problem before saying anything', 'Acknowledge the problem quickly, even before you know the cause', 'Post before competitors do', 'Blame the vendor first'], 1, 'Early acknowledgement stops rumours and shows you’re on it; details can follow.'],
    ['You don’t yet know whether customer data was affected. What do you say?', ['Nothing until you know', 'That no data was affected', 'That you don’t know yet, and when you’ll say more', 'That it’s being handled'], 2, 'Be right: say what you know, label what you don’t, and promise a time.'],
    ['Why name a communications lead during an incident?', ['To decide who to blame', 'So updates keep flowing while engineers focus on the fix', 'Legal requires it', 'To approve code changes'], 1, 'Separating the roles keeps both the fix and the updates moving.'],
    ['What should every incident update end with?', ['An apology', 'The time of the next update', 'A link to the terms of service', 'The engineer’s name'], 1, 'A promised next update makes silence predictable and builds trust.'],
    ['What is a blameless postmortem?', ['A report that names nobody and fixes nothing', 'An account of what happened and what will change, focused on systems rather than fault-finding', 'A private apology to the CEO', 'A legal document'], 1, 'Blamelessness makes people honest about what happened, which is how systems improve.'],
    ['Which line in a public post most needs checking?', ['“Here’s how we did it.”', '“It never goes down.”', '“Questions are welcome.”', '“We learned a lot.”'], 1, 'Absolute claims are almost never true, and invite the wrong attention.'],
    ['What does “learning in public” encourage?', ['Waiting until you’re an expert to write', 'Sharing what you learn as you learn it', 'Only posting on company blogs', 'Avoiding mistakes in public'], 1, 'Explaining as you go deepens understanding and invites corrections.'],
    ['Across the whole course, what single habit underlies most advice?', ['Use more slides', 'Start from the reader or listener: what they know and need', 'Write longer to be thorough', 'Avoid pictures'], 1, 'Every module comes back to the person on the other end.']];

  return SMK.plates({ cover, crisis, publiccheck, quiz: el => quiz(el, QUIZ) });
})();
