// Her puzzle pictures. Every piece she earns uncovers part of a picture; a finished picture unlocks the next place.
// There's no last picture: after the bay and the cove, each rescue scene becomes a picture too.
import * as S from './store.js';
import { show, esc, art, bar, seeded } from './ui.js';
import { pack } from './pack.js';

const N = 24;
const pictures = () => [
  { art: 'shore', name: 'Golden Bay', secret: 'You found the path to the Hidden Cove. Its picture is next.' },
  { art: 'cove', name: 'The Hidden Cove', secret: 'The cove is yours. Now every rescue you\'ve solved becomes a picture to build.' },
  ...pack().cases.map(c => ({ art: c.art, name: c.title, secret: 'Another rescue for your wall.' }))
];
export function current() {
  const P = pictures(), p = S.get().pieces, i = Math.floor(p / N);
  const pic = P[i % P.length];
  return { ...pic, i, have: p % N, total: N, order: seeded([...Array(N).keys()], pic.art), done: P.slice(0, Math.min(i, P.length)) };
}

export default function picture() {
  const c = current(), s = S.get(), P = pictures();
  const justDone = c.have === 0 && c.i > 0 ? P[(c.i - 1) % P.length] : null;
  show(`${bar('My bay')}
  <main class="wrap screen">
    <h2>${esc(c.name)}</h2><p class="meta">${c.have} of ${N} pieces. Games give one piece each a day, and real-life quests give two.</p>
    ${justDone ? `<p class="msg ok">Picture finished: ${esc(justDone.name)}. ${esc(justDone.secret)}</p>` : ''}
    <div class="puzzle" style="grid-template-columns:repeat(6,1fr);background-image:${art(c.art)}">${[...Array(N)].map((_, i) => `<i class="${c.order.slice(0, c.have).includes(i) ? 'on' : ''}"></i>`).join('')}</div>
    <section class="sec"><h2>Finished pictures</h2>
      ${c.done.length ? `<div class="shelf">${c.done.map(p => `<div><div class="thumb" style="background-image:${art(p.art)}"></div><p class="meta">${esc(p.name)}</p></div>`).join('')}</div>` : '<p class="meta">Your first finished picture will go here.</p>'}
    </section>
    <section class="sec"><h2>Field guide</h2><p class="meta">Solve a case to add its creature.</p>
      <div class="grid">${pack().cases.map(cs => s.solved[cs.id]
        ? `<article class="panel fcard"><h3>${esc(cs.card.name)}</h3><ul>${cs.card.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></article>`
        : `<article class="panel fcard" style="opacity:.55"><h3>???</h3><p class="meta">Day ${cs.day} case</p></article>`).join('')}</div>
    </section>
    <section class="sec"><h2>My sketches</h2>
      ${s.sketches.length ? `<div class="gallery">${s.sketches.slice().reverse().map(k => `<figure style="margin:0"><img src="${k.data}" alt="${esc(k.prompt)}"><figcaption class="meta">${esc(k.prompt)}</figcaption></figure>`).join('')}</div>` : '<p class="meta">Sketches you save in Field sketch show up here.</p>'}
    </section>
    <section class="sec"><h2>My stories</h2>
      ${s.stories.length ? s.stories.slice().reverse().map(t => `<details class="panel" style="padding:12px 16px;margin-bottom:10px"><summary><b>${esc(t.title || 'Untitled')}</b> <span class="meta">${esc(t.date)}</span></summary><p class="hand" style="white-space:pre-wrap;font-size:19px">${esc(t.text)}</p></details>`).join('') : '<p class="meta">Stories from Story studio live here.</p>'}
    </section>
  </main>`);
}
