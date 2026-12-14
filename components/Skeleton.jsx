// Hatched placeholder blocks shown while data loads, so the layout doesn't jump.
export default function Skeleton({ rows = 3, kind = 'row', label = 'Loading' }) {
  return <div className="sk-stack" role="status" aria-label={label}>{Array.from({ length: rows }, (_, i) => <span key={i} className={'sk sk-' + kind} />)}</div>;
}
