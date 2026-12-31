// Pages for pantry, timeline, by eye and rescue. The logic is in kitchen.js.
{
const $ = i => document.getElementById(i), { esc, cap } = AN, low = s => String(s).toLowerCase();
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const DAB = ['#e5a00d', '#c2301c', '#8f5e2e', '#7d8a3a', '#6b4026'], AVOID = SW.AVOID.map(a => [a, a]);
const flip = (l, v) => l.includes(v) ? l.filter(x => x !== v) : [...l, v];
const press = (id, f) => { $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset, b); }); };
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) { AN.tab(g.dataset.go); scrollTo(0, 0); } if (e.target.closest('[data-back]')) { AN.tab('grid'); $('recipe').scrollIntoView({ block: 'start' }); } });
$('to-eye').onclick = () => { AN.tab('eye'); scrollTo(0, 0); }; $('to-rescue').onclick = () => { AN.tab('rescue'); scrollTo(0, 0); };

/* recipes the tools can use: the open one, saved ones, recent ones, then the examples */
let recent = read('rg-recent', []).filter(r => r?.items && r?.steps && r?.title);
const remember = R => { if (AN.EX.some(x => x.title === R.title)) return; recent = [JSON.parse(JSON.stringify(R)), ...recent.filter(x => x.title !== R.title)].slice(0, 8); write('rg-recent', recent); };
AN.on.load = remember;
const all = () => { const out = [], seen = new Set(), add = (R, id) => { if (R && !seen.has(R.title)) { seen.add(R.title); out.push({ R, id }); } }; add(AN.R); AN.rows.forEach(x => add(x.recipe, x.id)); recent.forEach(x => add(x)); AN.EX.forEach(x => add(x)); return out; };

