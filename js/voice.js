// Amelia's voice: recorded clips (Google's en-AU voice), one file per line, named after a hash of the text.
// tools/make_voice.py records every line listed by tools/collect_lines.mjs. Lines without a clip simply stay silent.
let have = null, cur = null, btn = null;
export const hashOf = t => { let h = 0x811c9dc5; for (const c of t) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
export async function init() {
  try { have = new Set(await (await fetch('voice/manifest.json')).json()); } catch (e) { have = new Set(); }
}
export const has = t => !!have && have.has(hashOf(t));
export function stop() { if (cur) { cur.pause(); cur = null; } if (btn) { btn.classList.remove('on'); btn = null; } }
// Plays the lines one after another. Tapping the same button again stops.
export function play(lines, b) {
  const was = btn; stop(); if (b && was === b) return;
  const q = [].concat(lines).filter(has); if (!q.length) return;
  btn = b || null; if (btn) btn.classList.add('on');
  const next = () => {
    if (!q.length) { stop(); return; }
    cur = new Audio(`voice/${hashOf(q.shift())}.mp3`); cur.onended = next; cur.onerror = next;
    cur.play().catch(() => stop());
  };
  next();
}
export const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
export const button = (lines, label = 'Hear Amelia') => has([].concat(lines)[0]) ? `<button type="button" class="speak" data-say='${encodeURIComponent(JSON.stringify([].concat(lines)))}' aria-label="${label}">${icon}</button>` : '';
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) play(JSON.parse(decodeURIComponent(b.dataset.say)), b); });
