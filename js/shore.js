// Read the shore: notice how someone feels, then work out what would really help.
// Feelings are never wrong: any she picks is taken seriously, and Amelia adds what she noticed.
import * as S from './store.js';
import * as L from './levels.js';
import * as fx from './fx.js';
import { show, esc, bar, award, seeded, $ } from './ui.js';
import { pack, shoreFor } from './pack.js';

let R = null;
export default function shore() {
  const lv = L.level('shore'), todays = shoreFor();
  R = { lv, list: todays, i: 0, st: fresh(todays[0]) };
  draw();
}
const fresh = x => ({ feel: [], step: 'feel', idea: '', order: [], msg: '', opts: seeded(x.opts, x.id), helped: false });

function draw() {
  const x = R.list[R.i], st = R.st, P = pack();
  let body = '';
  if (st.step === 'feel') body = `<h3>How might they be feeling?</h3><p class="meta">Pick one or two.</p>
    <div class="chips feel">${P.feelings.map(f => `<button type="button" data-f="${esc(f)}" aria-pressed="${st.feel.includes(f)}">${esc(f)}</button>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button type="button" class="go" id="check" ${st.feel.length ? '' : 'disabled'}>That's my guess</button></div>`;
  else {
    const hit = st.feel.filter(f => x.fits.includes(f));
    body = `<div class="msg ok">${hit.length ? `Yes, ${esc(hit.join(' and '))} fits.` : `Could be. Here's what Amelia noticed.`} ${esc(x.note)}</div>`;
    if (st.step === 'idea') body += `<h3>Your idea first: what would you do?</h3><textarea id="idea" placeholder="Write or skip">${esc(st.idea)}</textarea><div class="row" style="margin-top:10px"><button type="button" class="go" id="ideaGo">Show Amelia's ideas</button></div>`;
    else if (st.step === 'pick') body += (st.idea ? `<p class="hand">Your idea: ${esc(st.idea)}</p>` : '') + `<h3>${esc(x.q)}</h3><div class="opts">${st.opts.map((o, j) => `<button type="button" data-o="${j}">${esc(o[0])}</button>`).join('')}</div>`;
    else if (st.step === 'rank') body += (st.idea ? `<p class="hand">Your idea: ${esc(st.idea)}</p>` : '') + `<h3>Put these in order, best first</h3><p class="meta">Tap them in order. Tap again to undo.</p><div class="opts">${st.opts.map((o, j) => { const k = st.order.indexOf(j); return `<button type="button" data-r="${j}" aria-pressed="${k >= 0}">${k >= 0 ? `<b>${k + 1}.</b> ` : ''}${esc(o[0])}</button>`; }).join('')}</div><div class="row" style="margin-top:10px"><button type="button" class="go" id="rankGo" ${st.order.length === st.opts.length ? '' : 'disabled'}>Check my order</button></div>`;
    else body += `<div class="learn"><b>Amelia says:</b> ${esc(x.learn)}</div><div class="row" style="margin-top:12px">${R.i < R.list.length - 1 ? '<button type="button" class="go" id="next">Next story</button>' : '<button type="button" class="go" data-go="home">Back to the bay</button>'}</div>`;
  }
  if (st.msg) body += `<div class="msg">${esc(st.msg)}</div>`;
  show(`${bar('Read the shore')}
  <main class="wrap screen"><div class="two">
    <article class="panel" style="padding:20px"><span class="tag">Story ${R.i + 1} of ${R.list.length}</span><h2>${esc(x.title)}</h2><p style="font-size:19px">${esc(x.scene)}</p>
      <p class="meta" style="margin-top:16px">More stories from earlier days: ${pack().shore.filter(s => s.day < S.weekDay() || (S.dayNo() > 7)).length ? '<button type="button" class="ghost sm" id="more">play older ones</button>' : 'they unlock each day.'}</p></article>
    <div class="panel" style="padding:18px">${body}</div>
  </div></main>`);
  $('#app main').addEventListener('click', onClick);
}

function onClick(e) {
  const b = e.target.closest('button'); if (!b) return; const x = R.list[R.i], st = R.st;
  if (b.dataset.f) { const f = b.dataset.f; st.feel = st.feel.includes(f) ? st.feel.filter(y => y !== f) : st.feel.concat(f).slice(-2); }
  else if (b.id === 'check') { st.step = R.lv >= 2 ? 'idea' : 'pick'; fx.play('ok'); }
  else if (b.id === 'ideaGo') { st.idea = ($('#idea').value || '').trim(); st.step = R.lv >= 3 ? 'rank' : 'pick'; }
  else if (b.dataset.o != null) { const o = st.opts[+b.dataset.o]; if (o[1]) { st.step = 'learn'; st.msg = ''; fx.play('ok'); finish(!st.helped); } else { st.helped = true; st.msg = `Hmm, think about it. ${o[2]}`; fx.play('no'); } }
  else if (b.dataset.r != null) { const j = +b.dataset.r, k = st.order.indexOf(j); if (k >= 0) st.order.splice(k, 1); else st.order.push(j); }
  else if (b.id === 'rankGo') { const first = st.opts[st.order[0]]; if (first[1]) { st.step = 'learn'; st.msg = ''; fx.play('ok'); finish(true); } else { st.order = []; st.helped = true; st.msg = `Close. ${first[2]} Try a different first pick.`; fx.play('no'); } }
  else if (b.id === 'next') { R.i++; R.st = fresh(R.list[R.i]); }
  else if (b.id === 'more') { const older = pack().shore.filter(s => s.day < S.weekDay() || S.dayNo() > 7); R.list = seeded(older, Date.now()).slice(0, 2); R.i = 0; R.st = fresh(R.list[0]); }
  else return;
  draw();
}
function finish(clean) {
  const x = R.list[R.i];
  S.update(s => { s.shoreSeen[x.id] = true; });
  L.scored('shore', clean);
  if (R.i === R.list.length - 1) award('shore', 1, 'Stories done.');
}
