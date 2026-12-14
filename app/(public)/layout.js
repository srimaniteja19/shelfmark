import Link from 'next/link';
import Skins from '@/components/Skins';
import HashRedirect from '@/components/HashRedirect';
import { CatalogProvider } from '@/components/Catalog';
import { getCatalogData } from '@/lib/content';

export default async function PublicLayout({ children }) {
  // only ids and paths reach visitors who are not signed in (for old #links)
  const { courses, books } = await getCatalogData();
  const data = { courses: courses.map(c => ({ key: c.key, hash: c.hash })), books: books.map(b => ({ id: b.id, track: b.track })) };
  return (<CatalogProvider data={data}>
    <header className="mast pub">
      <Link className="brand" href="/"><svg><use href="#colophon" /></svg>Shelfmark</Link>
      <div className="tools">
        <Link className="sbtn" href="/login"><svg aria-hidden="true"><use href="#i-user" /></svg><span className="keep">Sign in</span></Link>
        <Skins />
      </div>
    </header>
    <main id="view">{children}</main>
    <footer className="foot">
      <Link className="brand" href="/"><svg><use href="#colophon" /></svg>Shelfmark</Link>
      <span>A private study library. Sign in to read.</span>
    </footer>
    <HashRedirect />
  </CatalogProvider>);
}
