'use client';
// Reading progress: kept in this browser (localStorage) and synced to your account.
import { useSyncExternalStore } from 'react';

const KEY = 'shelfmark-v1';
const EMPTY = { books: {} };
let store = EMPTY, ver = 0;
const subs = new Set();
const emit = () => { ver++; subs.forEach(f => f()); };

function load() {
  if (ver || typeof window === 'undefined') return;
  try { const s = JSON.parse(localStorage.getItem(KEY)); store = s && s.books ? s : { books: {} }; } catch { store = { books: {} }; }
  ver = 1;
}
const subscribe = f => { load(); subs.add(f); return () => subs.delete(f); };

// Re-renders when progress changes. Returns the empty store during server render and hydration.
export function useStore() {
  const v = useSyncExternalStore(subscribe, () => (load(), ver), () => 0);
  return v ? store : EMPTY;
}
export function getStore() { load(); return store; }

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {}
  emit(); schedulePush();
}
export const rec = id => (load(), store.books[id] || (store.books[id] = { read: {}, last: null, finished: false, total: 12, seen: 0 }));
export const pct = (s, b) => { const r = s.books[b.id]; if (!r) return 0; if (r.finished) return 100; return Math.round(100 * Object.keys(r.read || {}).length / (r.total || 12)); };
export const status = (s, b) => { const r = s.books[b.id]; if (!r) return ['Not started', '']; if (r.finished) return ['Finished', 'done']; if (Object.keys(r.read || {}).length || r.last) return ['Reading', 'reading']; return ['Not started', '']; };

/* ---------- sync with the account ---------- */
export const Sync = { user: null, state: 'off', at: 0, timer: 0, retry: 0, busy: false, again: false, started: false };
const syncSubs = new Set();
let syncVer = 0;
const syncEmit = () => { syncVer++; syncSubs.forEach(f => f()); };
export function useSync() {
  useSyncExternalStore(f => (syncSubs.add(f), () => syncSubs.delete(f)), () => syncVer, () => 0);
  return Sync;
}
const setState = st => { Sync.state = st; syncEmit(); };

const api = (url, opt = {}) => fetch(url, { method: opt.method || 'GET', credentials: 'same-origin', keepalive: !!opt.keepalive,
  headers: opt.body ? { 'Content-Type': 'application/json' } : {}, body: opt.body ? JSON.stringify(opt.body) : undefined });
export { api };

function localData() {
  let skin = null, skinAt = 0; try { skin = localStorage.getItem('shelfmark-skin'); skinAt = +localStorage.getItem('shelfmark-skin-at') || 0; } catch {}
  return skin ? { books: store.books, skin, skinAt } : { books: store.books };
}
function adopt(d) {
  if (!d || !d.books) return;
  for (const [id, r] of Object.entries(d.books)) store.books[id] ? Object.assign(store.books[id], r) : (store.books[id] = r);
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {}
  let skinAt = 0; try { skinAt = +localStorage.getItem('shelfmark-skin-at') || 0; } catch {}
  if (d.skin && (d.skinAt || 0) > skinAt && ['paper', 'lilac', 'night'].includes(d.skin)) {
    try { localStorage.setItem('shelfmark-skin', d.skin); localStorage.setItem('shelfmark-skin-at', d.skinAt); } catch {}
    document.documentElement.dataset.skin = d.skin;
    window.dispatchEvent(new Event('sm:skin'));
  }
  emit();
}
export async function push() {
  if (!Sync.user) return;
  if (Sync.busy) { Sync.again = true; return; }
  load(); Sync.busy = true; clearTimeout(Sync.timer); Sync.timer = 0; setState('syncing');
  try {
    const r = await api('/api/progress', { method: 'PUT', body: { data: localData() } });
    if (r.status === 401) { location.href = '/login?next=' + encodeURIComponent(location.pathname); return; }
    if (!r.ok) throw 0;
    adopt((await r.json()).data);
    Sync.at = Date.now(); setState('ok');
  } catch { setState('error'); clearTimeout(Sync.retry); Sync.retry = setTimeout(push, 30000); }
  finally { Sync.busy = false; if (Sync.again) { Sync.again = false; schedulePush(); } }
}
export function schedulePush() { if (!Sync.user) return; clearTimeout(Sync.timer); Sync.timer = setTimeout(push, 1500); }

// called once by the app shell: find out who is signed in, then sync
export async function startSync() {
  if (Sync.started || typeof window === 'undefined') return;
  Sync.started = true; load();
  addEventListener('pagehide', () => { if (Sync.user && Sync.timer) api('/api/progress', { method: 'PUT', body: { data: localData() }, keepalive: true }); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Sync.user && Date.now() - Sync.at > 20000) push(); });
  try {
    const r = await api('/api/auth/me'); const j = await r.json();
    if (j.user) { Sync.user = j.user; syncEmit(); push(); }
  } catch { setState('error'); }
}

export async function signOut() {
  try { await api('/api/auth/logout', { method: 'POST' }); } catch {}
  Sync.user = null; clearTimeout(Sync.timer); clearTimeout(Sync.retry);
  try { navigator.serviceWorker?.controller?.postMessage('sm:clear'); const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith('sm-pages') || k.startsWith('sm-data')).map(k => caches.delete(k))); } catch {}
  location.href = '/';
}
