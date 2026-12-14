import { getCatalog, getPaths } from '@/lib/content';
import LibraryTabs from '@/components/LibraryTabs';
import { Resume } from '@/components/Progress';
import SearchButton from '@/components/SearchButton';
import { Today, CourseBento } from '@/components/LibraryHome';

export const metadata = { title: 'Your library' };
export const revalidate = 3600;

export default async function Library() {
  const cat = await getCatalog(), paths = await getPaths();
  const courses = cat.COURSES.map(c => ({ key: c.key, hash: c.hash, code: c.code, name: c.name, blurb: c.blurb,
    lessons: c.credit ? cat.modulesOf(c).reduce((a, m) => a + m.lessons.length, 0) : 0 }));
  return (
    <div className="view library">
      <section className="hero">
        <div>
          <Today paths={paths} total={cat.BOOKS.length} />
          <SearchButton className="home-search"><svg aria-hidden="true"><use href="#i-search" /></svg><span>Search every course: try idempotency, TTL or cosine</span><kbd>/</kbd></SearchButton>
        </div>
        <Resume />
      </section>
      <LibraryTabs current="courses" />
      <section className="home-courses" data-track="courses">
        <CourseBento courses={courses} />
      </section>
    </div>
  );
}
