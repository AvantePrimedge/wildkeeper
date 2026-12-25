// The week's content. Packs are JSON files in packs/, so a new week is a new file, not new code.
import * as S from './store.js';
let P = null;
export const setPack = p => { P = p; };
export const pack = () => P;
export const dayInfo = (n = S.weekDay()) => P.days.find(d => d.day === n) || P.days[0];
export const caseFor = (n = S.weekDay()) => P.cases.find(c => c.day === n) || P.cases[0];
export const caseById = id => P.cases.find(c => c.id === id);
export const openCases = () => P.cases.filter(c => c.day <= Math.min(7, S.dayNo()));
export const sketchFor = (n = S.weekDay()) => P.sketch.find(s => s.day === n) || P.sketch[0];
export const shoreFor = (n = S.weekDay()) => P.shore.filter(s => s.day === n);
// The three real-life quests offered today: one to move, one to make, one from the heart.
export function questsFor(n = S.dayNo()) {
  const q = P.quests, b = q.body[(n - 1) % q.body.length], m = q.make[(n - 1) % q.make.length], h = q.heart[(n - 1) % q.heart.length];
  return { body: b, make: m, heart: h };
}
