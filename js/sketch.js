// Field sketch: a drawing pad with a daily prompt and a real field tip. Works with a finger or an Apple Pencil (pressure too).
import * as S from './store.js';
import * as C from './clock.js';
import { show, esc, bar, award, toast, $ } from './ui.js';
import { pack, sketchFor } from './pack.js';

const COLS = ['#10262b', '#5b3a29', '#8a6a4c', '#e9cf9c', '#0f6e74', '#4fb3b0', '#ff7a45', '#f2b544', '#c94f6d', '#7d8f4e', '#9aa7b0', '#ffffff'];
const KEEP = 40;
let P = null;

export default function sketch() {
  const wk = C.weekend(), d = sketchFor(), list = [d, ...(wk ? [pack().weekendSketch] : [])];
  P = { col: COLS[0], size: 6, erase: false, undo: [], list, i: 0 };
  show(`${bar('Field sketch')}
  <main class="wrap screen"><div class="two">
    <div>
      <div class="pad"><canvas id="cv" aria-label="Drawing pad"></canvas></div>
      <div class="row" style="margin-top:12px">${COLS.map(c => `<button type="button" class="swatch" data-c="${c}" style="background:${c}" aria-label="Colour ${c}" aria-pressed="${c === P.col}"></button>`).join('')}</div>
      <div class="row" style="margin-top:12px">
        ${[3, 6, 12, 24].map(s => `<button type="button" class="sm" data-s="${s}" aria-pressed="${s === P.size}">${{ 3: 'Fine', 6: 'Pen', 12: 'Marker', 24: 'Brush' }[s]}</button>`).join('')}
        <button type="button" class="sm" id="er" aria-pressed="false">Eraser</button><button type="button" class="sm" id="un">Undo</button><button type="button" class="sm" id="cl">Clear</button>
      </div>
    </div>
    <div class="side"><div class="panel" id="brief"></div>
      <div class="panel"><button type="button" class="go" id="sv">Save to my sketches</button><p class="meta" style="margin-top:8px">Saved sketches live in My bay.</p></div></div>
  </div></main>`);
  brief(); setup();
}
function brief() {
  const x = P.list[P.i];
  $('#brief').innerHTML = `<span class="tag">${P.i ? 'Weekend challenge' : 'Today\'s sketch'}</span><h3>${esc(x.prompt)}</h3><p><b>Field tip:</b> ${esc(x.tip)}</p>${P.list.length > 1 ? `<button type="button" class="sm" id="sw">${P.i ? 'Back to today\'s sketch' : 'Try the weekend challenge'}</button>` : ''}<p class="meta">Any style is fine. Field vets sketch fast and label what they notice.</p>`;
}
function setup() {
  const cv = $('#cv'), ctx = cv.getContext('2d'), r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k); ctx.scale(k, k);
  ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, r.width, r.height); ctx.lineCap = ctx.lineJoin = 'round';
  let down = false, lx = 0, ly = 0;
  const pos = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const snap = () => { P.undo.push(ctx.getImageData(0, 0, cv.width, cv.height)); if (P.undo.length > 20) P.undo.shift(); };
  cv.addEventListener('pointerdown', e => { down = true; cv.setPointerCapture(e.pointerId); snap(); [lx, ly] = pos(e); line(e, lx + .1, ly + .1); });
  cv.addEventListener('pointermove', e => { if (!down) return; for (const ev of e.getCoalescedEvents?.() || [e]) line(ev); });
  addEventListener('pointerup', () => { down = false; });
  function line(e, x0, y0) {
    const [x, y] = pos(e), pr = e.pointerType === 'pen' && e.pressure ? .4 + e.pressure * 1.2 : 1;
    ctx.strokeStyle = P.erase ? '#fffdf6' : P.col; ctx.lineWidth = P.size * pr * (P.erase ? 2.5 : 1);
    ctx.beginPath(); ctx.moveTo(x0 ?? lx, y0 ?? ly); ctx.lineTo(x, y); ctx.stroke(); lx = x; ly = y;
  }
  $('#app main').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.c) { P.col = b.dataset.c; P.erase = false; mark(); }
    else if (b.dataset.s) { P.size = +b.dataset.s; mark(); }
    else if (b.id === 'er') { P.erase = !P.erase; mark(); }
    else if (b.id === 'un') { const u = P.undo.pop(); if (u) ctx.putImageData(u, 0, 0); }
    else if (b.id === 'cl') { snap(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); }
    else if (b.id === 'sw') { P.i = 1 - P.i; brief(); }
    else if (b.id === 'sv') save(cv);
  });
}
function mark() {
  document.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', !P.erase && b.dataset.c === P.col));
  document.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === P.size));
  $('#er').setAttribute('aria-pressed', P.erase);
}
function save(cv) {
  const out = document.createElement('canvas'); out.width = 800; out.height = 600;
  out.getContext('2d').drawImage(cv, 0, 0, 800, 600);
  const data = out.toDataURL('image/jpeg', .72), x = P.list[P.i];
  S.update(s => { s.sketches.push({ id: Date.now(), date: S.today(), prompt: x.prompt, data }); while (s.sketches.length > KEEP) s.sketches.shift(); });
  if (!S.save()) { toast('The iPad is out of room for sketches. Ask a grown-up to make a backup.'); return; }
  if (!award('sketch', 1, 'Sketch saved.')) toast('Saved to My bay.');
}
