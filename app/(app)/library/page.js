import Link from 'next/link';
import { getCatalog, getPaths } from '@/lib/content';
import Heatmap from '@/components/Heatmap';
import { MyPath } from '@/components/Paths';
import { DoneCount, Resume } from '@/components/Progress';
import SearchButton from '@/components/SearchButton';
import CourseCard from '@/components/CourseCard';

export const metadata = { title: 'Your library' };


export const revalidate = 3600;

export default async function Library() {
  const cat = await getCatalog(), { BOOKS, COURSES } = cat, paths = await getPaths();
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
      <div className="lib-row">
        <MyPath paths={paths} />
        <nav className="lib-links" aria-label="Your tools">
          <Link href="/paths" data-ink="lime"><svg aria-hidden="true"><use href="#i-path" /></svg><span><b>Learning paths</b><small>Goals with a weekly plan</small></span></Link>
          <Link href="/notes" data-ink="pink"><svg aria-hidden="true"><use href="#i-note" /></svg><span><b>My notes</b><small>Highlights and margin notes</small></span></Link>
        </nav>
      </div>
      <Heatmap />
      <section className="home-courses" data-track="courses">
        <div className="shelf-h"><h2><i></i>Courses</h2></div>
        <div className="cgrid">{COURSES.map(c => <CourseCard key={c.key} c={c} cat={cat} />)}</div>
      </section>
    </div>
  );
}
