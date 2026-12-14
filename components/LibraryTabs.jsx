import Link from 'next/link';

export default function LibraryTabs({ current }) {
  const tabs = [['courses', '/library', 'Courses'], ['progress', '/library/progress', 'Your progress']];
  return (
    <nav className="lib-tabs" aria-label="Library sections">
      {tabs.map(([k, href, label]) => <Link key={k} href={href} aria-current={current === k ? 'page' : undefined}>{label}</Link>)}
    </nav>
  );
}
