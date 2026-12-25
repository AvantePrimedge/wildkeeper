// Time limits. School days: a daily cap on time in the app (60 minutes by default).
// Weekend and holiday mode: a higher cap that counts all screen time (a parent adds time from other apps),
// played in blocks (30 minutes) with a get-up-and-move break (15 minutes) between them, when the app is locked.
import * as S from './store.js';

const st = () => S.set();
export const weekend = () => !!(st().holiday || (st().wkAuto && S.isWeekend()));
export const cap = () => (weekend() ? st().wkMin : st().dayMin);
export const used = () => { const d = S.day(); return Math.round(d.min + (weekend() ? d.other : 0)); };
export const left = () => Math.max(0, cap() - used() + (S.day().extra || 0));
export const dayDone = () => left() <= 0;
export const resting = () => weekend() && (S.day().breakUntil || 0) > Date.now();
export const breakDue = () => weekend() && S.day().block >= st().block;
export const backAt = () => new Date(S.day().breakUntil);

let last = Date.now(), active = Date.now();
['pointerdown', 'keydown', 'scroll'].forEach(e => addEventListener(e, () => { active = Date.now(); }, { passive: true, capture: true }));

// Called every 15 seconds. Counts time only while the app is on screen and has been touched in the last 3 minutes.
export function tick() {
  const now = Date.now(), dt = Math.min(now - last, 30000); last = now;
  if (document.hidden || now - active > 180000 || resting() || dayDone()) return null;
  const m = dt / 60000; let say = null;
  S.update(() => {
    const d = S.day(); d.min += m; if (weekend()) d.block += m;
    const l = left();
    if (!d.warned && l <= 5 && l > 0) { d.warned = true; say = 'Five more minutes today. Good time to finish what you\'re on.'; }
    if (weekend() && !d.bWarned && st().block - d.block <= 5 && d.block < st().block && l > 5) { d.bWarned = true; say = 'Five minutes till a move break.'; }
  });
  return say;
}
export function startBreak() {
  S.update(() => { const d = S.day(); d.breakUntil = Date.now() + st().brk * 60000; d.block = 0; d.bWarned = false; d.breaks = (d.breaks || 0) + 1; });
}
export function extend(mins) { S.update(() => { const d = S.day(); d.extra = (d.extra || 0) + mins; d.warned = false; }); }
export function addOther(mins) { S.update(() => { const d = S.day(); d.other = Math.max(0, (d.other || 0) + mins); }); }
export function endBreak() { S.update(() => { S.day().breakUntil = 0; }); }

export const MOVES = [
  ['20 star jumps', 'Touch your toes, then reach for the ceiling, 10 times', 'Walk around the house twice', 'Hold a plank for 20 seconds'],
  ['Balance on one leg for 30 seconds, then the other', '10 big arm circles each way', 'Bear crawl across the room and back', 'Dance to one whole song'],
  ['Get a glass of water', 'Look out the window and find three things far away', '10 squats', 'Shake out your arms and legs like a wet dog'],
  ['Go outside for some fresh air', 'Do a cartwheel, or three', 'Stretch your arms behind your back for 20 seconds', '15 high knees']
];
export const moves = () => MOVES[(S.day().breaks || 1) % MOVES.length];
