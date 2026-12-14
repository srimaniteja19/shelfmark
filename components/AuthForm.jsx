'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';

export default function AuthForm({ signup }) {
  const sp = useSearchParams();
  const [mode, setMode] = useState(sp.get('mode') === 'signup' && signup !== 'closed' ? 'signup' : 'login');
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const up = mode === 'signup';
  const next = (n => (n && n.startsWith('/') && !n.startsWith('//') ? n : '/library'))(sp.get('next'));

  async function submit(e) {
    e.preventDefault(); setErr('');
    const f = Object.fromEntries(new FormData(e.currentTarget));
    if (!/\S+@\S+\.\S+/.test(f.email || '')) return setErr('Enter a valid email address.');
    if ((f.password || '').length < 8) return setErr('Use a password of at least 8 characters.');
    setBusy(true);
    try {
      const r = await fetch('/api/auth/' + mode, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Something went wrong. Try again.');
      location.assign(next);
    } catch (x) { setErr(x.message || 'Could not reach the server.'); setBusy(false); }
  }

  return (<>
    <h1>{up ? 'Create your account' : 'Welcome back'}</h1>
    <p className="dek">{up ? 'An account keeps your progress and theme in sync on every device.' : 'Sign in to open your library.'}{sp.get('next') && !up ? ' You need to be signed in to see that page.' : ''}</p>
    {signup !== 'closed' && <div className="tabs" role="tablist">
      <button type="button" role="tab" aria-selected={!up} onClick={() => { setMode('login'); setErr(''); }}>Sign in</button>
      <button type="button" role="tab" aria-selected={up} onClick={() => { setMode('signup'); setErr(''); }}>Create account</button>
    </div>}
    <form noValidate onSubmit={submit}>
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" autoComplete={up ? 'new-password' : 'current-password'} minLength={8} required />{up && <small>At least 8 characters.</small>}</label>
      {up && signup === 'code' && <label>Invite code<input name="code" autoComplete="off" required /><small>This library is invite-only.</small></label>}
      {err && <p className="err" role="alert">{err}</p>}
      <button className="btn solid" type="submit" disabled={busy}>{busy ? (up ? 'Creating…' : 'Signing in…') : (up ? 'Create account' : 'Sign in')}</button>
    </form>
  </>);
}
