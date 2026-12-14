'use client';
export default function SearchButton({ className, children }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event('sm:search'))}>{children}</button>;
}
