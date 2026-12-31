import { $, esc, send, make, line, needs, copyList, title } from './common.js';

let S = null, R = null, k = 1, at = 0, tab = 'cook', got = new Set(), timers = {}, lock = null, sound = null;
const keep = () => chrome.storage.session.set({ place: { id: S.id, at, tab, got: [...got], timers } });
const mm = s => (s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0');
const lasts = s => KT.minutes(s.detail) || KT.minutes(s.full);

function cook() {
  const s = R.steps[at], L = RG.layout(R), c = L.cells.find(x => x.x === s), t = RG.stepTint(c.c0, L.cols), into = x => x.into === s.id, m = lasts(s), d = RG.heat(s.detail, 'both');
  const uses = [...R.items.filter(into).map(x => line(x, k)), ...R.steps.filter(into).map(x => `step ${R.steps.indexOf(x) + 1}, ${x.do}`)];
  const said = needs(R).filter(into).map(x => KT.short(x.name).toLowerCase()), notes = R.notes.filter(n => n.of && said.some(x => x.includes(n.of.toLowerCase()) || n.of.toLowerCase().includes(x)));
  $('step').style.cssText = `background:${t.bg};color:${t.ink}`;
  $('step').innerHTML = `<p class="mono">step ${at + 1} of ${R.steps.length}</p><h2>${esc(s.do)}</h2>${d ? `<p class="d">${esc(d)}</p>` : ''}${uses.length ? `<ul>${uses.map(u => `<li>${esc(u)}</li>`).join('')}</ul>` : ''}<p class="f">${esc(RG.heat(s.full, 'both'))}</p>${notes.map(n => `<p class="n">${esc(n.of)}: ${esc(n.text)}</p>`).join('')}${m && !timers[at] ? `<button class="t">start ${m >= 90 ? `${+(m / 60).toFixed(1)} hr` : `${m} min`}</button>` : ''}`;
  const b = $('step').querySelector('.t'); if (b) b.onclick = () => { sound ||= new AudioContext(); sound.resume(); timers[at] = { end: Date.now() + m * 60000, rang: false }; keep(); paint(); };
  $('back').disabled = !at; $('next').textContent = at === R.steps.length - 1 ? 'start again' : 'next';
}
function list() { $('items').innerHTML = needs(R).map(x => `<button data-id="${esc(x.id)}" aria-pressed="${got.has(x.id)}">${esc(line(x, k))}</button>`).join(''); }
function swaps() {
  const seen = new Set(), l = needs(R).map(x => { const c = SW.context(R, x), s = SW.suggest(c); if (!s.list.length || seen.has(s.entry)) return ''; seen.add(s.entry);
    return `<div class="sw"><p class="mono">no ${esc(KT.short(x.name).toLowerCase())}?</p>${s.list.slice(0, 2).map(o => { const ps = SW.parts(s.entry, o, c.amounts), a = ps.length && ps.every(p => p.amounts.length) ? ps.map(p => `<b>${esc(RG.amounts(p, k, 'both'))}</b> ${esc(p.name)}`).join(' + ') : ''; return `<p>${a || esc(o.name) + (SW.ratio(o) ? `<small>${esc(SW.ratio(o))}</small>` : '')}${o.note ? `<small>${esc(o.note)}</small>` : ''}</p>`; }).join('')}</div>`; }).join('');
  $('sw').innerHTML = l || '<p class="sw">Nothing on my lists for these ingredients.</p>';
}
// Timers run on the clock, so they stay right when the panel is in the background
function tick() {
  const l = Object.entries(timers); $('timers').innerHTML = l.map(([i, t]) => { const left = Math.max(0, Math.round((t.end - Date.now()) / 1000)); if (!left && !t.rang) { t.rang = true; ring(); keep(); } return `<li><span class="${left ? '' : 'up'}">${esc(R.steps[i].do)} <b>${left ? mm(left) : 'time’s up'}</b></span><button data-i="${i}" class="link" aria-label="stop the ${esc(R.steps[i].do)} timer">${left ? 'stop' : 'done'}</button></li>`; }).join('');
}
function ring() { if (!sound) return; for (let i = 0; i < 3; i++) { const o = sound.createOscillator(), g = sound.createGain(), t = sound.currentTime + i * .4; o.frequency.value = 880; g.gain.setValueAtTime(.2, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g).connect(sound.destination); o.start(t); o.stop(t + .3); } }
let shown = ''; setInterval(() => { if (R && Object.keys(timers).length) { const now = JSON.stringify(Object.values(timers).map(t => Math.max(0, Math.round((t.end - Date.now()) / 1000)))); if (now !== shown) { shown = now; const f = document.activeElement?.dataset?.i; tick(); if (f) $('timers').querySelector(`[data-i="${f}"]`)?.focus(); } } }, 250);
function paint() {
  $('none').hidden = !!R; document.querySelector('header').hidden = $('full').hidden = !R; if (!R) return;
  $('title').innerHTML = title(R.title); document.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tab)); for (const t of ['cook', 'list', 'swaps']) $(t).hidden = t !== tab; $('move').hidden = tab !== 'cook';
  ({ cook, list, swaps })[tab](); tick();
}
const awake = () => { if (R && !document.hidden) navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => {}); };
async function load() {
  const { cook: c, place: p } = await chrome.storage.session.get(['cook', 'place']); if (!c) return paint(); if (S?.id === c.id) return;
  const same = S && S.text === c.text && S.pick === c.pick; S = c; k = c.k; R = make(c); if (!same) { at = 0; tab = 'cook'; got = new Set(); timers = {}; }
  if (R && p?.id === c.id) { at = Math.min(p.at, R.steps.length - 1); tab = p.tab; got = new Set(p.got); timers = p.timers; } paint(); awake();
}
const step = n => { at = (n + R.steps.length) % R.steps.length; $('cook').scrollTop = 0; keep(); paint(); };
document.querySelector('nav').onclick = e => { const t = e.target.closest('[data-t]')?.dataset.t; if (t) { tab = t; keep(); paint(); } };
$('back').onclick = () => at && step(at - 1); $('next').onclick = () => step(at + 1);
$('items').onclick = e => { const i = e.target.closest('[data-id]')?.dataset.id; if (!i) return; got.has(i) ? got.delete(i) : got.add(i); keep(); list(); $('items').querySelector(`[data-id="${CSS.escape(i)}"]`).focus(); };
$('timers').onclick = e => { const i = e.target.closest('[data-i]')?.dataset.i; if (i != null) { delete timers[i]; keep(); paint(); } };
$('copy').onclick = async () => { await copyList(R, k, got); $('copy').textContent = 'copied'; setTimeout(() => $('copy').textContent = 'copy what’s left', 1500); };
const over = a => () => send({ t: S.text, u: S.url, n: S.name, v: S.pick, k, a }); $('full').onclick = over(); $('all').onclick = over('swaps');
document.addEventListener('visibilitychange', awake); chrome.storage.session.onChanged.addListener(c => { if (c.cook) load(); }); load();
