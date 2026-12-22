import Link from 'next/link';
import { ViewTransition } from 'react';
import { StatusChip, CoverActions } from './Progress';
import Reader from './Reader';
import Highlighter from './Highlighter';
import ReadingSettings from './ReadingSettings';
import ProgressRail from './ProgressRail';
import Crumbs from './Crumbs';
import { ModuleVideos } from './Video';

// A module page: cover, running head, the lecture and its plates. Used by the reader and by draft previews.
export default function BookView({ b, c, m, cat, preview = null, videos = [] }) {
  const { bookPath, coursePath, booksOf, mini, shelfmark, colo } = cat;
  const L = { html: m.html, coverArt: m.cover_art, chapters: m.chapters };
  const list = booksOf(c), i = list.indexOf(b), prev = list[i - 1], next = list[i + 1];
  return (
    <div className="view" data-track={b.track} data-ink={b.ink} data-book={b.id}>
      {preview}
      <Crumbs items={[['Library', '/library'], [c.name, coursePath(c)], [`${shelfmark(b)} · ${b.title}`]]} />
      <ViewTransition name={`book-${b.id}`} share="morph" default="none"><section className="cover">
        <div className="ct"><Link href={coursePath(c)}>Shelfmark · {c.name}</Link><span>{shelfmark(b)} · added {b.added}</span></div>
        <div className="cm">
          <div>
            <div className="num"><span className="stk b">{shelfmark(b)}</span><span className="stk r">{c.name}</span></div>
            <h1>{b.title}</h1><p className="sub">{b.sub}</p>
            <div className="facts"><span className="chip">{b.parts} parts</span><span className="chip">{b.plates} interactive plates</span><span className="chip">about {b.minutes} min</span><StatusChip id={b.id} /></div>
          </div>
          <div className="art" id="cover-art" dangerouslySetInnerHTML={{ __html: L.coverArt }} />
        </div>
        <div className="cb">
          <span style={{ display: 'flex', alignItems: 'center', gap: 16 }}><span dangerouslySetInnerHTML={{ __html: mini(b) }} style={{ display: 'contents' }} /><span className="brand" dangerouslySetInnerHTML={{ __html: colo + 'Shelfmark' }} /></span>
          <CoverActions id={b.id} />
        </div>
      </section></ViewTransition>
      <ModuleVideos videos={videos} moduleId={b.id} />
      <div className="runhead"><div className="in"><Link className="rh-course" href={coursePath(c)} title={`Back to ${c.name}`} aria-label={`Back to ${c.name}`}><svg aria-hidden="true"><use href="#i-back" /></svg>{c.code}</Link><span className="ttl">{b.title}</span><span className="now" id="rh-now"></span><span className="left" id="rh-left" aria-live="off"></span><ReadingSettings />
        <label><span hidden>Jump to a part</span><select id="rh-jump" aria-label="Jump to a part" defaultValue={L.chapters[0]?.id}>{L.chapters.map(ch => <option key={ch.id} value={ch.id}>{ch.short}</option>)}</select></label></div>
        <div className="ink-bar" id="rh-rib" aria-hidden="true"><b className="fill" /><b className="wet" /></div></div>
      <div id="lec" dangerouslySetInnerHTML={{ __html: L.html }} />
      <nav className="mod-nav" aria-label="More in this course">
        {prev ? <Link className="btn" href={bookPath(prev)}><svg aria-hidden="true"><use href="#i-back" /></svg> {shelfmark(prev)}: {prev.title}</Link> : <span />}
        {next ? <Link className="btn solid" href={bookPath(next)}>{shelfmark(next)}: {next.title} <svg aria-hidden="true"><use href="#i-arrow" /></svg></Link> : <Link className="btn" href={coursePath(c)}>Back to {c.name}</Link>}
      </nav>
      {!preview && <Highlighter id={b.id} />}
      <ProgressRail id={b.id} chapters={L.chapters} />
      <Reader minutes={b.minutes} id={b.id} js={b.js ? `/lectures/${b.id}.js?v=${b.v || 0}` : null} kit={!!c.credit} />
    </div>
  );
}
