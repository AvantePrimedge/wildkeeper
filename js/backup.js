// Backups are encrypted with a password (AES-GCM, key from PBKDF2) and tagged with the app id,
// so a file from another app, or a file without the password, can't be restored here.
import * as S from './store.js';
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = u => btoa(String.fromCharCode(...u)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function key(pw, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function make(pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(pw, salt), enc.encode(JSON.stringify(S.get()))));
  return JSON.stringify({ app: S.APP, v: 1, salt: b64(salt), iv: b64(iv), data: chunk(data) });
}
function chunk(u) { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }
export async function restore(text, pw) {
  let f; try { f = JSON.parse(text); } catch (e) { throw new Error('That file isn\'t a backup.'); }
  if (f.app !== S.APP) throw new Error('This backup isn\'t from Wildkeeper.');
  let plain;
  try { plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(f.iv) }, await key(pw, unb64(f.salt)), unb64(f.data)); }
  catch (e) { throw new Error('Wrong password, or the file is damaged.'); }
  S.replaceAll(JSON.parse(dec.decode(plain)));
}
export function download(text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = `wildkeeper-backup-${S.today()}.json`; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
