import * as S from './store.js';
import * as C from './clock.js';
import * as V from './voice.js';
import { show, toast, esc, art } from './ui.js';
import { setPack } from './pack.js';
import home from './home.js';
import patrol from './patrol.js';
import shore from './shore.js';
import hatch from './hatch.js';
import match from './match.js';
import sketch from './sketch.js';
import story from './story.js';
import quest from './quest.js';
import picture from './picture.js';
import storm from './storm.js';
import logbook from './logbook.js';
import parent from './parent.js';

const ROUTES = { home, patrol, shore, hatch, match, sketch, story, quest, picture, storm, logbook, parent };
const FREE = new Set(['parent']); // open even when the day is done or a break is on

function lockScreen() {
  if (C.resting()) {
    const t = C.backAt().toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' });
    show(`<main class="lockscr" style="background-image:linear-gradient(#10262bdd,#10262bdd),${art('shore')}"><div class="panel">
      <h2>Move break</h2><p>Up you get. The bay will still be here.</p>
      <ol class="moves">${C.moves().map(m => `<li>${esc(m)}</li>`).join('')}</ol>
      <p class="big">Back at ${t}</p><p class="meta">Wildkeeper opens again by itself.</p>
      <button type="button" class="ghost" data-go="parent">Grown-ups</button></div></main>`);
    return true;
  }
  if (C.dayDone()) {
    show(`<main class="lockscr" style="background-image:linear-gradient(#10262bcc,#10262bcc),${art('shore')}"><div class="panel">
      <h2>That's the bay for today</h2><p>You've used today's screen time. Amelia's closing up the vet hut.</p>
      <p>You earned <b>${S.day().pieces}</b> puzzle piece${S.day().pieces === 1 ? '' : 's'} today. More cases tomorrow.</p>
      <button type="button" class="ghost" data-go="parent">Grown-ups</button></div></main>`);
    return true;
  }
  return false;
}

function route() {
  V.stop();
  const [name, arg] = (location.hash.slice(1) || 'home').split('-');
  const r = ROUTES[name] ? name : 'home';
  if (!FREE.has(r) && lockScreen()) return;
  ROUTES[r](arg);
}

function tick() {
  const wasLocked = C.resting() || C.dayDone();
  const say = C.tick();
  if (say) toast(say, 6000);
  const h = location.hash.slice(1);
  if (C.breakDue() && !C.resting()) { C.startBreak(); if (!h.startsWith('parent')) route(); return; }
  const locked = C.resting() || C.dayDone();
  if (locked !== wasLocked && !h.startsWith('parent')) route();
}

async function boot() {
  S.load(); S.markUsed();
  try { setPack(await (await fetch('packs/beach-1.json')).json()); }
  catch (e) { show('<p class="boot">Wildkeeper couldn\'t load its beach. Check the internet once, then it works offline.</p>'); return; }
  await V.init();
  addEventListener('hashchange', route);
  route();
  setInterval(tick, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { S.load(); S.markUsed(); route(); } });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
boot();
