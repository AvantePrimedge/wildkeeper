// Beach patrol: look closely, collect notes, work out what's wrong, then choose the best help.
// No timer. The clue appears only when she taps for it. Wrong answers explain themselves; nothing is marked wrong.
import * as S from './store.js';
import * as L from './levels.js';
import * as V from './voice.js';
import * as fx from './fx.js';
import { show, esc, art, bar, award, seeded, $ } from './ui.js';
import { caseById, caseFor, openCases } from './pack.js';

let G = null;
const NEED = [2, 3, 4], NOPT = [3, 4, 4];

export default function patrol(id) {
  let c = caseById(id) || caseFor();
  if (!openCases().includes(c)) c = caseFor(); // later days stay hidden until they open
  const lv = L.level('patrol');
  let opts = c.opts;
  if (NOPT[lv - 1] < opts.length) { const right = opts.find(o => o[1]); opts = seeded(opts.filter(o => !o[1]), c.id).slice(0, NOPT[lv - 1] - 1).concat([right]); }
  G = { c, lv, need: Math.min(NEED[lv - 1], c.looks.length), opts: seeded(opts, c.id + 'o'), help: seeded(c.help, c.id + 'h'), seen: [], step: 'look', clue: false, misses: 0, msg: '' };
  draw();
}

function draw() {
  const { c } = G, others = openCases().filter(x => x.id !== c.id);
  show(`${bar('Beach patrol')}
  <main class="wrap screen"><div class="two">
    <div>
      <div class="stage" style="background-image:${art(c.art)}" role="img" aria-label="${esc(c.title)}"><span class="cap">${esc(c.place)}</span></div>
      <div class="row" style="margin-top:12px;align-items:flex-start">${V.button([c.intro])}<div style="flex:1"><h2>${esc(c.title)}</h2><p>${esc(c.intro)}</p></div></div>
      ${others.length ? `<p class="meta" style="margin-top:18px">Other cases: ${others.map(x => `<button type="button" class="ghost sm" data-go="patrol-${x.id}">${esc(x.title)}${S.get().solved[x.id] ? ' ✓' : ''}</button>`).join(' ')}</p>` : ''}
    </div>
    <div class="side">
      <div class="panel"><div class="row between"><h3>Look closer</h3><button type="button" class="sm" id="clue" ${G.clue || G.step === 'done' ? 'disabled' : ''}>Clue</button></div>
        <div class="chips">${c.looks.map(([k], i) => `<button type="button" data-look="${i}" aria-pressed="${G.seen.includes(i)}" ${G.seen.includes(i) ? 'disabled' : ''}>${esc(k)}</button>`).join('')}</div>
        <ol class="notes">${G.seen.map(i => `<li><b>${esc(c.looks[i][0])}:</b> ${esc(c.looks[i][1])}</li>`).join('')}</ol>
        ${G.seen.length ? '' : '<p class="meta">Tap something to look at it. Your notes go here.</p>'}
        ${G.clue ? `<div class="clue">${esc(c.clue)}</div>` : ''}
      </div>
      <div class="panel" id="step">${stepHtml()}</div>
    </div>
  </div></main>`);
  $('#app main').addEventListener('click', onClick);
}

const opts = (q, list, t) => `<h3>${esc(q)}</h3><div class="opts">${list.map((o, j) => `<button type="button" data-${t}="${j}">${esc(o[0])}</button>`).join('')}</div>`;
function stepHtml() {
  const { c } = G; let h = '';
  if (G.step === 'look') h = G.seen.length < G.need ? `<h3>What's wrong?</h3><p class="meta">Collect ${G.need} notes first (${G.seen.length} so far). Then the answers open up.</p>` : opts('What\'s wrong?', G.opts, 'dx');
  else if (G.step === 'help') h = `<div class="msg ok">Spot on. ${esc(G.opts.find(o => o[1])[0])}.</div>` + opts(c.q, G.help, 'hp');
  else if (G.step === 'why') h = `<div class="msg ok">That's the best help.</div><h3>In your own words: how did you know?</h3><textarea id="why" placeholder="Which notes gave it away?"></textarea><div class="row" style="margin-top:10px"><button type="button" class="go" id="whyDone">Done</button><button type="button" class="ghost" id="whySkip">Skip</button></div>`;
  else h = `<div class="msg ok">Case solved! ${esc(c.card.name)} added to your field guide.</div><div class="learn"><b>Amelia says:</b> ${esc(c.learn)} ${V.button([c.learn])}</div><p class="meta">Notes: ${G.seen.length} of ${c.looks.length} · Clue: ${G.clue ? 'yes' : 'no'}</p><div class="row"><button type="button" class="go" data-go="home">Back to the bay</button></div>`;
  if (G.msg) h += `<div class="msg">${esc(G.msg)}</div>`;
  return h;
}

function solved() {
  G.step = 'done'; fx.play('win');
  const clean = !G.clue && G.misses === 0;
  const lv = L.scored('patrol', clean);
  S.update(s => { s.solved[G.c.id] = true; });
  award('patrol', 1, 'Case solved.');
  if (lv === 'up') G.msg = 'Next case will be a bit harder: you\'ll need more notes.';
}

function onClick(e) {
  const b = e.target.closest('button'); if (!b) return; const { c } = G;
  if (b.dataset.look != null) { G.seen.push(+b.dataset.look); G.msg = ''; fx.play('tap'); }
  else if (b.dataset.dx != null) { const o = G.opts[+b.dataset.dx]; if (o[1]) { G.step = 'help'; G.msg = ''; fx.play('ok'); } else { G.misses++; G.msg = `Good thinking, but no. ${o[2]}`; fx.play('no'); } }
  else if (b.dataset.hp != null) { const o = G.help[+b.dataset.hp]; if (o[1]) { G.msg = ''; if (G.lv >= 3) { G.step = 'why'; fx.play('ok'); } else solved(); } else { G.misses++; G.msg = `Not that one. ${o[2]}`; fx.play('no'); } }
  else if (b.id === 'clue') { G.clue = true; }
  else if (b.id === 'whyDone' || b.id === 'whySkip') { G.msg = ''; solved(); }
  else return;
  draw();
}
