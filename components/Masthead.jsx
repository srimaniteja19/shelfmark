'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useCatalog } from './Catalog';
import { startSync } from '@/lib/progress';
import Skins from './Skins';
import Account from './Account';

export const openSearch = () => window.dispatchEvent(new Event('sm:search'));

export default function Masthead() {
  const path = usePathname(), { COURSES } = useCatalog();
  useEffect(() => { startSync(); }, []);
  return (
    <header className="mast">
      <Link className="brand" href="/library" aria-label="Shelfmark, back to your library"><svg><use href="#colophon" /></svg>Shelfmark</Link>
      <nav aria-label="Courses">
        <Link href="/library" data-track="courses" aria-current={path === '/library' ? 'page' : undefined}><i></i><span className="lg">Library</span><span className="sm">Library</span></Link>
        {COURSES.map(c => {
          const here = path.startsWith(`/courses/${c.hash}`);
          return <Link key={c.key} href={`/courses/${c.hash}`} data-track={c.key} aria-label={c.name} title={c.name} aria-current={here ? 'page' : undefined}><i></i><span className="lg">{c.name}</span><span className="sm">{c.code}</span></Link>;
        })}
      </nav>
      <div className="tools">
        <button type="button" className="sbtn" aria-label="Search every course" onClick={openSearch}><svg aria-hidden="true"><use href="#i-search" /></svg><span>Search</span><kbd>/</kbd></button>
        <Account />
        <Skins />
      </div>
    </header>
  );
}
