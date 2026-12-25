// Grown-ups: behind a PIN with a lockout. Limits, weekend and holiday mode, levels, a light usage view, backup.
// Heart quests show only as a count, and her sketches and stories aren't shown here: they're hers.
import * as S from './store.js';
import * as C from './clock.js';
import * as L from './levels.js';
import * as K from './lock.js';
import * as B from './backup.js';
import { show, esc, toast, $ } from './ui.js';

let pin = '', open = false;
addEventListener('hashchange', () => { if (!location.hash.startsWith('#parent')) open = false; });

export default function parent() {
  if (open) return panel();
  const first = !S.set().pinHash, wait = K.waitMs();
  pin = '';
  show(`<header class="bar"><button type="button" class="sm" data-go="home">‹ Back</button><h1>Grown-ups</h1></header>
  <main class="wrap screen" style="max-width:420px;text-align:center">
    <h2>${first ? 'Choose a 4-digit PIN' : 'Enter your PIN'}</h2>
    <p class="meta">${first ? 'You\'ll need it to change limits and settings.' : wait ? `Too many tries. Wait ${Math.ceil(wait / 1000)} seconds.` : ''}</p>
    <div class="dots" id="dots"></div>
    <div class="pin">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button type="button" data-k="${k}" ${wait ? 'disabled' : ''}>${k}</button>`).join('')}</div>
  </main>`);
  $('#app main').addEventListener('click', async e => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    pin = b.dataset.k === '⌫' ? pin.slice(0, -1) : (pin + b.dataset.k).slice(0, 4);
    $('#dots').textContent = '●'.repeat(pin.length);
    if (pin.length < 4) return;
    const h = await K.hash(pin);
    if (first) { S.update(s => { s.settings.pinHash = h; }); open = true; panel(); return; }
    if (K.waitMs()) return parent();
    if (h === S.set().pinHash) { K.clear(); open = true; panel(); }
    else { const left = K.miss(); toast(left ? `Wrong PIN. ${left} tries before a pause.` : 'Wrong PIN. Pausing for a bit.'); parent(); }
  });
}

function usage() {
  const s = S.get(), rows = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = S.today(d), x = s.days[k]; if (!x) continue;
    rows.push(`<tr><td>${d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' })}</td><td>${Math.round(x.min)} min</td><td>${Object.keys(x.done).filter(g => !g.startsWith('quest')).length}</td><td>${x.quests.length}</td><td>${x.pieces}</td></tr>`); }
  return rows.length ? `<table><thead><tr><th>Day</th><th>Time</th><th>Games</th><th>Real quests</th><th>Pieces</th></tr></thead><tbody>${rows.join('')}</tbody></table>` : '<p class="meta">Nothing yet this week.</p>';
}

