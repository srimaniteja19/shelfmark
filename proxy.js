// Everything except the homepage and sign-in page needs an account.
// The session cookie is signed, so this check needs no database call and pages stay static and fast.
import { NextResponse } from 'next/server';
import { COOKIE, readCookieValue } from './lib/server/session.js';

const PUBLIC = new Set(['/', '/login']);

export function proxy(req) {
  const { pathname, search } = req.nextUrl;
  if (pathname.startsWith('/api/')) return NextResponse.next(); // API routes check the session themselves
  let signedIn = false;
  try { signedIn = !!readCookieValue(req.cookies.get(COOKIE)?.value); } catch { signedIn = false; }

  if (PUBLIC.has(pathname)) {
    if (signedIn) return NextResponse.redirect(new URL(req.nextUrl.searchParams.get('next')?.startsWith('/') ? req.nextUrl.searchParams.get('next') : '/library', req.url));
    return NextResponse.next();
  }
  if (signedIn) return NextResponse.next();

  // plates scripts and the search index answer 401; pages send you to sign in
  if (pathname.startsWith('/lectures/') || pathname.endsWith('.json')) return new NextResponse('Sign in first.', { status: 401 });
  const to = new URL('/login', req.url);
  to.searchParams.set('next', pathname + search);
  return NextResponse.redirect(to);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.svg|robots.txt|icon.svg|sw.js|manifest.webmanifest|offline.html|icons/).*)']
};
