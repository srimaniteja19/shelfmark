'use client';
// Keeps an open Shelfmark tab current. The page knows which content version it was rendered with; when you
// come back to the tab, and every minute while it's visible, it asks the server for the current version. If a
// lecture, course, video or roadmap changed, it re-fetches the page's data in place (no full reload) and says so.
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

const EVERY = 60_000;

export default function ContentWatcher({ version }) {
  const router = useRouter(), seen = useRef(version), busy = useRef(false), last = useRef(0);
  const [note, setNote] = useState(false);

  // a fresh server render brings a newer version: adopt it
  useEffect(() => { seen.current = version; }, [version]);

  useEffect(() => {
    let timer;
    const check = async (force) => {
      if (busy.current || document.visibilityState !== 'visible') return;
      if (!force && Date.now() - last.current < 15_000) return;
      busy.current = true; last.current = Date.now();
      try {
        const r = await fetch('/api/content-version', { cache: 'no-store' });
        if (r.ok) {
          const { v } = await r.json();
          if (v && v !== seen.current) {
            seen.current = v;
            router.refresh();              // re-runs the server layout and page, clears the router cache
            setNote(true); setTimeout(() => setNote(false), 3200);
          }
        }
      } catch {} finally { busy.current = false; }
    };
    const onVis = () => document.visibilityState === 'visible' && check(true);
    document.addEventListener('visibilitychange', onVis);
    addEventListener('focus', onVis);
    timer = setInterval(() => check(false), EVERY);
    check(true);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', onVis); removeEventListener('focus', onVis); };
  }, [router]);

  return note ? <div className="cw-note" role="status">Library updated</div> : null;
}