function panel() {
  const s = S.get(), st = s.settings, d = S.day();
  const num = (k, label, min, max, step = 5) => `<label>${label}<input type="number" data-n="${k}" value="${st[k]}" min="${min}" max="${max}" step="${step}" inputmode="numeric"></label>`;
  const chk = (k, label) => `<label>${label}<input type="checkbox" data-b="${k}" ${st[k] ? 'checked' : ''}></label>`;
  show(`<header class="bar"><button type="button" class="sm" id="out">‹ Done</button><h1>Grown-ups</h1></header>
  <main class="wrap screen" style="max-width:860px">
    <section class="panel ppanel"><h2>Today</h2>
      <p>${C.weekend() ? '<b>Weekend mode is on</b> (all screen time counts).' : 'School-day limit.'} Used <b>${C.used()}</b> of ${C.cap()} minutes${d.extra ? ` (+${d.extra} extra)` : ''}. ${C.resting() ? 'A move break is on now.' : ''}</p>
      <div class="row"><button type="button" class="sm" data-x="15">Give 15 more minutes</button><button type="button" class="sm" data-x="30">Give 30 more</button>${C.resting() ? '<button type="button" class="sm" id="endBreak">End the break now</button>' : ''}</div>
      ${C.weekend() ? `<p class="meta" style="margin-top:12px">Weekend days count all screen time, but Wildkeeper can only measure itself. Add time she's spent on other apps or TV today (${d.other || 0} min so far):</p><div class="row"><button type="button" class="sm" data-o="15">+15</button><button type="button" class="sm" data-o="30">+30</button><button type="button" class="sm" data-o="60">+60</button><button type="button" class="sm" data-o="-15">−15</button></div><p class="meta">For a hard limit on the whole iPad, iPad Screen Time (Settings › Screen Time) can do that too.</p>` : ''}
    </section>
    <section class="panel ppanel"><h2>Limits</h2><div class="set">
      ${num('dayMin', 'School days: minutes in Wildkeeper', 15, 180)}
      ${chk('wkAuto', 'Weekend mode on Saturdays and Sundays')}
      ${chk('holiday', 'Holiday mode now (weekend rules every day)')}
      ${num('wkMin', 'Weekend and holiday days: total screen minutes', 30, 360, 15)}
      ${num('block', 'Play block before a move break (minutes)', 10, 60)}
      ${num('brk', 'Move break, app locked (minutes)', 5, 30)}
      ${chk('sound', 'Sound effects')}
    </div></section>
    <section class="panel ppanel"><h2>This week</h2><p>She's on day <b>${S.dayNo()}</b> of the beach week. A day opens each new day she uses the app.</p>
      <div class="row"><button type="button" class="sm" id="nextDay">Open the next day now</button></div>
      <h3 style="margin-top:16px">Usage</h3>${usage()}
      <p class="meta">Heart quests done: ${s.heart.length}. What she did stays private. Her sketches and stories are in her own "My bay".</p></section>
    <section class="panel ppanel"><h2>Levels</h2><p class="meta">Levels move by themselves: up after 3 clean goes, down after 2 that needed help. Lock one to keep it where it is.</p>
      <table><tbody>${L.SKILLS.map(k => { const x = L.info(k.id); return `<tr><td><b>${esc(k.name)}</b><br><span class="meta">${x.l}. ${esc(k.steps[x.l - 1])}</span></td><td style="white-space:nowrap"><button type="button" class="sm" data-lv="${k.id}" data-d="-1" aria-label="Easier">−</button> <button type="button" class="sm" data-lv="${k.id}" data-d="1" aria-label="Harder">+</button></td><td><label class="meta"><input type="checkbox" data-lock="${k.id}" ${x.lock ? 'checked' : ''}> lock</label></td></tr>`; }).join('')}</tbody></table></section>
    <section class="panel ppanel"><h2>Backup</h2><p class="meta">Backups are encrypted with a password you choose. Keep it safe: without it, a backup can't be opened.</p>
      <div class="set"><label>Password<input type="password" id="pw" autocomplete="new-password" style="max-width:260px"></label></div>
      <div class="row" style="margin-top:10px"><button type="button" class="sm" id="mk">Download a backup</button><label class="sm" style="display:inline-flex;align-items:center;gap:8px;border:3px solid #10262b;border-radius:12px;padding:8px 14px;background:#fff8ea;font-weight:600;cursor:pointer">Restore a backup<input type="file" id="rf" accept=".json,application/json" class="sr"></label></div></section>
    <section class="panel ppanel"><h2>PIN and reset</h2><div class="row"><button type="button" class="sm" id="newPin">Change PIN</button><button type="button" class="sm" id="wipe">Start over (deletes everything)</button></div></section>
  </main>`);
  const m = $('#app main');
  m.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.n) { const v = Math.max(+t.min, Math.min(+t.max, Math.round(+t.value || 0))); S.update(s => { s.settings[t.dataset.n] = v; }); toast('Saved.'); }
    if (t.dataset.b) { S.update(s => { s.settings[t.dataset.b] = t.checked; }); toast('Saved.'); panel(); }
    if (t.dataset.lock) { L.setLevel(t.dataset.lock, L.level(t.dataset.lock), t.checked); }
    if (t.id === 'rf' && t.files[0]) t.files[0].text().then(txt => B.restore(txt, $('#pw').value)).then(() => { toast('Backup restored.'); panel(); }).catch(err => toast(err.message));
  });
  $('#out').addEventListener('click', () => { open = false; location.hash = 'home'; });
  m.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.x) { C.extend(+b.dataset.x); toast(`${b.dataset.x} more minutes today.`); panel(); }
    else if (b.dataset.o) { C.addOther(+b.dataset.o); panel(); }
    else if (b.id === 'endBreak') { C.endBreak(); panel(); }
    else if (b.dataset.lv) { L.setLevel(b.dataset.lv, L.level(b.dataset.lv) + +b.dataset.d); panel(); }
    else if (b.id === 'nextDay') { S.update(s => { s.settings.dayOverride = S.dayNo() + 1; }); toast(`Day ${S.dayNo()} is open.`); panel(); }
    else if (b.id === 'mk') { const pw = $('#pw').value; if (pw.length < 6) { toast('Use a password of at least 6 characters.'); return; } B.download(await B.make(pw)); }
    else if (b.id === 'newPin') { S.update(s => { s.settings.pinHash = null; }); open = false; parent(); }
    else if (b.id === 'wipe') { if (b.dataset.sure) { S.wipe(); open = false; location.hash = 'home'; } else { b.dataset.sure = 1; b.textContent = 'Tap again to delete everything'; } }
  });
}
