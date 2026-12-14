// Turns a path (an ordered list of modules) and a weekly pace into a week-by-week plan.
export function plan(path, bookById, hours, startedOn) {
  const budget = Math.max(1, hours) * 60, weeks = [];
  let cur = null;
  for (const id of path.modules) {
    const b = bookById(id); if (!b) continue;
    if (!cur || (cur.items.length && cur.minutes + b.minutes > budget)) { cur = { n: weeks.length + 1, items: [], minutes: 0 }; weeks.push(cur); }
    cur.items.push(b); cur.minutes += b.minutes;
  }
  const start = startedOn ? new Date(startedOn + 'T12:00:00') : new Date();
  for (const w of weeks) { w.from = new Date(start); w.from.setDate(w.from.getDate() + (w.n - 1) * 7); w.to = new Date(w.from); w.to.setDate(w.to.getDate() + 6); }
  return weeks;
}
export const weekIndex = startedOn => !startedOn ? 0 : Math.max(0, Math.floor((Date.now() - new Date(startedOn + 'T00:00:00')) / (7 * 864e5)));
export const fmtRange = w => `${w.from.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} to ${w.to.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
export const PACES = [2, 4, 6, 8];
