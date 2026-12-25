import * as S from './store.js';
import * as C from './clock.js';
import * as V from './voice.js';
import { show, esc, art } from './ui.js';
import { pack, dayInfo, caseFor, questsFor } from './pack.js';
import { current } from './picture.js';

const I = {
  shore: '<path d="M4 20c4-3 12-3 16 0"/><circle cx="9" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M7.5 14c1 1 2 1 3 0M14.5 14c1 1 2 1 3 0"/>',
  hatch: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 12h6v6M15 3v6h6"/><circle cx="12" cy="12" r="1.6"/>',
  match: '<rect x="3" y="5" width="8" height="11" rx="1.5"/><rect x="13" y="8" width="8" height="11" rx="1.5"/>',
  sketch: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  story: '<path d="M5 4h10l4 4v12H5z"/><path d="M8 11h8M8 15h6"/>',
  storm: '<path d="M6 15a4 4 0 0 1 1-8 6 6 0 0 1 11 2 3 3 0 0 1 0 6z"/><path d="M12 15l-2 4h3l-2 4"/>',
  logbook: '<path d="M4 5c3-1 5-1 8 1 3-2 5-2 8-1v14c-3-1-5-1-8 1-3-2-5-2-8-1z"/><path d="M12 6v14"/>'
};
const icon = k => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#10262b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;

const cap = t => t[0].toUpperCase() + t.slice(1);
export default function home() {
  const s = S.get(), d = S.day(), n = S.weekDay(), info = dayInfo(n), cs = caseFor(n), wk = C.weekend(), q = questsFor();
  const games = [
    ['shore', 'Read the shore', 'Work out how someone feels, and what would really help.'],
    ['hatch', 'Hatchling run', 'Turn the sand tiles to lead the baby turtles to the sea.'],
    ['match', 'Shore match', 'Find the pairs: each creature and its secret.'],
    ['sketch', 'Field sketch', 'Draw like a real field vet. Today: ' + pack().sketch[(n - 1) % 7].prompt.toLowerCase()],
    ['story', 'Story studio', 'Write your own story, one piece a day.']
  ];
  if (wk) games.push(['storm', 'Storm night', 'Weekend rescue: five animals, who do you help first?'], ['logbook', 'Amelia\'s logbook', 'Weekend stories from Amelia\'s own notebook.']);
  const pic = current(), left = C.left();
  show(`
  <header class="bar"><span class="logo">Wildkeeper</span>${wk ? '<span class="pill">Weekend mode</span>' : ''}<button type="button" class="sm" data-go="picture">My bay · ${s.pieces}</button></header>
  <section class="hero" style="background-image:${art('shore')}"><div class="say">${V.button([info.hello])}<p class="bubble"><small>AMELIA · DAY ${S.dayNo()}</small>${esc(info.hello)}</p></div></section>
  <main class="wrap">
    <section class="sec">
      <div class="row between"><h2>Today's case</h2>${s.solved[cs.id] ? '<span class="done-tag">Solved</span>' : ''}</div>
      <article class="panel case"><div class="pic" style="background-image:${art(cs.art)}" role="img" aria-label="${esc(cs.title)}"></div>
        <div class="txt"><span class="tag">${esc(cs.place)}</span><h3>${esc(cs.title)}</h3><p>${esc(cs.intro)}</p>
        <button type="button" class="go" data-go="patrol-${cs.id}">${s.solved[cs.id] ? 'Play it again' : 'Start the case'}</button></div></article>
    </section>
    <section class="sec"><h2>Pick your games</h2>
      <div class="grid">${games.map(([k, t, sub]) => `<button type="button" class="game ${k === 'storm' || k === 'logbook' ? 'wk' : ''}" data-go="${k}">${icon(k)}<b>${t}</b><span>${esc(sub)}</span>${d.done[k] ? '<span class="done-tag">Done today</span>' : ''}</button>`).join('')}</div>
    </section>
    <section class="sec"><h2>Real-life quest</h2><p class="meta">Pick one. Do it away from the screen, then come back and tick it off.</p>
      <div class="quests">${['body', 'make', 'heart'].map(k => { const x = q[k], L = x.levels ? x.levels[Math.min(x.levels.length, levelOf(x.track)) - 1] : x, did = d.quests.includes(k); return `<button type="button" class="q ${k}" data-go="quest-${k}"><span>${{ body: 'Move', make: 'Make', heart: 'Heart' }[k]}</span><b>${esc(cap(L.title.split(': ')[1] || L.title))}</b><span>${esc(L.steps[0])}</span>${did ? '<span class="done-tag">Done</span>' : ''}</button>`; }).join('')}</div>
    </section>
    <section class="sec"><div class="row between"><h2>My bay</h2><button type="button" class="sm" data-go="picture">Open</button></div>
      <button type="button" class="mini" data-go="picture" style="background-image:${art(pic.art)};padding:0;border-radius:4px" aria-label="Puzzle picture, ${pic.have} of ${pic.total} pieces">${[...Array(24)].map((_, i) => `<i class="${pic.order.slice(0, Math.round(pic.have / pic.total * 24)).includes(i) ? 'on' : ''}"></i>`).join('')}</button>
      <p class="meta">${pic.have} of ${pic.total} pieces for ${esc(pic.name)}.</p>
    </section>
    <footer class="foot"><span class="meta">${left > 0 ? `About ${Math.max(1, Math.round(left))} minutes left today${wk ? `, with a move break every ${S.set().block}` : ''}.` : ''}</span><button type="button" class="ghost" data-go="parent">Grown-ups</button></footer>
  </main>`);
}
import { level as levelOf } from './levels.js';
