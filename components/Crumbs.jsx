import Link from 'next/link';
// Library › Course › Module
export default function Crumbs({ items }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>{items.map(([label, href], i) => <li key={i}>{href && i < items.length - 1 ? <Link href={href}>{label}</Link> : <span aria-current="page">{label}</span>}</li>)}</ol>
    </nav>
  );
}
