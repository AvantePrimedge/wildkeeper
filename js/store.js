// Everything is saved on this iPad only, in localStorage. No accounts, no server, no analytics.
export const APP = 'wildkeeper';
const KEY = 'wildkeeper.v1';
let S = null, mem = null;

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const isWeekend = (d = new Date()) => d.getDay() === 0 || d.getDay() === 6;

function fresh() {
  return {
    app: APP, schema: 1, created: today(),
    settings: {
      pinHash: null,
      dayMin: 60,          // school days: minutes in the app
      wkAuto: true,        // weekend mode turns on by itself on Saturday and Sunday
      holiday: false,      // a parent switches this on for school holidays
      wkMin: 180,          // weekend and holiday days: all screen time
      block: 30, brk: 15,  // play this long, then a get-up-and-move break with the app locked
      dayOverride: 0,      // a parent can open a later day of the week early
      sound: true
    },
    used: [],              // dates she opened the app: day N of the week is the Nth of these
    days: {},              // per date: { min, other, block, breakUntil, done: {game: true}, quests: [], pieces, warned }
    levels: {},            // per activity: { l, win, help, lock }
    pieces: 0,             // puzzle pieces earned in total
    solved: {},            // case id -> true (unlocks its field-guide card)
    sketches: [],          // { id, date, prompt, data } small JPEG data URLs
    stories: [],           // { id, title, text, date }
    storyDay: 0,           // how far through Story studio she is
    shoreSeen: {},         // feelings stories she has done
    heart: []              // heart quests she ticked: dates only, never what happened
  };
}

export function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || S.app !== APP) S = mem || fresh();
  const f = fresh();
  S.settings = { ...f.settings, ...S.settings };
  for (const k of Object.keys(f)) if (S[k] === undefined) S[k] = f[k];
  return S;
}
export const get = () => S || load();
export function save() {
  mem = S;
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; }
}
export function update(fn) { fn(get()); save(); }
export const set = () => get().settings;

export function day(d = today()) {
  const s = get();
  if (!s.days[d]) s.days[d] = { min: 0, other: 0, block: 0, breakUntil: 0, done: {}, quests: [], pieces: 0, warned: false };
  return s.days[d];
}

// Which day of the week's content she is on: 1 on the first day she opens it, 2 on the next day she opens it, and so on.
export function markUsed() {
  const s = get(), t = today();
  if (!s.used.includes(t)) { s.used.push(t); save(); }
}
export function dayNo() {
  const s = get(); const n = Math.max(s.used.length, 1, s.settings.dayOverride || 0);
  return n;
}
export const weekDay = () => ((dayNo() - 1) % 7) + 1;

// Puzzle pieces. A game earns one piece the first time she finishes it each day; a real quest earns two.
export function earn(key, n = 1) {
  const d = day(); if (key && d.done[key]) return 0;
  update(s => { if (key) d.done[key] = true; d.pieces += n; s.pieces += n; });
  return n;
}

// Replace everything from a backup, but only a Wildkeeper backup.
export function replaceAll(obj) {
  if (!obj || obj.app !== APP || typeof obj.settings !== 'object') throw new Error('This backup isn\'t from Wildkeeper.');
  S = obj; load(); save();
}
export function wipe() { S = fresh(); save(); }
