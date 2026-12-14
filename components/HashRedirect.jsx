'use client';
// Old links used hashes (/#rag, /#system-design). Send them to the real page.
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCatalog } from './Catalog';

export default function HashRedirect() {
  const router = useRouter(), { pathForHash } = useCatalog();
  useEffect(() => {
    const h = location.hash;
    if (!h || h.startsWith('#ch-') || (location.pathname !== '/' && location.pathname !== '/library')) return;
    const p = pathForHash(h);
    if (p && p !== location.pathname) router.replace(p);
  }, [router, pathForHash]);
  return null;
}
