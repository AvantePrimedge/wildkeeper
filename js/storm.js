// Storm night (weekends): triage. Put five animals in the order Amelia should help them.
import * as fx from './fx.js';
import { show, esc, bar, award, seeded, $ } from './ui.js';
import { pack } from './pack.js';

let T = null;
export default function storm() { const s = pack().storm; T = { list: seeded(s.animals, 'storm'), order: [], checked: false, tries: 0 }; draw(); }
function draw() {
  const s = pack().storm, right = T.checked && T.order.every((j, k) => T.list[j].rank === k + 1);
  show(`${bar('Storm night')}
  <main class="wrap screen" style="max-width:880px">
    <article class="panel" style="padding:22px"><span class="tag">Weekend rescue</span><h2>${esc(s.title)}</h2><p>${esc(s.intro)}</p>
      <p class="meta">Tap the animals in the order you'd help them, most urgent first. Tap again to undo.</p>
      <div class="opts">${T.list.map((a, j) => { const k = T.order.indexOf(j), ok = T.checked && k >= 0 && a.rank === k + 1; return `<button type="button" data-j="${j}" aria-pressed="${k >= 0}" style="text-align:left;${T.checked ? (ok ? 'background:#cfe9de' : 'background:#fde3d6') : ''}" ${right ? 'disabled' : ''}>${k >= 0 ? `<b>${k + 1}.</b> ` : ''}${esc(a.name)}${T.checked ? `<br><span class="meta">${esc(a.why)}</span>` : ''}</button>`; }).join('')}</div>
      ${right ? `<div class="learn"><b>Amelia says:</b> ${esc(s.learn)}</div><div class="row" style="margin-top:12px"><button type="button" class="go" data-go="home">Back to the bay</button></div>`
        : `<div class="row" style="margin-top:12px"><button type="button" class="go" id="check" ${T.order.length === T.list.length ? '' : 'disabled'}>Check my order</button>${T.checked ? '<button type="button" id="redo">Try a new order</button>' : ''}</div>${T.checked ? '<div class="msg">Green ones are in the right spot. Read the notes and try again.</div>' : ''}`}
    </article>
  </main>`);
  $('#app main').addEventListener('click', onClick);
}
function onClick(e) {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.j != null && !T.checked) { const j = +b.dataset.j, k = T.order.indexOf(j); if (k >= 0) T.order.splice(k, 1); else T.order.push(j); fx.play('tap'); }
  else if (b.id === 'check') { T.checked = true; T.tries++; if (T.order.every((j, k) => T.list[j].rank === k + 1)) { fx.play('win'); award('storm', 1, 'Triage done.'); } else fx.play('no'); }
  else if (b.id === 'redo') { T.checked = false; T.order = []; }
  else return;
  draw();
}
