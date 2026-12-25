// Amelia's logbook (weekends): short stories from her own notebook, read aloud if she wants.
import * as S from './store.js';
import * as V from './voice.js';
import { show, esc, bar, award, $ } from './ui.js';
import { pack } from './pack.js';

export default function logbook(i) {
  const L = pack().logbook, open = Math.min(L.length, 2 + 2 * Math.floor(S.dayNo() / 7)), k = Math.min(+i || 0, open - 1), ch = L[k];
  show(`${bar('Amelia\'s logbook')}
  <main class="wrap screen" style="max-width:780px">
    <div class="chips" style="margin-bottom:14px">${L.map((c, j) => `<button type="button" ${j < open ? `data-go="logbook-${j}"` : 'disabled'} aria-pressed="${j === k}">${j < open ? `Chapter ${j + 1}` : 'Locked'}</button>`).join('')}</div>
    <article class="panel" style="padding:24px">
      <div class="row between"><h2>${esc(ch.title.replace(/^.*: /, '').replace(/^./, c => c.toUpperCase()))}</h2>${V.button(ch.text, 'Read it to me')}</div>
      ${ch.text.map(p => `<p class="hand" style="font-size:21px;line-height:1.6">${esc(p)}</p>`).join('')}
      <div class="row" style="margin-top:16px"><button type="button" class="go" id="fin">I read it</button></div>
    </article>
    <p class="meta" style="margin-top:12px">Two chapters to start. More open each weekend.</p>
  </main>`);
  $('#fin').addEventListener('click', () => { award('logbook', 1, 'Chapter read.'); location.hash = 'home'; });
}
