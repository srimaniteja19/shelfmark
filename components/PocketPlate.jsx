'use client';
// One plate on its own: the figure from the module, started with the module's plates script.
import { useEffect, useRef } from 'react';
import { startPlates } from '@/lib/plates';
import { logActivity } from '@/lib/activity';

export default function PocketPlate({ html, js, kit }) {
  const ref = useRef(null);
  useEffect(() => {
    let alive = true, p = null;
    const root = ref.current?.closest('.view');
    logActivity('open');
    (async () => { try { p = await startPlates(root, js, kit); if (!alive) p?.stop?.(); } catch (e) { console.warn('plate failed', e); } })();
    return () => { alive = false; p?.stop?.(); };
  }, [html, js, kit]);
  return <div ref={ref} className="pk-fig" dangerouslySetInnerHTML={{ __html: html }} />;
}
