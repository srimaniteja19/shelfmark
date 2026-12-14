'use client';
// All your highlights and notes, grouped by course and module: a cheat sheet you can export.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCatalog } from './Catalog';
import { listHighlights, updateHighlight, deleteHighlight } from '@/lib/highlights';
import { setPending } from '@/lib/nav';
import Skeleton from './Skeleton';

const fmtDate = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function Notes() {
  const cat = useCatalog(), router = useRouter(), sp = useSearchParams();
  const [list, setList] = useState(null), [err, setErr] = useState(''), [edit, setEdit] = useState(null), [onlyNotes, setOnlyNotes] = useState(false);
  const course = cat.COURSES.find(c => c.hash === sp.get('course'));

  useEffect(() => { listHighlights().then(setList).catch(e => setErr(e.message)); }, []);

  const groups = useMemo(() => {
    if (!list) return [];
    const order = new Map(cat.BOOKS.map((b, i) => [b.id, i]));
    const byBook = new Map();
    for (const h of list) {
      const b = cat.bookById(h.module); if (!b || (course && b.track !== course.key) || (onlyNotes && !h.note)) continue;
      if (!byBook.has(b.id)) byBook.set(b.id, []);
      byBook.get(b.id).push(h);
    }
    return [...byBook.entries()].sort((x, y) => order.get(x[0]) - order.get(y[0])).map(([id, hs]) => {
      const b = cat.bookById(id);
      return { b, c: cat.courseOf(b), hs: hs.sort((x, y) => x.ch.localeCompare(y.ch) || x.unit - y.unit || x.start - y.start) };
    });
  }, [list, cat, course, onlyNotes]);
  const count = groups.reduce((a, g) => a + g.hs.length, 0), notes = groups.reduce((a, g) => a + g.hs.filter(h => h.note).length, 0);

  const open = h => { const b = cat.bookById(h.module); setPending({ b: b.id, ch: h.ch, n: h.unit }); router.push(cat.bookPath(b)); };
  const saveNote = async (h, note) => { try { const n = await updateHighlight(h.id, { note }); setList(l => l.map(x => x.id === n.id ? n : x)); setEdit(null); } catch (e) { setErr(e.message); } };
  const remove = async h => { try { await deleteHighlight(h.id); setList(l => l.filter(x => x.id !== h.id)); } catch (e) { setErr(e.message); } };

  function markdown() {
    const title = course ? `${course.name}: my notes` : 'Shelfmark: my notes';
    let md = `# ${title}\n\n_Exported ${fmtDate(Date.now())} · ${count} highlights, ${notes} notes_\n`;
    let lastC = null;
    for (const g of groups) {
      if (!course && g.c.key !== lastC) { md += `\n## ${g.c.name}\n`; lastC = g.c.key; }
      md += `\n${course ? '##' : '###'} ${cat.shelfmark(g.b)}: ${g.b.title}\n\n`;
      for (const h of g.hs) md += `> ${h.quote.replace(/\n+/g, ' ')}\n${h.note ? `\n${h.note.trim()}\n` : ''}\n`;
    }
    return md;
  }
  const download = () => {
    const blob = new Blob([markdown()], { type: 'text/markdown' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `shelfmark-notes${course ? '-' + course.hash : ''}.md`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(markdown()); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { download(); } };

  return (<>
    <section className="nt-head" data-track={course?.key || 'courses'}>
      <div>
        <p className="lbl"><Link href="/library">Library</Link> · {list ? `${count} highlights · ${notes} notes` : 'Loading…'}</p>
        <h1>{course ? <>Notes: {course.name}</> : 'My notes'}</h1>
        <p className="dek">Everything you have highlighted, in course order. Select text in any module to add to it.</p>
      </div>
      <div className="nt-acts">
        <button type="button" className="btn solid" onClick={download} disabled={!count}>Export Markdown</button>
        <button type="button" className="btn" onClick={copy} disabled={!count}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
    </section>
    <nav className="nt-filter" aria-label="Filter notes">
      <Link href="/notes" aria-current={!course ? 'page' : undefined} data-track="courses"><i></i>All courses</Link>
      {cat.COURSES.map(c => <Link key={c.key} href={`/notes?course=${c.hash}`} aria-current={course?.key === c.key ? 'page' : undefined} data-track={c.key}><i></i>{c.name}</Link>)}
      <label className="only"><input type="checkbox" checked={onlyNotes} onChange={e => setOnlyNotes(e.target.checked)} /> Only with notes</label>
    </nav>
    <div className="nt-body">
      {err && <p className="err" role="alert">{err}</p>}
      {!list && !err && <Skeleton rows={4} kind="row" label="Loading your notes" />}
      {list && !count && <div className="nt-empty"><b>No highlights here yet.</b><p>Open any module, select a sentence, and pick a colour or <b>Note</b>. It shows up here.</p></div>}
      {groups.map(g => (
        <section className="nt-mod" key={g.b.id} data-track={g.b.track} data-ink={g.b.ink}>
          <h2><Link href={cat.bookPath(g.b)}><span className="lbl">{cat.shelfmark(g.b)}</span>{g.b.title}</Link></h2>
          <ol>{g.hs.map(h => (
            <li key={h.id} data-c={h.color}>
              <blockquote onClick={() => open(h)} title="Open this passage">{h.quote}</blockquote>
              {edit?.id === h.id
                ? <div className="nt-edit"><textarea rows={3} value={edit.note} autoFocus onChange={e => setEdit({ ...edit, note: e.target.value })} placeholder="Add a note…" />
                    <div><button type="button" className="btn solid" onClick={() => saveNote(h, edit.note)}>Save</button><button type="button" className="btn" onClick={() => setEdit(null)}>Cancel</button></div></div>
                : h.note ? <p className="note">{h.note}</p> : null}
              <div className="meta"><span>{fmtDate(h.created_at)}</span>
                <button type="button" onClick={() => open(h)}>Open passage</button>
                <button type="button" onClick={() => setEdit({ id: h.id, note: h.note || '' })}>{h.note ? 'Edit note' : 'Add note'}</button>
                <button type="button" onClick={() => remove(h)}>Remove</button></div>
            </li>))}</ol>
        </section>))}
    </div>
  </>);
}
