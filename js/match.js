// Shore match: a memory game where each pair is a creature and its secret, not two copies of one picture.
import * as L from './levels.js';
import * as fx from './fx.js';
import { show, esc, bar, award, shuffle, $ } from './ui.js';
import { pack } from './pack.js';

const PAIRS = [6, 8, 10, 12];
let M = null;
export default function match() {
  const lv = L.level('match'), pairs = shuffle(pack().pairs).slice(0, PAIRS[lv - 1]);
  M = { lv, cards: shuffle(pairs.flatMap((p, i) => [{ t: p[0], k: i, a: 1 }, { t: p[1], k: i }])), up: [], got: new Set(), turns: 0, busy: false, pairs: pairs.length };
  draw();
}
function draw() {
  const done = M.got.size === M.pairs;
  show(`${bar('Shore match')}
  <main class="wrap screen">
    <div class="row between"><div><h2>Find each creature's secret</h2><p class="meta">Turn two cards. A creature and its fact make a pair. Level ${M.lv}: ${M.pairs} pairs. Turns: ${M.turns}</p></div></div>
    ${done ? `<div class="msg ok">All ${M.pairs} pairs in ${M.turns} turns.${M.res === 'up' ? ' Next time there\'ll be more cards.' : ''}</div><div class="row" style="margin:10px 0 16px"><button type="button" class="go" id="again">Play again</button><button type="button" data-go="home">Back to the bay</button></div>` : ''}
    <div class="cards" style="margin-top:14px">${M.cards.map((c, i) => { const st = M.got.has(c.k) ? 'got' : M.up.includes(i) ? 'up' : ''; return `<button type="button" class="card ${st}" data-i="${i}" aria-label="${st ? esc(c.t) : 'Face-down card'}" ${st ? 'disabled' : ''}>${st ? (c.a ? `<b>${esc(c.t)}</b>` : esc(c.t)) : ''}</button>`; }).join('')}</div>
  </main>`);
  $('#app main').addEventListener('click', onClick);
}
function onClick(e) {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'again') { match(); return; }
  if (b.dataset.i == null || M.busy) return;
  const i = +b.dataset.i; if (M.up.includes(i)) return;
  M.up.push(i); fx.play('tap');
  if (M.up.length === 2) {
    M.turns++; const [a, c] = M.up.map(j => M.cards[j]);
    if (a.k === c.k) { M.got.add(a.k); M.up = []; fx.play('ok');
      if (M.got.size === M.pairs) { fx.play('win'); M.res = L.scored('match', M.turns <= M.pairs * 2); award('match', 1, 'All pairs found.'); }
    } else { M.busy = true; draw(); setTimeout(() => { M.up = []; M.busy = false; draw(); }, 1400); return; }
  }
  draw();
}
