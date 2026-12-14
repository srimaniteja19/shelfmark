'use client';
// Paper sounds, made on the fly with Web Audio (no audio files): a page turn, an ink stamp and a pencil scratch.
// Off unless turned on in reading settings; quiet; never plays before you have interacted with the page.
const KEY = 'shelfmark-read';
let ctx = null, last = {};
export const soundOn = () => { try { return !!JSON.parse(localStorage.getItem(KEY) || '{}').sound; } catch { return false; } };

function ac() {
  if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx.state === 'running' ? ctx : null;
}
function noise(c, dur) {
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = b; return s;
}
function env(c, g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }

const SOUNDS = {
  // a page turning: a sweep of airy noise, rising then falling
  page(c, t) {
    const n = noise(c, .5), bp = c.createBiquadFilter(), g = c.createGain();
    bp.type = 'bandpass'; bp.Q.value = .9; bp.frequency.setValueAtTime(900, t); bp.frequency.exponentialRampToValueAtTime(3800, t + .16); bp.frequency.exponentialRampToValueAtTime(1400, t + .38);
    env(c, g, t, .06, .16, .34); n.connect(bp).connect(g).connect(c.destination); n.start(t); n.stop(t + .5);
  },
  // a rubber stamp: a soft low thump with a papery click on top
  stamp(c, t) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(52, t + .16);
    env(c, g, t, .004, .5, .22); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .3);
    const n = noise(c, .08), hp = c.createBiquadFilter(), gn = c.createGain();
    hp.type = 'highpass'; hp.frequency.value = 1800; env(c, gn, t, .002, .12, .05);
    n.connect(hp).connect(gn).connect(c.destination); n.start(t); n.stop(t + .08);
  },
  // a pencil: three quick scratches of fine noise
  pencil(c, t) {
    for (let i = 0; i < 3; i++) {
      const s = t + i * .075 + Math.random() * .02, n = noise(c, .09), bp = c.createBiquadFilter(), g = c.createGain();
      bp.type = 'bandpass'; bp.Q.value = 2.2; bp.frequency.value = 3800 + Math.random() * 1600;
      env(c, g, s, .012, .07 + Math.random() * .03, .06); n.connect(bp).connect(g).connect(c.destination); n.start(s); n.stop(s + .09);
    }
  }
};

export function play(name, { force = false } = {}) {
  if (typeof window === 'undefined' || (!force && !soundOn())) return;
  const now = performance.now(); if (now - (last[name] || 0) < 350) return; last[name] = now;   // no machine-gunning
  const c = ac(); if (!c) return;
  try { SOUNDS[name]?.(c, c.currentTime + .01); } catch {}
}
