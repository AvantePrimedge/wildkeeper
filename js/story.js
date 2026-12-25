// Story studio: one step a day towards writing a whole story with no prompt at all.
// Days 1 to 6 build one story; day 7 is a blank page. Weekends add a longer write.
import * as S from './store.js';
import * as C from './clock.js';
import { show, esc, bar, award, toast, $ } from './ui.js';
import { pack } from './pack.js';

let T = null;
const cur = () => S.get().stories.find(s => s.id === 'week1');

export default function story() {
  const P = pack(), n = Math.min(7, S.weekDay()), wk = C.weekend();
  const steps = P.story.filter(s => s.day <= n), step = steps[steps.length - 1];
  T = { step, wk, mode: 'today', pick: {} };
  draw();
}
function draw() {
  const P = pack(), s = T.mode === 'long' ? P.weekendStory : T.step, blank = T.mode === 'today' && T.step.day === 7, w = cur();
  const text = T.mode === 'today' && !blank ? (w?.text || '') : '';
  show(`${bar('Story studio')}
  <main class="wrap screen"><div class="two">
    <div class="panel" style="padding:18px">
      ${blank ? '<input type="text" id="ti" placeholder="Title (optional)">' : `<input type="text" id="ti" placeholder="Your story's title" value="${esc(w?.title || '')}" ${T.mode === 'long' ? 'hidden' : ''}>`}
      ${T.mode === 'long' ? `<p class="meta">Pick a story from your book, then keep writing below it.</p><select id="pickStory" style="font:17px Barlow;padding:10px;border:3px solid #10262b;border-radius:10px;width:100%">${S.get().stories.map((x, i) => `<option value="${i}">${esc(x.title || 'Untitled')}</option>`).join('')}</select>` : ''}
      <textarea id="tx" style="min-height:340px;margin-top:10px" placeholder="${blank ? 'Once…' : 'Start writing…'}">${esc(text)}</textarea>
      <div class="row between" style="margin-top:10px"><span class="meta" id="wc"></span><button type="button" class="go" id="sv">Save</button></div>
    </div>
    <div class="side"><div class="panel">
      <span class="tag">${T.mode === 'long' ? 'Weekend' : `Step ${T.step.day} of 7`}</span><h3>${esc(s.title)}</h3><p>${esc(s.ask)}</p>
      ${s.tip ? `<p><b>Writer's tip:</b> ${esc(s.tip)}</p>` : ''}
      ${s.cards ? Object.entries(s.cards).map(([k, list]) => `<p class="meta" style="margin:10px 0 2px">${{ hero: 'Hero', place: 'Place', problem: 'Problem' }[k]}</p><div class="chips">${list.map(x => `<button type="button" data-k="${k}" data-v="${esc(x)}" aria-pressed="${T.pick[k] === x || (w?.cards || {})[k] === x}">${esc(x)}</button>`).join('')}</div>`).join('') : ''}
      ${T.wk && T.mode === 'today' && S.get().stories.length ? '<button type="button" class="sm" id="long" style="margin-top:12px">Weekend: the long write</button>' : ''}
      ${T.mode === 'long' ? '<button type="button" class="sm" id="back" style="margin-top:12px">Back to today\'s step</button>' : ''}
    </div>
    ${w && T.mode === 'today' && !blank ? '<p class="meta">Days 1 to 6 build one story, step by step. Day 7 is a blank page.</p>' : ''}</div>
  </div></main>`);
  const tx = $('#tx'), wc = () => { $('#wc').textContent = `${(tx.value.match(/\S+/g) || []).length} words`; };
  tx.addEventListener('input', wc); wc();
  if (T.mode === 'long') { const sel = $('#pickStory'), fill = () => { const x = S.get().stories[+sel.value]; tx.value = x ? x.text + '\n\n' : ''; wc(); }; sel.addEventListener('change', fill); fill(); }
  $('#app main').addEventListener('click', onClick);
}
function onClick(e) {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.k) { T.pick[b.dataset.k] = b.dataset.v; b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
  if (b.id === 'long') { T.mode = 'long'; draw(); return; }
  if (b.id === 'back') { T.mode = 'today'; draw(); return; }
  if (b.id !== 'sv') return;
  const text = $('#tx').value.trim(), title = ($('#ti')?.value || '').trim(); if (!text) { toast('Write something first.'); return; }
  S.update(s => {
    if (T.mode === 'long') { const x = s.stories[+$('#pickStory').value]; if (x) { x.text = text; x.date = S.today(); } }
    else if (T.step.day === 7) s.stories.push({ id: 'free-' + Date.now(), title: title || 'My story', text, date: S.today() });
    else { let w = s.stories.find(x => x.id === 'week1'); if (!w) { w = { id: 'week1', title: '', text: '', date: '', cards: {} }; s.stories.push(w); } w.title = title || w.title || 'My beach story'; w.text = text; w.date = S.today(); w.cards = { ...w.cards, ...T.pick }; }
  });
  if (!award('story', 1, 'Story saved.')) toast('Saved to your story book in My bay.');
}
