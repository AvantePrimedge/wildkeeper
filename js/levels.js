// How hard each activity is. Up after 3 clean goes, down after 2 that needed help (a clue, or "too hard").
// A parent can move or lock any level.
import * as S from './store.js';

export const SKILLS = [
  { id: 'patrol', name: 'Beach patrol', start: 2, steps: ['2 notes, then 3 answers', '3 notes, then 4 answers', '4 notes, 4 answers, then say why in her own words'] },
  { id: 'shore', name: 'Read the shore', start: 2, steps: ['Pick the feelings, then 3 ideas', 'Her idea first, then 3 ideas', 'Her idea first, then put 3 ideas in order, best to worst'] },
  { id: 'hatch', name: 'Hatchling run', start: 2, steps: ['4 by 4 sand', '5 by 5 sand', '6 by 6 sand', '6 by 6 with rocks', '7 by 7 with rocks'] },
  { id: 'match', name: 'Shore match', start: 2, steps: ['6 pairs', '8 pairs', '10 pairs', '12 pairs'] },
  { id: 'violin', name: 'Quest: violin', start: 1, steps: ['Bow hold', 'Open strings', 'Rhythms on A and E', 'First finger'] },
  { id: 'splits', name: 'Quest: splits', start: 1, steps: ['Warm up and reach', 'Half splits', 'Splits slide', 'Deeper holds'] },
  { id: 'gym', name: 'Quest: gym', start: 2, steps: ['Strong middle', 'Wall walks', 'Handstand holds', 'Handstand roll'] },
  { id: 'draw', name: 'Quest: drawing', start: 2, steps: ['From real life', 'Three sizes', 'Vet kit', 'New creature'] },
  { id: 'origami', name: 'Quest: origami', start: 2, steps: ['Best three', 'Invent one', 'Tiny version', 'Teach it'] },
  { id: 'write', name: 'Quest: writing', start: 2, steps: ['Postcard', 'Case notes', 'Creature\'s side', 'Keeper\'s guide'] }
];
export const skill = id => SKILLS.find(s => s.id === id);
const cur = id => S.get().levels[id] || { l: skill(id).start, win: 0, help: 0 };
export const info = cur;
export const level = id => cur(id).l;
export const setLevel = (id, l, lock) => S.update(s => { s.levels[id] = { ...cur(id), l: Math.max(1, Math.min(skill(id).steps.length, l)), win: 0, help: 0, ...(lock === undefined ? {} : { lock }) }; });

export function scored(id, clean) {
  const x = { ...cur(id) }, top = skill(id).steps.length, was = x.l;
  if (x.lock) return null;
  if (clean) { x.help = 0; if (++x.win >= 3) { x.win = 0; x.l = Math.min(top, x.l + 1); } }
  else { x.win = 0; if (++x.help >= 2) { x.help = 0; x.l = Math.max(1, x.l - 1); } }
  S.update(s => { s.levels[id] = x; });
  return x.l > was ? 'up' : x.l < was ? 'down' : null;
}
