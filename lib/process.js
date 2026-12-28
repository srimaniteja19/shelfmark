// Turns a module's source HTML into what the reader page shows. Runs when content is written
// to the database (seed or admin API), never per request: pulls out the cover art, lists the
// chapters, fills the contents box, highlights code, wraps tables, rewrites old #hash links,
// and extracts the passages the search box ranks.
import { parse } from 'node-html-parser';
import { esc } from './catalog.js';

export const UNIT = '.open > div > p, .open > div > ol > li, .open > div > ul > li, .opener h2, .opener p, .col h3, .col > p, .col > ul > li, .col > ol > li, .col tr, .col .keyidea, .ex > p, details.sol p, .plate .ph b, .plate figcaption, .fig figcaption, .fg-seq li, .fg-tl li';

function hl(src, lang) {
  const py = lang === 'python', js = lang === 'javascript';
  if (!py && !js) return esc(src);
  const kw = py ? 'def|return|for|in|if|else|elif|while|import|from|raise|assert|lambda|with|as|not|and|or|class|None|True|False|bytes|bytearray|len|print|range'
                : 'const|let|var|new|return|function|if|else|for|of|require|true|false|null';
  const re = new RegExp(`(${py ? '#' : '\\/\\/'}[^\\n]*)|("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*')|\\b(${kw})\\b|\\b(\\d[\\d_]*)\\b`, 'g');
  let out = '', i = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(i, m.index));
    out += `<span class="${m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n'}">${esc(m[0])}</span>`;
    i = re.lastIndex;
  }
  return out + esc(src.slice(i));
}
const LANG = { python: 'Python', javascript: 'JavaScript', http: 'HTTP', text: 'Plain text' };
const check = '<svg aria-hidden="true"><use href="#i-check"/></svg>';

// source: the module's HTML; pathForHash: maps old '#id' links to paths (from makeCatalog)
export function processModule(source, pathForHash = () => null) {
  const root = parse(source, { comment: false });

  const artEl = root.querySelector('.cover-art');
  const coverArt = artEl ? artEl.outerHTML : '';
  artEl?.remove();

  const chapters = root.querySelectorAll('[data-ch]').map(ch => ({
    id: ch.id.slice(3), num: ch.getAttribute('data-num') || '', title: ch.getAttribute('data-title') || '', short: ch.getAttribute('data-short') || ch.getAttribute('data-title') || ''
  }));

  const toc = root.querySelector('[data-toc]');
  if (toc) toc.set_content(`<h2>Contents</h2><ol>${chapters.map(c => `<li data-for="${c.id}"><a href="#ch-${c.id}" data-to="${c.id}"><span>${esc(c.num)}</span><span>${esc(c.title)}</span><span class="tick">${check}</span></a></li>`).join('')}</ol>`);

  for (const pre of root.querySelectorAll('pre[data-lang]')) {
    const lang = pre.getAttribute('data-lang'), raw = pre.text.replace(/^\n/, '');
    pre.replaceWith(`<div class="code"><div class="bar"><span>${LANG[lang] || esc(lang)}</span><button type="button" data-copy>Copy</button></div><pre data-lang="${esc(lang)}"><code>${hl(raw, lang)}</code></pre></div>`);
  }
  for (const t of root.querySelectorAll('.col table, .endnote table')) {
    if (t.parentNode?.classList?.contains('tw')) continue;
    t.replaceWith(`<div class="tw">${t.outerHTML}</div>`);
  }
  for (const a of root.querySelectorAll('a[href^="#"]')) {
    const h = a.getAttribute('href');
    if (h.startsWith('#ch-')) continue;
    const p = pathForHash(h); if (p) a.setAttribute('href', p);
  }

  const html = root.toString();
  return { html, coverArt, chapters, searchUnits: searchUnits(html) };
}

// passages for the search box, in the same order the reader finds them with querySelectorAll(UNIT)
function searchUnits(html) {
  const root = parse(html), out = [];
  for (const ch of root.querySelectorAll('[data-ch]')) {
    let head = ch.getAttribute('data-title');
    ch.querySelectorAll(UNIT).forEach((el, n) => {
      const tag = el.tagName;
      const text = (tag === 'TR' ? el.querySelectorAll('td, th').map(c => c.text.trim()).filter(Boolean).join(' · ') : el.text).replace(/\s+/g, ' ').trim();
      if (tag === 'H3' || (tag === 'H2' && el.closest('.opener'))) head = text;
      if (text.length < 3) return;
      out.push([ch.id.slice(3), n, head === text ? 1 : 0, head, text]);
    });
  }
  return out;
}
