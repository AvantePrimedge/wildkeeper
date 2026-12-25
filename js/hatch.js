// Hatchling run: turn the sand tiles to make one channel from the nest to the sea. A fresh puzzle every time.
// Tiles are 4-bit sides: N=1, E=2, S=4, W=8. Turning a tile shifts its sides round by one.
import * as L from './levels.js';
import * as fx from './fx.js';
import { show, bar, award, $ } from './ui.js';

const SIZES = [4, 5, 6, 6, 7], ROCKS = [0, 0, 0, 4, 6];
const DIRS = [[1, -1, 0], [2, 0, 1], [4, 1, 0], [8, 0, -1]]; // bit, dRow, dCol
const opp = b => ({ 1: 4, 2: 8, 4: 1, 8: 2 })[b];
const rot = t => ((t << 1) | (t >> 3)) & 15;
let B = null;

function makePath(n) {
  const start = Math.floor(Math.random() * n), want = Math.round(n * 1.8);
  for (let tries = 0; tries < 400; tries++) {
    const path = [[0, start]], seen = new Set(['0,' + start]);
    let r = 0, c = start, guard = 0;
    while (r < n - 1 || path.length < want) {
      if (++guard > n * n * 3) break;
      const opts = DIRS.filter(([, dr, dc]) => { const R = r + dr, C = c + dc; return R >= 0 && R < n && C >= 0 && C < n && !seen.has(R + ',' + C) && dr !== -1; })
        .sort(() => Math.random() - .5);
      if (!opts.length) break;
      // Lean sideways early on so the channel winds, then head down.
      const pick = path.length < want - (n - 1 - r) ? opts[0] : (opts.find(o => o[1] === 1) || opts[0]);
      r += pick[1]; c += pick[2]; path.push([r, c]); seen.add(r + ',' + c);
      if (r === n - 1 && path.length >= want) break;
    }
    if (r === n - 1) return path;
  }
  return [...Array(n).keys()].map(r => [r, start]);
}

function build(lv) {
  const n = SIZES[lv - 1], path = makePath(n), g = [...Array(n)].map(() => Array(n).fill(null));
  path.forEach(([r, c], i) => {
    let t = 0;
    const link = (r2, c2) => { for (const [bit, dr, dc] of DIRS) if (r + dr === r2 && c + dc === c2) t |= bit; };
    if (i === 0) t |= 1; else link(...path[i - 1]);
    if (i === path.length - 1) t |= 4; else link(...path[i + 1]);
    g[r][c] = { want: t, t, path: true };
  });
  let rocks = ROCKS[lv - 1];
  const free = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!g[r][c]) free.push([r, c]);
  free.sort(() => Math.random() - .5).forEach(([r, c]) => {
    if (rocks > 0) { g[r][c] = { rock: true }; rocks--; return; }
    const t = Math.random() < .5 ? [5, 10][Math.floor(Math.random() * 2)] : [3, 6, 12, 9][Math.floor(Math.random() * 4)];
    g[r][c] = { t, want: null };
  });
  for (const row of g) for (const x of row) if (!x.rock) { const k = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < k; i++) x.t = rot(x.t); }
  return { n, g, nest: path[0][1], sea: path[path.length - 1][1], lv, help: false, turns: 0, won: false };
}

function trace() {
  const { n, g } = B; let r = 0, c = B.nest, from = 1; const lit = new Set();
  for (let k = 0; k < n * n; k++) {
    const x = g[r][c]; if (!x || x.rock || !(x.t & from)) return { lit, ok: false };
    lit.add(r + ',' + c);
    const out = x.t & ~from; const d = DIRS.find(([b]) => b === out); if (!d) return { lit, ok: false };
    if (r === n - 1 && out === 4) return { lit, ok: c === B.sea };
    r += d[1]; c += d[2]; from = opp(out);
    if (r < 0 || c < 0 || c >= n || r >= n) return { lit, ok: false };
  }
  return { lit, ok: false };
}

