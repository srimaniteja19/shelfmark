import { getCatalog } from '@/lib/content';
import LibraryTabs from '@/components/LibraryTabs';
import { DoneCount, Resume } from '@/components/Progress';
import SearchButton from '@/components/SearchButton';
import CourseCard from '@/components/CourseCard';

export const metadata = { title: 'Your library' };


export const revalidate = 3600;

export default async function Library() {
  const cat = await getCatalog(), { BOOKS, COURSES } = cat;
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
      <LibraryTabs current="courses" />
      <section className="home-courses" data-track="courses">
        <div className="cgrid stagger">{COURSES.map(c => <CourseCard key={c.key} c={c} cat={cat} />)}</div>
      </section>
    </div>
  );
}