/* pantry */
let P = { have: [], base: KT.BASICS, ...read('rg-pantry', {}) }, shown = 12;
$('p-list').innerHTML = [...new Set([...KT.QUICK, ...KT.SAME.map(x => x[0])])].sort().map(x => `<option value="${esc(x)}">`).join('');
const addHave = t => { for (const x of String(t).split(/[,\n;]+/).map(x => low(x).trim()).filter(Boolean)) if (!P.have.some(y => KT.canon(y) === KT.canon(x))) P.have.push(x.slice(0, 60)); shown = 12; pantry(); };
function pantry() {
  write('rg-pantry', P); const has = new Set(P.have.map(KT.canon));
  $('p-have').innerHTML = P.have.map((x, i) => `<button type="button" class="chip" data-i="${i}" aria-label="remove ${esc(x)}">${esc(x)} ×</button>`).join('');
  $('p-quick').innerHTML = KT.QUICK.filter(x => !has.has(KT.canon(x))).map(x => `<button type="button" class="chip" data-v="${esc(x)}">${esc(x)}</button>`).join('');
  $('p-base').innerHTML = AN.chips([...new Set([...KT.BASICS, 'vinegar', 'flour', 'butter', 'soy sauce', 'chili powder'])].map(x => [x, x]), P.base, 'b'); $('p-av').innerHTML = AN.chips(AVOID, AN.avoid, 'av');
  if (!P.have.length) return void ($('p-out').innerHTML = '');
  const mine = all().map(x => KT.fromRecipe(x.R, x.id)), titles = new Set(mine.map(x => low(x.t))), list = KT.match([...mine, ...KT.DISHES.filter(d => !titles.has(low(d.t)))], P.have, P.base, SW, RG, AN.avoid), main = KT.mainOf(P.have);
  const row = d => { const meta = [d.R ? d.R.source.name : KT.CUI[d.cui], d.m && (d.m >= 90 ? `about ${+(d.m / 60).toFixed(1)} hours` : `about ${d.m} min`)].filter(Boolean).join(', '); return `<li><h4>${esc(d.t)}</h4>${meta ? `<small>${esc(meta)}</small>` : ''}${d.miss.length ? `<p>You’d need ${esc(d.miss.map(m => m.replace(/\//g, ' or ')).join(' and '))}.</p>` : ''}${d.swap.map(([n, x]) => `<p>No ${esc(n)}? Use ${esc(low(x.name))}.</p>`).join('')}<div class="acts"><button type="button" data-open="${esc(d.t)}">${d.R ? 'open the grid' : 'find a recipe'}</button></div></li>`; };
  const sec = (h, l) => l.length ? `<h2>${h}</h2><ul class="dish">${l.map(row).join('')}</ul>` : '', cut = list.slice(0, shown);
  $('p-out').innerHTML = (list.length ? sec('you can make', cut.filter(d => !d.miss.length)) + sec('one thing short', cut.filter(d => d.miss.length === 1)) + sec('two things short', cut.filter(d => d.miss.length === 2)) + (list.length > shown ? '<button type="button" class="text" data-more>show more</button>' : '') : '<p class="note">Nothing close yet. Add a few more things.</p>')
    + `<h2>recipe sites</h2><div class="acts"><button type="button" data-find="${esc(main)}">search for ${esc(main)}</button></div>`;
}
$('pf').onsubmit = e => { e.preventDefault(); if ($('p-i').value.trim()) { addHave($('p-i').value); $('p-i').value = ''; } };
press('p-have', d => { P.have.splice(+d.i, 1); pantry(); }); press('p-quick', d => addHave(d.v)); press('p-base', d => { P.base = flip(P.base, d.b); pantry(); }); press('p-av', d => { AN.avoid = flip(AN.avoid, d.av); pantry(); });
press('p-out', d => { if ('more' in d) { shown += 20; return pantry(); } if (d.find) return AN.run(d.find); const x = all().find(x => x.R.title === d.open); if (x) { AN.load(x.R, x.id); $('recipe').scrollIntoView({ block: 'start' }); } else AN.run(d.open); });

/* timeline */
let T = { at: '19:00', burners: 4, ovens: 1, pick: null, over: {}, ...read('rg-time', {}) };
const col = r => DAB[r % DAB.length];
function chart(p, L) { // the last two and a half hours at most; anything earlier is in the list
  const from = Math.max(p.start, -150), W = -from, x = m => ((Math.max(m, from) - from) / W * 100).toFixed(2), lanes = L.map((R, r) => { const rows = []; const bars = p.list.filter(t => t.r === r && t.end > from).map(t => { let i = rows.findIndex(e => e <= t.start); if (i < 0) i = rows.push(0) - 1; rows[i] = t.end; const w = (m, n, o) => `<i style="left:${x(m)}%;width:${(x(n) - x(m)).toFixed(2)}%;top:${26 + i * 20}px;background:${col(r)};opacity:${o}"></i>`, h = t.start + t.hands; return (t.hands < t.len ? w(t.start, t.end, .35) : '') + (h > from ? w(t.start, h, 1) : ''); }); return `<div class="lane" style="height:${32 + rows.length * 20}px"><span>${esc(R.title)}</span>${bars.join('')}</div>`; }).join('');
  const c = m => KT.clock(at(), m).t.replace(' ', ''); return `<div class="lanes" aria-hidden="true">${lanes}<div class="ticks mono"><span>${c(from)}</span><span>${c(from / 2)}</span><span>${c(0)}</span></div></div>`;
}
// add a recipe without leaving: pasted, by link, or from a search
let job = 0, credit = null;
const told = m => $('t-s').textContent = m || '', listed = h => $('t-l2').innerHTML = h || '';
function join(R) { remember(R); T.pick = [...(T.pick || []).filter(t => t !== R.title), R.title].slice(-5); delete T.over[R.title]; $('t-q').value = ''; credit = null; told(`Added ${R.title}.`); listed(); timeline(); }
AN.join = join;
function fromText(t, src) { let j = null; try { j = RP.parse(t); } catch {} const R = j && RG.normalise(j); if (!R) return false; if (src) R.source = src; R.auto = true; R.warn = j.warn; join(R); return true; }
async function fromLink(u) {
  const hit = AN.known(u.href); if (hit) return join(hit); if (AN.video(u)) return told('Videos aren’t supported. If the recipe is in the caption, paste that text here.');
  const name = u.hostname.replace(/^www\./, ''), ask = why => { credit = { name, url: u.href }; $('t-q').value = ''; told(`${why} Copy the ingredients and steps from ${name} and paste them here.`); listed(`<li><a href="${esc(u.href)}" target="_blank" rel="noopener"><b>open the page</b></a></li>`); };
  if (!HOST.read) return ask('I can’t open pages from here yet.');
  const me = ++job; listed(); told(`Reading ${name}…`); const j = await HOST.read(u.href).catch(() => ({ error: 'down' })); if (me !== job) return;
  if (j.error) return ask(AN.WHY[j.error] || AN.WHY.down); if (!fromText(AN.asText(j), { name: j.site || name, url: j.url || u.href })) ask('I couldn’t work out the steps on that page.');
}
async function look(q) {
  const hit = AN.known(q) || all().find(x => low(x.R.title) === low(q))?.R; if (hit) return join(hit);
  if (!HOST.search) { told('Pick a recipe, then paste it here.'); return listed(AN.sites(q)); }
  const me = ++job; listed(); told('Searching…'); const l = await HOST.search(q).catch(() => null); if (me !== job) return;
  told(!l ? 'Search isn’t answering right now. Paste a recipe or a link instead.' : l.length ? '' : 'Nothing found. Try fewer words, or paste a recipe or a link.'); listed((l || []).slice(0, 6).map(x => `<li><button type="button" data-u="${esc(x.url)}"><b>${esc(x.title)}</b>${esc(x.site)}</button></li>`).join(''));
}
const addDish = () => { const t = $('t-q').value, m = AN.kind(t); if (!m) return $('t-q').focus(); if (m === 'link') return fromLink(AN.asUrl(t)); if (m === 'text') { if (!fromText(t, credit)) told('I couldn’t find both ingredients and steps in that. Paste the ingredient list and the method, each on its own lines.'); return; } look(t.trim()); };
$('t-f').onsubmit = e => { e.preventDefault(); addDish(); };
$('t-q').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && AN.kind($('t-q').value) !== 'text') { e.preventDefault(); addDish(); } };
press('t-l2', d => { if (d.u) fromLink(new URL(d.u)); });
const at = () => { const [h, m] = T.at.split(':').map(Number); return h * 60 + m; };
function timeline() {
  const A = all(), names = A.map(x => x.R.title); T.pick = (T.pick || [AN.R.title]).filter(t => names.includes(t)); write('rg-time', T);
  $('t-at').value = T.at; $('t-b').textContent = T.burners; $('t-l').disabled = T.burners < 2; $('t-m').disabled = T.burners > 5; $('t-ov').innerHTML = AN.chips([['2', 'two ovens']], T.ovens > 1 ? ['2'] : [], 'o'); $('t-r').innerHTML = names.map(n => `<button type="button" class="chip" data-t="${esc(n)}" aria-pressed="${T.pick.includes(n)}">${esc(n)}</button>`).join('');
  const L = T.pick.map(t => A.find(x => x.R.title === t).R); if (!L.length) return void ($('t-out').innerHTML = '<p class="note">Pick at least one recipe.</p>');
  const over = {}; L.forEach((R, r) => { for (const [k, v] of Object.entries(T.over[R.title] || {})) over[r + ':' + k] = v; });
  const p = KT.plan(L, { burners: T.burners, ovens: T.ovens, over }), C = m => { const c = KT.clock(at(), m); return c.t + (c.day < 0 ? c.day === -1 ? ' the day before' : ` ${-c.day} days before` : ''); }, nm = t => `${t.do} (${L[t.r].title})`;
  const now = new Date(), gone = now.getHours() * 60 + now.getMinutes() - (at() + p.start), lateNow = gone > 0 && gone < 720 ? KT.clock(now.getHours() * 60 + now.getMinutes() - p.start, 0) : null;
  const dur = m => m < 90 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
  const seen = new Set(), notes = p.notes.map(n => n.kind === 'oven' ? `${cap(nm(n.a))} and ${nm(n.b)} need different oven temperatures (${n.a.temp}°F and ${n.b.temp}°F), so ${L[n.a.r].title} goes in first and waits ${dur(n.a.wait)}.` : n.kind === 'burner' ? `There aren’t enough burners for ${nm(n.a)} at the last minute, so it’s done ${n.a.wait} min early.` : n.kind === 'share' ? `${L[n.a.r].title} and ${L[n.b.r].title} are in the oven together at slightly different temperatures. ${Math.min(n.a.temp, n.b.temp)}°F works for both if you check them a bit later than it says.` : `${L[n.a.r].title} and ${L[n.b.r].title} are in the oven together, and one of them doesn’t give a temperature. Check that they agree.`).filter(x => !seen.has(x) && seen.add(x));
  const wait = Math.max(0, ...p.list.filter(t => t.use && !t.heat && /^(serve|top|garnish)/.test((L[t.r].steps.find(s => s.id === t.s?.into) || {}).do || '')).map(t => t.wait));
  $('t-out').innerHTML = `<h2>start at ${C(p.start)}</h2><p>${dur(p.busy)} hands on, ${dur(-p.start)} from start to finish.${p.guesses ? ` ${p.guesses} of these times ${p.guesses === 1 ? 'is a guess' : 'are guesses'}.` : ''}</p>${lateNow ? `<p class="warn">That’s already gone. If you start now, you’d eat around ${lateNow.t}.</p>` : ''}${notes.length ? `<ul class="note">${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}${wait > 20 ? `<p class="note">Something hot waits ${dur(wait)}. Cover it or keep it in a low oven, above 140°F (60°C).</p>` : ''}${chart(p, L)}
<ol class="sched">${p.list.map(t => `<li><time>${esc(C(t.start))}</time><div><span class="dot" style="background:${col(t.r)}"></span><b>${esc(t.do)}</b>${t.detail ? ` ${esc(RG.heat(t.detail, 'both'))}` : ''}<small>${esc([L[t.r].title, t.n ? `step ${t.n}` : '', t.off ? 'mostly hands off' : '', t.guess ? 'time is a guess' : ''].filter(Boolean).join(', '))}</small></div><label class="len${t.guess ? ' guess' : ''}"><input inputmode="numeric" value="${t.len}" data-k="${esc(t.k)}" aria-label="minutes for ${esc(nm(t))}${t.guess ? ', a guess' : ''}">min</label></li>`).join('')}<li><time>${esc(C(0))}</time><div><b>eat</b></div></li></ol>${Object.keys(over).length ? '<button type="button" class="text" data-reset>go back to the original times</button>' : ''}`;
}
$('t-at').onchange = e => { if (/^\d\d:\d\d/.test(e.target.value)) { T.at = e.target.value.slice(0, 5); timeline(); } };
$('t-l').onclick = () => { T.burners--; timeline(); }; $('t-m').onclick = () => { T.burners++; timeline(); };
press('t-ov', () => { T.ovens = 3 - T.ovens; timeline(); }); press('t-r', d => { T.pick = flip(T.pick, d.t).slice(-5); timeline(); });
press('t-out', d => { if ('reset' in d) { for (const t of T.pick) delete T.over[t]; timeline(); } });
$('t-out').addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; const v = Math.round(parseFloat(e.target.value)), i = k.indexOf(':'), t = T.pick[+k.slice(0, i)]; if (v > 0 && v < 2880) (T.over[t] ||= {})[k.slice(i + 1)] = v; timeline(); });

/* by eye */
const SPICE = ['#d2ae70', '#e5a00d', '#e5a00d', '#8f5e2e', '#8f5e2e', '#c2301c', '#6b4026', '#6b4026'], nice = q => RG.fmtAmt({ q, u: '' }).trim();
const rat = (r, i) => { const L = r[3] === 'L', u = L ? 'L' : r[3]; return `<li><p><input inputmode="decimal" value="1" data-r="${i}" aria-label="${esc(r[0])}"> ${u} ${esc(r[0])} <span>to <b data-o="${i}">${nice(r[2])}</b> ${L ? 'tsp' : u} ${esc(r[1])}</span></p><small>${esc(r[4])}</small></li>`; };
const cue = d => `<li><div><b>${esc(d[0])}</b>${d[2] ? ` <span class="warn">${esc(d[2])}</span>` : ''}<small>${esc(d[1])}</small></div></li>`;
function byEye() {
  const R = AN.R, dn = KT.doneFor(R), rt = KT.ratiosFor(R), on = AN.units === 'eye', part = (all, some) => [some, all.filter(x => !some.includes(x))];
  const [r1, r2] = part(KT.RATIOS, rt), [d1, d2] = part(KT.DONE, dn), li = l => `<ul class="ratio">${l.map(x => rat(x, KT.RATIOS.indexOf(x))).join('')}</ul>`, dl = l => `<ul class="ratio">${l.map(cue).join('')}</ul>`;
  $('e-out').innerHTML = `<button type="button" class="go" data-sw>${on ? 'back to measured amounts' : `show ${esc(low(R.title))} by eye`}</button>
<h2>amounts</h2><ul class="key">${KT.HANDS.map((h, i) => `<li><i style="width:${h[3]}px;height:${h[3]}px;background:${SPICE[i]}"></i><div><b>${esc(h[0])}</b> ${esc(h[1])}<small>${esc(h[2])}</small></div></li>`).join('')}</ul>
<p class="note">In your palm, a mound the size of ${KT.COINS.map(c => `${c[1]} is ${c[0]}`).join(', ')}.</p><p class="mono" style="margin-top:8px">hand sizes from <a href="https://happyhealthy.extension.msstate.edu/node/348" target="_blank" rel="noopener">Mississippi State Extension</a> and <a href="https://help.fcs.uga.edu/docs/Portion_Control_Is_In_the_Palm_of_Your_Hand.pdf" target="_blank" rel="noopener">University of Georgia</a>, coins from <a href="https://sundial.csun.edu/78221/blogs/csun-ny-side-up/hands-on-measuring/" target="_blank" rel="noopener">CSUN</a>. the pinch and espresso cup are estimates.</p>
<h2>ratios</h2>${r1.length ? li(r1) + `<details><summary>the rest</summary>${li(r2)}</details>` : li(r2)}<p class="mono" style="margin-top:8px">starting points, not from a published list. your pot and stove will change them.</p>
<h2>when it’s done</h2>${d1.length ? `<p class="mono">in ${esc(low(R.title))}</p>${dl(d1)}<details><summary>everything else</summary>${dl(d2)}</details>` : dl(d2)}<p class="mono" style="margin-top:8px">temperatures from <a href="https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures" target="_blank" rel="noopener">FoodSafety.gov</a></p>`;
}
press('e-out', d => { if (!('sw' in d)) return; const on = AN.units === 'eye'; AN.units = on ? 'both' : 'eye'; if (on) byEye(); else { AN.tab('grid'); $('recipe').scrollIntoView({ block: 'start' }); } });
$('e-out').addEventListener('input', e => { const i = e.target.dataset.r; if (i == null) return; const v = RG.toNum(e.target.value.replace(',', '.')); $('e-out').querySelector(`[data-o="${i}"]`).textContent = v > 0 ? nice(v * KT.RATIOS[i][2]) : '?'; });

/* rescue */
let Q = { id: '', other: false, text: '' };
const from = k => { const [n, u] = KT.RS_SRC[k]; return u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>` : esc(n); };
function rescue() {
  const R = AN.R; $('r-p').innerHTML = AN.chips(KT.RES.map(x => [x.id, x.t]), [Q.id], 'p'); $('r-c').innerHTML = AN.chips([['0', esc(low(R.title))], ['1', 'something else']], [Q.other ? '1' : '0'], 'c'); $('r-tl').hidden = !Q.other; $('r-av').innerHTML = AN.chips(AVOID, AN.avoid, 'av');
  if (!Q.id) return void ($('r-out').innerHTML = '');
  const c = Q.other ? { text: Q.text, others: [] } : { text: [R.title, ...R.items.map(i => i.name), ...R.steps.map(s => s.do)].join(' '), others: R.items.map(i => KT.short(i.name)) }, x = KT.rescue(Q.id, c, AN.avoid);
  $('r-out').innerHTML = `<ol class="swaps" style="margin-top:20px">${x.list.slice(0, 5).map(f => `<li><h4>${esc(f.t)}</h4><p>${esc(f.how)}</p>${f.why.length ? `<p class="why">${esc(cap(f.why.join(', ')))}</p>` : ''}<p class="mono">${from(f.src)}</p></li>`).join('')}</ol>${x.p.no ? `<h3 class="sh">// what doesn’t work</h3><p>${esc(x.p.no)}</p>${x.p.noSrc ? `<p class="mono">${from(x.p.noSrc)}</p>` : ''}` : ''}${x.p.stop ? `<h3 class="sh">// when to give up</h3><p class="warn">${esc(x.p.stop)}</p>${x.p.stopSrc ? `<p class="mono">${from(x.p.stopSrc)}</p>` : ''}` : ''}${x.drop.length ? `<p class="mono" style="margin-top:14px">left out: ${esc(x.drop.join(', '))}</p>` : ''}`;
}
press('r-p', d => { Q.id = Q.id === d.p ? '' : d.p; rescue(); }); press('r-c', d => { Q.other = d.c === '1'; rescue(); if (Q.other) $('r-t').focus(); }); press('r-av', d => { AN.avoid = flip(AN.avoid, d.av); rescue(); }); $('r-t').oninput = e => { Q.text = e.target.value; rescue(); };

const DRAW = { pantry, timeline, eye: byEye, rescue }; let open = 'grid';
AN.on.tab = t => { open = t; document.querySelectorAll('[data-back]').forEach(b => b.textContent = `back to ${low(AN.R.title)}`); DRAW[t]?.(); }; AN.on.rows = () => DRAW[open]?.();
{ const now = Object.keys(DRAW).find(t => !$('tab-' + t).hidden); if (now) AN.on.tab(now); } // opened straight from a link
}
