'use client';
// A link only the library owner sees (the footer is shared by every reader).
import Link from 'next/link';
import { useSync } from '@/lib/progress';

export default function OwnerLink({ href, children }) {
  const S = useSync();
  return S.user?.admin ? <Link href={href}>{children}</Link> : null;
}
