'use client';
import Link from 'next/link';
import { useSync } from '@/lib/progress';

export default function LibraryTabs({ current }) {
  const S = useSync();
  const tabs = [['courses', '/library', 'Courses'], ['progress', '/library/progress', 'Your progress'], ['resources', '/library/resources', 'Resources']];
  if (S.user?.admin || current === 'requests') tabs.push(['requests', '/library/requests', 'Requests']);
  return (
    <nav className="lib-tabs" aria-label="Library sections">
      {tabs.map(([k, href, label]) => <Link key={k} href={href} aria-current={current === k ? 'page' : undefined}>{label}</Link>)}
    </nav>
  );
}
