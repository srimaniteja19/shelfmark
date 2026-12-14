import Link from 'next/link';
import Skins from '@/components/Skins';
import HashRedirect from '@/components/HashRedirect';

export default function PublicLayout({ children }) {
  return (<>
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
  </>);
}
