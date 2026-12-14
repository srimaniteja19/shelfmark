'use client';
import { useEffect, useRef, useState } from 'react';
import { useCatalog } from './Catalog';
import { useSync, useStore, push, signOut } from '@/lib/progress';
import InstallApp from './InstallApp';

const ago = t => { const s = Math.round((Date.now() - t) / 1000); return s < 10 ? 'just now' : s < 60 ? s + ' seconds ago' : s < 3600 ? Math.round(s / 60) + ' min ago' : Math.round(s / 3600) + ' h ago'; };

export default function Account() {
  const S = useSync(), store = useStore(), { BOOKS } = useCatalog();
  const [open, setOpen] = useState(false);
  const box = useRef(null), back = useRef(null);
  const label = !S.user ? 'Account' : S.state === 'error' ? 'Offline' : S.state === 'syncing' ? 'Syncing' : 'Synced';

  useEffect(() => {
    if (!open) return;
    back.current = document.activeElement;
    box.current?.querySelector('button')?.focus();
    const key = e => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'Tab' && box.current) {
        const f = [...box.current.querySelectorAll('button:not([disabled])')], a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); }
      }
    };
    addEventListener('keydown', key);
    return () => { removeEventListener('keydown', key); back.current?.focus?.(); };
  }, [open]);

  const started = BOOKS.filter(b => store.books[b.id]).length, done = BOOKS.filter(b => store.books[b.id]?.finished).length;
  const st = S.state === 'error' ? 'Could not reach the server. Your progress is safe in this browser and will sync when it can.'
    : S.state === 'syncing' ? 'Syncing…' : S.at ? 'Synced ' + ago(S.at) + '.' : 'Ready.';

  return (<>
    <button type="button" className="sbtn abtn" onClick={() => setOpen(true)} aria-label={S.user ? `Account: ${S.user.email}, ${label.toLowerCase()}` : 'Account'}>
      <svg aria-hidden="true"><use href="#i-user" /></svg><span>{label}</span>{S.user && <i className={'dot ' + S.state}></i>}
    </button>
    <div className={'acct' + (open ? ' on' : '')} role="dialog" aria-modal="true" aria-labelledby="ac-h" onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}>
      {open && <div className="box" ref={box}>
        <div className="hd"><h2 id="ac-h">Your account</h2><button type="button" className="x" onClick={() => setOpen(false)}>Close</button></div>
        <div className="bd">
          <p className="who">Signed in as <b>{S.user?.email || '…'}</b></p>
          <p>Your reading progress and theme are saved to your account and follow you to any device you sign in on.</p>
          <dl className="stats"><div><dt>Modules opened</dt><dd>{started}</dd></div><div><dt>Finished</dt><dd>{done}<small>/{BOOKS.length}</small></dd></div></dl>
          <p className="st" role="status">{st}</p>
          {S.user?.admin && <p className="ac-links"><a href="/library/requests">Course requests</a></p>}
          <div className="acts"><button type="button" className="btn solid" onClick={() => push()}>Sync now</button><button type="button" className="btn" onClick={signOut}>Sign out</button></div>
          <div className="ac-install"><InstallApp className="btn">Install Shelfmark as an app</InstallApp></div>
        </div>
      </div>}
    </div>
  </>);
}
