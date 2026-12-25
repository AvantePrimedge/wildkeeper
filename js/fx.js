// Small, soft sounds made on the fly: a wooden tap, a two-note chime for a piece, a low note for "not that one".
import * as S from './store.js';
let ctx = null;
const ac = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());
function note(f, t0, dur, vol = .12, type = 'sine') {
  const c = ac(), o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, c.currentTime + t0);
  g.gain.linearRampToValueAtTime(vol, c.currentTime + t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + t0 + dur);
  o.connect(g).connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + .05);
}
const SOUNDS = {
  tap: () => note(660, 0, .08, .05, 'triangle'),
  piece: () => { note(784, 0, .5, .1); note(1175, .12, .7, .08); },
  ok: () => { note(523, 0, .3, .09); note(784, .1, .45, .08); },
  no: () => note(220, 0, .25, .06, 'triangle'),
  win: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .11, .7, .08))
};
export function play(k) { if (!S.set().sound) return; try { SOUNDS[k]?.(); } catch (e) {} }