const tileSvg = (x, lit) => {
  if (x.rock) return '<svg viewBox="0 0 100 100"><path d="M20 70 Q16 40 42 30 Q70 22 82 50 Q90 76 60 80 Q30 84 20 70Z" fill="#7b6a5e" stroke="#10262b" stroke-width="4"/><path d="M40 44 Q52 38 64 46" stroke="#a6948a" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
  const ends = { 1: [50, 0], 2: [100, 50], 4: [50, 100], 8: [0, 50] };
  const seg = [1, 2, 4, 8].filter(b => x.t & b).map(b => `M50 50 L${ends[b][0]} ${ends[b][1]}`).join(' ');
  return `<svg viewBox="0 0 100 100"><path d="${seg}" stroke="#10262b" stroke-width="34" stroke-linecap="round" fill="none"/><path d="${seg}" stroke="${lit ? '#1f9aa0' : '#b78a5c'}" stroke-width="24" stroke-linecap="round" fill="none"/>${lit ? `<path d="${seg}" stroke="#bff0ea" stroke-width="5" stroke-dasharray="6 10" fill="none"/>` : ''}</svg>`;
};

export default function hatch() { B = build(L.level('hatch')); draw(); }

function draw() {
  const { lit, ok } = trace(), { n } = B;
  if (ok && !B.won) { B.won = true; fx.play('win'); const up = L.scored('hatch', !B.help); award('hatch', 1, 'The hatchlings made it.'); B.up = up; }
  show(`${bar('Hatchling run')}
  <main class="wrap screen"><div class="two">
    <div>
      <div class="ends" style="padding-left:${(B.nest + .1) / n * 100}%"><span>Nest ▾</span></div>
      <div class="board" style="grid-template-columns:repeat(${n},1fr)">${B.g.map((row, r) => row.map((x, c) => `<button type="button" class="tile ${x.fixed ? 'fixed' : ''} ${lit.has(r + ',' + c) ? 'lit' : ''}" data-rc="${r},${c}" aria-label="Tile row ${r + 1} column ${c + 1}" ${x.rock || B.won ? 'disabled' : ''}>${tileSvg(x, lit.has(r + ',' + c))}</button>`).join('')).join('')}</div>
      <div class="ends" style="padding-left:${(B.sea + .1) / n * 100}%"><span>▴ Sea</span></div>
    </div>
    <div class="side"><div class="panel">
      <h3>Lead the hatchlings to the sea</h3>
      <p>Baby turtles follow the brightest path downhill. Tap tiles to turn them until one channel runs from the nest at the top to the sea at the bottom.</p>
      <p class="meta">Level ${B.lv}: ${n} by ${n}${B.lv >= 4 ? ', with rocks' : ''}. Turns: ${B.turns}</p>
      ${B.won ? `<div class="msg ok">They made it! Every hatchling is in the water.${B.up === 'up' ? ' Next one will be bigger.' : ''}</div><div class="row" style="margin-top:10px"><button type="button" class="go" id="again">New beach</button><button type="button" data-go="home">Back to the bay</button></div>`
        : `<div class="row" style="margin-top:10px"><button type="button" id="clue">Clue: fix one tile</button><button type="button" class="ghost" id="again">New beach</button></div>`}
      <p class="meta" style="margin-top:12px">Real fact: hatchlings find the sea by heading for the brightest horizon, which is why beach lights at night can confuse them.</p>
    </div></div>
  </div></main>`);
  $('#app main').addEventListener('click', onClick);
}
function onClick(e) {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.rc) { const [r, c] = b.dataset.rc.split(',').map(Number), x = B.g[r][c]; if (x.fixed) return; x.t = rot(x.t); B.turns++; fx.play('tap'); }
  else if (b.id === 'clue') { const bad = B.g.flat().filter(x => x.path && !x.fixed && x.t !== x.want); const x = bad[Math.floor(Math.random() * bad.length)]; if (x) { x.t = x.want; x.fixed = true; B.help = true; } }
  else if (b.id === 'again') { B = build(L.level('hatch')); }
  else return;
  draw();
}
