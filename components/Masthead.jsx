'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { startSync } from '@/lib/progress';
import Skins from './Skins';
import Account from './Account';

export const openSearch = () => window.dispatchEvent(new Event('sm:search'));

export default function Masthead() {
  useEffect(() => { startSync(); }, []);
  return (
    <header className="mast">
      <Link className="brand" href="/library" aria-label="Shelfmark, back to your library"><svg><use href="#colophon" /></svg>Shelfmark</Link>
      <div className="tools">
        <button type="button" className="sbtn" aria-label="Search every course" onClick={openSearch}><svg aria-hidden="true"><use href="#i-search" /></svg><span>Search</span><kbd>/</kbd></button>
        <Account />
        <Skins />
      </div>
    </header>
  );
}
