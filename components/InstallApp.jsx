'use client';
// Registers the service worker and offers "Install app" where the browser allows it.
// Chrome/Edge/Android give us an install prompt; iPhone/iPad Safari needs Share → Add to Home Screen.
import { useEffect, useState, useSyncExternalStore } from 'react';

const S = { prompt: null, installed: false, subs: new Set() };
const emit = () => S.subs.forEach(f => f());
const sub = f => { S.subs.add(f); return () => S.subs.delete(f); };
let started = false;

function start() {
  if (started || typeof window === 'undefined') return; started = true;
  S.installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.prompt = e; emit(); });
  addEventListener('appinstalled', () => { S.prompt = null; S.installed = true; emit(); });
  if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('/sw.js').catch(() => {});
  else if ('serviceWorker' in navigator && localStorage.getItem('sm-sw-dev')) navigator.serviceWorker.register('/sw.js').catch(() => {});
}

export function RegisterSW() { useEffect(start, []); return null; }

const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export default function InstallApp({ className = 'btn', children = 'Install the app' }) {
  useEffect(start, []);
  const snap = useSyncExternalStore(sub, () => (S.prompt ? 'p' : '') + (S.installed ? 'i' : ''), () => '');
  const [ios, setIos] = useState(false), [help, setHelp] = useState(false);
  useEffect(() => setIos(isIOS()), []);
  if (snap.includes('i')) return null;
  if (snap.includes('p')) return <button type="button" className={className} onClick={async () => { const p = S.prompt; S.prompt = null; emit(); p.prompt(); await p.userChoice.catch(() => {}); }}>{children}</button>;
  if (!ios) return null;
  return (<>
    <button type="button" className={className} onClick={() => setHelp(h => !h)} aria-expanded={help}>{children}</button>
    {help && <p className="ios-help" role="note">In Safari, tap <b>Share</b> <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8" fill="none" stroke="currentColor" stroke-width="2"/></svg> then <b>Add to Home Screen</b>.</p>}
  </>);
}
