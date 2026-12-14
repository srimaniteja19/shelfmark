import Link from 'next/link';
import { getCatalog } from '@/lib/content';
import { DoneCount, Resume, StatusChip } from '@/components/Progress';
import SearchButton from '@/components/SearchButton';
import CourseCard from '@/components/CourseCard';

export const metadata = { title: 'Your library' };


export const revalidate = 3600;

export default async function Library() {
  const cat = await getCatalog(), { BOOKS, COURSES, booksOf, bookPath, coursePath, shelfmark } = cat;
  const hours = Math.round(BOOKS.reduce((a, b) => a + b.minutes, 0) / 60);
  return (
    <div className="view library">
      <section className="hero">
        <div>
          <p className="kicker lbl">Your library · {COURSES.length} courses · {BOOKS.length} modules · <DoneCount /> finished</p>
          <h1>Courses in <span className="sd">systems</span>, <span className="ai">AI</span> and craft</h1>
          <p className="dek">About {hours} hours of interactive reading. Open a course, or pick up where you stopped.</p>
          <SearchButton className="home-search"><svg aria-hidden="true"><use href="#i-search" /></svg><span>Search every course: try idempotency, TTL or cosine</span><kbd>/</kbd></SearchButton>
        </div>
        <Resume />
      </section>
      <section className="home-courses" data-track="courses">
        <div className="shelf-h"><h2><i></i>Courses</h2></div>
        <div className="cgrid">{COURSES.map(c => <CourseCard key={c.key} c={c} cat={cat} />)}</div>
      </section>
      <section className="catalog-wrap"><h2>Every module</h2>
        {COURSES.map(c => (
          <div className="cat-group" key={c.key} data-track={c.key}>
            <h3><Link href={coursePath(c)}><i></i>{c.name}</Link></h3>
            <div className="scroll"><table className="cat">
              <thead><tr><th>Module</th><th>Title</th><th>Length</th><th>Status</th></tr></thead>
              <tbody>{booksOf(c).map(b => (
                <tr key={b.id} data-track={b.track} data-ink={b.ink}><td>{shelfmark(b)}</td><td><Link href={bookPath(b)}>{b.title}</Link></td><td>{b.parts} parts · {b.minutes} min</td><td><StatusChip id={b.id} /></td></tr>
              ))}</tbody>
            </table></div>
          </div>
        ))}
      </section>
    </div>
  );
}
