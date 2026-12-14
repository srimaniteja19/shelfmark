// Helpers over the catalogue (courses and their modules). The data itself lives in Postgres;
// the server loads it (lib/content.js) and hands the light version to the browser (CatalogProvider).
// Works the same on the server and in the browser.

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const colo = '<svg aria-hidden="true"><use href="#colophon"/></svg>';

// data: { courses: [{ key, hash, code, name, blurb, credit, parts }], books: [{ id, track, no, ink, title, short, sub, parts, plates, minutes, added, cover }] }
export function makeCatalog(data) {
  const COURSES = data.courses || [];
  const BOOKS = (data.books || []).slice().sort((a, b) => COURSES.findIndex(c => c.key === a.track) - COURSES.findIndex(c => c.key === b.track) || a.no - b.no);
  const SHELF = k => COURSES.find(c => c.key === k);
  const courseOf = b => SHELF(b.track);
  const shelfmark = b => (SHELF(b.track)?.code || '') + ' ' + b.no;
  const coverHTML = b => `<span class="cv" data-track="${b.track}" data-ink="${b.ink}"><span class="cv-top"><span>Shelfmark</span><span>${shelfmark(b)}</span></span><span class="cv-art">${b.cover || ''}</span><span class="cv-mid"><b>${esc(b.title)}</b><small>${esc(b.short)}</small></span><span class="cv-bot"></span></span>`;
  const mini = b => `<span class="mini" data-track="${b.track}" data-ink="${b.ink}" aria-hidden="true">${coverHTML(b)}</span>`;
  const coursePath = c => `/courses/${c.hash}`;
  const bookPath = b => `${coursePath(courseOf(b))}/${b.id}`;
  const courseByHash = h => COURSES.find(c => c.hash === h);
  const bookById = id => BOOKS.find(b => b.id === id);
  const modulesOf = c => (c.parts || []).flatMap(p => p.modules);
  const booksOf = c => BOOKS.filter(b => b.track === c.key);
  const bookFor = (c, no) => BOOKS.find(b => b.track === c.key && b.no === no);
  // maps an old hash route (#rag, #system-design, #courses) to its new path
  const pathForHash = h => {
    h = decodeURIComponent(h || '').replace(/^#/, '');
    if (!h || h === 'library' || h === 'courses') return '/library';
    const c = courseByHash(h); if (c) return coursePath(c);
    const b = bookById(h); if (b) return bookPath(b);
    return null;
  };
  return { COURSES, BOOKS, SHELF, courseOf, shelfmark, coverHTML, mini, colo, coursePath, bookPath, courseByHash, bookById, modulesOf, booksOf, bookFor, pathForHash };
}
