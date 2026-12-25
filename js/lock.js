// Parent PIN: hashed, and five wrong tries start a pause that grows (1, 5, then 15 minutes). Kept under its own key.
const KEY = 'wildkeeper.lock', FREE = 5, PAUSES = [1, 5, 15].map(m => m * 6e4), DAY = 864e5;
let mem = null;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || mem || { n: 0, at: 0 }; } catch (e) { return mem || { n: 0, at: 0 }; } };
const write = l => { mem = l; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) {} };
const pauseFor = n => (n < FREE ? 0 : PAUSES[Math.min(n - FREE, PAUSES.length - 1)]);
export function waitMs(now = Date.now()) {
  const l = read(), p = pauseFor(l.n); if (!p) return 0;
  if (l.at > now) { write({ ...l, at: now }); return p; }
  return Math.max(0, l.at + p - now);
}
export function miss(now = Date.now()) { const l = read(); write({ n: (now - l.at > DAY ? 0 : l.n) + 1, at: now }); return Math.max(0, FREE - read().n); }
export function clear() { mem = null; try { localStorage.removeItem(KEY); } catch (e) {} }
export async function hash(pin) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('wildkeeper:' + pin));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
