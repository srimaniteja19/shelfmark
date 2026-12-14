import Link from 'next/link';
import Masthead from '@/components/Masthead';
import Search from '@/components/Search';
import HashRedirect from '@/components/HashRedirect';

export default function AppLayout({ children }) {
  return (<>
    <Masthead />
    <main id="view">{children}</main>
    <footer className="foot">
      <Link className="brand" href="/library"><svg><use href="#colophon" /></svg>Shelfmark</Link>
      <span>A private study library. Your reading progress syncs to your account.</span>
    </footer>
    <Search />
    <HashRedirect />
  </>);
}
