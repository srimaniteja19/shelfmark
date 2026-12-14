import Link from 'next/link';
import Masthead from '@/components/Masthead';
import Search from '@/components/Search';
import HashRedirect from '@/components/HashRedirect';
import { CatalogProvider } from '@/components/Catalog';
import { getCatalogData } from '@/lib/content';

export default async function AppLayout({ children }) {
  const data = await getCatalogData();
  return (<CatalogProvider data={data}>
    <Masthead />
    <main id="view">{children}</main>
    <footer className="foot">
      <Link className="brand" href="/library"><svg><use href="#colophon" /></svg>Shelfmark</Link>
      <span>A private study library. Your reading progress syncs to your account.</span>
    </footer>
    <Search />
    <HashRedirect />
  </CatalogProvider>);
}
