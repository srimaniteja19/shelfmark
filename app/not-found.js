import Link from 'next/link';

export const metadata = { title: 'Not on the shelf' };

export default function NotFound() {
  return (
    <main id="view" className="nf">
      <div className="nf-art" aria-hidden="true">
        <svg viewBox="0 0 240 200">
          <rect x="20" y="168" width="200" height="10" fill="var(--ink)" />
          <rect x="36" y="58" width="30" height="110" fill="var(--lime)" stroke="var(--ink)" strokeWidth="4" />
          <rect x="70" y="40" width="30" height="128" fill="var(--pink)" stroke="var(--ink)" strokeWidth="4" />
          <rect x="104" y="70" width="30" height="98" fill="none" stroke="var(--ink)" strokeWidth="4" strokeDasharray="7 6" />
          <rect x="150" y="96" width="30" height="72" fill="var(--cyan)" stroke="var(--ink)" strokeWidth="4" transform="rotate(14 165 168)" />
          <text x="119" y="126" textAnchor="middle" fontSize="28" fontWeight="700" fontFamily="var(--disp)" fill="var(--ink)">?</text>
        </svg>
      </div>
      <p className="lbl">404 · Not on the shelf</p>
      <h1>This page isn't in the library.</h1>
      <p className="dek">The link may be old, or the module was moved. Everything that exists is one search away.</p>
      <div className="nf-acts"><Link className="btn solid" href="/library">Back to the library</Link><Link className="btn" href="/">Home</Link></div>
    </main>
  );
}
