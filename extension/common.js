// What the popup and the side panel share.
export const SITE = 'https://andaza.akshatthakur.com/';
export const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Everything travels after the # in the link, which browsers don't send to the server.
export async function send(o) {
  const z = new Uint8Array(await new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  let s = ''; for (const b of z) s += String.fromCharCode(b); await chrome.tabs.create({ url: SITE + '#p=' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') });
}
export function make({ text, pick, url, name }) {
  let j = null; try { j = RP.parse(text, pick); } catch (e) { console.error(e); } const R = j && RG.normalise(j); if (!R) return null;
  return Object.assign(R, { source: { name, url }, warn: j.warn || [], notes: j.notes || [], pick: j.pick });
}
export const bump = (R, k, d) => { const y = R.yield.q; if (!y) return Math.max(.5, k + d * .5); const st = y >= 12 ? Math.max(1, Math.round(y / 4)) : 1; return Math.max(1, Math.round(y * k) + d * st) / y; };
export const serves = (R, k) => { const y = R.yield, n = +(y.q * k).toFixed(1); return y.q ? `${n} ${y.u && !/^servings?$/i.test(y.u) ? y.u : n === 1 ? 'serving' : 'servings'}` : k === 1 ? 'full batch' : k === .5 ? 'half batch' : `${k} batches`; };
export const amount = (x, k) => { const a = RG.amounts(x, k, 'both'); return x.amounts.some(m => m.q) || !a ? [a, x.name] : ['', `${x.name}, ${a}`]; };
export const line = (x, k) => amount(x, k).filter(Boolean).join(' ');
// What you need to have, without the parts set aside or split between steps
export const needs = R => R.items.filter(x => !/ \(more\)$|^(?:reserved from|rest of)\b/i.test(x.name));
export const copyList = (R, k, got = new Set()) => navigator.clipboard.writeText(needs(R).filter(x => !got.has(x.id)).map(x => line(x, k)).join('\n'));
export const title = t => { const w = String(t).split(' '), n = Math.ceil(w.length / 2); return w.length < 2 ? `<b>${esc(t)}</b>` : `${esc(w.slice(0, n).join(' '))} <b>${esc(w.slice(n).join(' '))}</b>`; };
