// Real-life quests: done away from the screen. She ticks the steps, says how it went, and the level adapts.
// Heart quests are private: the app keeps only that one was done that day, never what happened.
import * as S from './store.js';
import * as C from './clock.js';
import * as L from './levels.js';
import * as fx from './fx.js';
import { show, esc, bar, award, $ } from './ui.js';
import { pack, questsFor } from './pack.js';

let Q = null;
const NAME = { body: 'Move', make: 'Make', heart: 'Heart', long: 'Weekend long quest' };

export default function quest(kind = 'body') {
  const q = questsFor(); let x, track = null;
  if (kind === 'long') x = pack().quests.weekend[(S.dayNo() - 1) % pack().quests.weekend.length];
  else { const src = q[kind] || q.body; if (src.levels) { track = src.track; x = src.levels[Math.min(src.levels.length, L.level(track)) - 1]; } else x = src; }
  Q = { kind, x, track, ticks: [], step: 'do' };
  draw();
}
function draw() {
  const { x, kind } = Q, did = S.day().quests.includes(kind);
  let tail = '';
  if (Q.step === 'do') tail = `<div class="row" style="margin-top:14px"><button type="button" class="go" id="did">I did it</button><button type="button" id="tried">I gave it a go</button></div><p class="meta">Trying counts. Both earn two puzzle pieces.</p>`;
  else if (Q.step === 'how') tail = `<h3 style="margin-top:14px">How was it?</h3><div class="opts">${[['easy', 'Too easy'], ['right', 'Just right'], ['good', 'Hard in a good way'], ['hard', 'Too hard']].map(([k, t]) => `<button type="button" data-how="${k}">${t}</button>`).join('')}</div>`;
  else tail = `<div class="msg ok">Quest done. ${kind === 'heart' ? 'That one stays between you and Amelia.' : 'Nice work.'}</div>${Q.note ? `<p class="meta">${esc(Q.note)}</p>` : ''}<div class="row" style="margin-top:10px"><button type="button" class="go" data-go="home">Back to the bay</button></div>`;
  show(`${bar('Real-life quest')}
  <main class="wrap screen" style="max-width:820px">
    <article class="panel" style="padding:22px">
      <span class="tag">${NAME[kind]}${did && Q.step === 'do' ? ' · already done today' : ''}</span><h2>${esc(x.title)}</h2>
      <ol class="opts" style="list-style:none;padding:0">${x.steps.map((s, i) => `<li><button type="button" data-t="${i}" aria-pressed="${Q.ticks.includes(i)}" style="width:100%;text-align:left;${Q.ticks.includes(i) ? 'background:#cfe9de' : ''}">${Q.ticks.includes(i) ? '✓ ' : `${i + 1}. `}${esc(s)}</button></li>`).join('')}</ol>
      ${x.tip ? `<p class="clue"><b>Amelia's tip:</b> ${esc(x.tip)}</p>` : ''}
      ${tail}
    </article>
    ${C.weekend() && kind !== 'long' ? '<p style="margin-top:16px"><button type="button" class="sm" data-go="quest-long">Weekend: try a long quest instead</button></p>' : ''}
  </main>`);
  $('#app main').addEventListener('click', onClick);
}
function onClick(e) {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.t != null) { const i = +b.dataset.t; Q.ticks = Q.ticks.includes(i) ? Q.ticks.filter(j => j !== i) : Q.ticks.concat(i); fx.play('tap'); }
  else if (b.id === 'did' || b.id === 'tried') { if (Q.kind === 'heart' || !Q.track) finish(null); else Q.step = 'how'; }
  else if (b.dataset.how) finish(b.dataset.how);
  else return;
  draw();
}
function finish(how) {
  Q.step = 'done'; fx.play('win');
  if (Q.track && how) { const r = L.scored(Q.track, how !== 'hard'); Q.note = r === 'up' ? 'Next time this quest steps up a level.' : r === 'down' ? 'Next time it\'ll be a step easier.' : how === 'easy' ? 'A couple more easy ones and it steps up.' : ''; if (how === 'easy') L.scored(Q.track, true); }
  S.update(s => { const d = S.day(); if (!d.quests.includes(Q.kind)) d.quests.push(Q.kind); if (Q.kind === 'heart' && !s.heart.includes(S.today())) s.heart.push(S.today()); });
  award('quest-' + Q.kind, 2, 'Quest done.');
}
