import Link from 'next/link';
import Masthead from '@/components/Masthead';
import Search from '@/components/Search';
import HashRedirect from '@/components/HashRedirect';
import { CatalogProvider } from '@/components/Catalog';
import { getCatalogData } from '@/lib/content';

export default async function AppLayout({ children }) {
  const full = await getCatalogData();
  // the browser only needs names and module metadata, not course outlines (which can list unpublished modules)
  const data = { courses: full.courses.map(({ parts, blurb, ...c }) => c), books: full.books };
  return (<CatalogProvider data={data}>
    <Masthead />
    <main id="view">{children}</main>
    <footer className="foot">
      <Link className="brand" href="/library"><svg><use href="#colophon" /></svg>Shelfmark</Link>
      <nav className="foot-nav" aria-label="Courses">
        <Link href="/library">Library</Link>
        {data.courses.map(c => <Link key={c.key} href={`/courses/${c.hash}`} data-track={c.key}><i></i>{c.name}</Link>)}
        <Link href="/library/progress">Your progress</Link>
        <Link href="/paths">Learning paths</Link>
        <Link href="/notes">My notes</Link>
      </nav>
      <span>A private study library. Your reading progress syncs to your account.</span>
    </footer>
    <Search />
    <HashRedirect />
  </CatalogProvider>);
}
