import InstallApp from '@/components/InstallApp';
import Link from 'next/link';
import Masthead from '@/components/Masthead';
import Search from '@/components/Search';
import HashRedirect from '@/components/HashRedirect';
import { CatalogProvider } from '@/components/Catalog';
import { getCatalogData, getContentVersion } from '@/lib/content';
import ContentWatcher from '@/components/ContentWatcher';
import OwnerLink from '@/components/OwnerLink';
import Shortcuts from '@/components/Shortcuts';

export default async function AppLayout({ children }) {
  const [full, version] = await Promise.all([getCatalogData(), getContentVersion().catch(() => '0')]);
  // the browser only needs names and module metadata, not course outlines (which can list unpublished modules)
  const data = { courses: full.courses.map(({ parts, blurb, ...c }) => c), books: full.books };
  return (<CatalogProvider data={data}>
    <Masthead />
    <main id="view">{children}</main>
    <footer className="foot">
      <div className="foot-id">
        <Link className="brand" href="/library"><svg><use href="#colophon" /></svg>Shelfmark</Link>
        <p>A private study library. Your reading progress, notes and paths sync to your account.</p>
      </div>
      <nav className="foot-col" aria-label="Courses">
        <h2>Courses</h2>
        {data.courses.map(c => <Link key={c.key} href={`/courses/${c.hash}`} data-track={c.key}><i></i>{c.name}</Link>)}
      </nav>
      <nav className="foot-col" aria-label="Your library">
        <h2>Your library</h2>
        <Link href="/library">Library</Link>
        <Link href="/library/progress">Your progress</Link>
        <Link href="/library/resources">Resources</Link>
        <Link href="/paths">Learning paths</Link>
        <Link href="/notes">My notes</Link>
        <OwnerLink href="/library/requests">Requests</OwnerLink>
      </nav>
      <div className="foot-bot"><span>Shelfmark · {new Date().getFullYear()}</span><span>Press <kbd>/</kbd> to search · <kbd>?</kbd> for shortcuts</span><InstallApp className="foot-install">Install the app</InstallApp></div>
    </footer>
    <Search />
    <Shortcuts />
    <HashRedirect />
    <ContentWatcher version={version} />
  </CatalogProvider>);
}
