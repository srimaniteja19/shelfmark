'use client';
// Logs reading activity per local day (for the streak and heatmap). Fire and forget.
export const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function logActivity(kind) {
  try {
    fetch('/api/activity', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day: localDay(), [kind === 'part' ? 'parts' : 'opens']: 1 }) }).catch(() => {});
  } catch {}
}
