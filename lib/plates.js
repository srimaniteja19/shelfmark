'use client';
// Loads a module's plates script (and the shared kit) once, then starts its plates inside a root element.
const loaded = {}, platesFor = {};
const loadScript = src => loaded[src] || (loaded[src] = new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; no(new Error('could not load ' + src)); }; document.body.appendChild(s);
}));

// returns the plates object (call .stop() when leaving), or null
export async function startPlates(root, js, kit) {
  if (!js) return null;
  if (!platesFor[js]) { if (kit) await loadScript('/lectures/kit.js'); await loadScript(js); platesFor[js] = window.SM_PLATES; }
  const p = platesFor[js];
  p?.init(root);
  return p;
}
