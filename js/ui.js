import * as S from './store.js';
import * as fx from './fx.js';
export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const app = () => document.getElementById('app');
export function show(html) { app().innerHTML = html; scrollTo(0, 0); }
let tt = 0;
export function toast(msg, ms = 3200) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), ms); }
export const go = h => { location.hash = h; };
// Pictures: art/<name>.jpg. A warm sunset colour shows until it loads, or if it's missing.
export const art = n => `url(art/${n}.jpg)`;
export const bar = (title, back = 'home') => `<header class="bar"><button type="button" class="sm" data-go="${back}" aria-label="Back">‹ Back</button><h1>${esc(title)}</h1><span class="pill" id="pcs">${S.get().pieces} pieces</span></header>`;
export function award(key, n = 1, why = '') {
  const got = S.earn(key, n);
  if (got) { fx.play('piece'); toast(`${why ? why + ' ' : ''}+${got} puzzle piece${got > 1 ? 's' : ''}`); const p = $('#pcs'); if (p) p.textContent = `${S.get().pieces} pieces`; }
  return got;
}
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// A seeded shuffle, so a day's options stay in the same order when she comes back.
export function seeded(a, seed) { let x = 0; for (const c of String(seed)) x = (x * 31 + c.charCodeAt(0)) >>> 0; const r = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 2 ** 32); a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { fx.play('tap'); go(b.dataset.go); } });
