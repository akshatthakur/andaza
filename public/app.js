{
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const PAGE = HOST.page; // this page's address, used by copy link
const EX = RG_EXAMPLES.map(RG.normalise);
// what the other tools need from this page; they live in tools.js
const AN = { on: {}, esc, get R() { return R; }, get rows() { return rows; }, get avoid() { return avoid; }, set avoid(v) { avoid = v; keep(); syncSwaps(); }, get units() { return units; }, set units(v) { units = v; show(); }, get baked() { return SW.context(R, R.items[0]).methods.has('baking'); }, EX, chips: (...x) => chips(...x), src: x => src(x), cap: x => cap(x), tab: t => tab(t), load: (r, i) => load(r, i), run: q => { tab('grid', false); $('q').value = q; label(); run(); $('ask').scrollIntoView({ block: 'start' }); } };
globalThis.AN = AN;
let cook = null, avoid = [], R = EX[0], id = null, k = 1, units = 'both', edit = false, hist = [], db = null, dl = null, pending = null, rows = [];
const copy = o => JSON.parse(JSON.stringify(o));
const say = t => $('said').textContent = t || '', status = t => $('status').textContent = t || '';
const keep = () => { try { localStorage.setItem('rg2', JSON.stringify({ R, id, k, units, avoid })); } catch {} };

/* grid */
const mctx = document.createElement('canvas').getContext('2d');
const tw = (t, f) => { mctx.font = f; return mctx.measureText(t).width; };
const fnt = (w, s) => `${w} condensed ${s}px Roboto,"Roboto Condensed","Arial Narrow",sans-serif`;
const numbered = () => s => R.steps.indexOf(s) + 1 + ' ';
const longest = (t, f) => Math.max(0, ...String(t).split(/\s+/).map(w => tw(w, f)));
const itemText = x => { const a = RG.amounts(x, k, units); return x.amounts.some(m => m.q) || !a ? [a, x.name] : ['', `${x.name}, ${a}`]; }; // "salt, to taste"
const nb = t => esc(t).replace(/(\d)\s*-\s*(\d)/g, '$1–$2').replace(/–/g, '\u2060–\u2060');
function columns(L, W) { // squeeze to the width we have: turn wide columns on their side, then allow taller rows
  for (const [h, ing] of [[120, 122], [170, 116], [230, 104], [320, 96]]) { const C = fit(L, W, h, ing); if (C.ok || h === 320) return C; }
}
const tall = (span, h) => Math.max(h, span * (h > 120 ? 50 : 40)) - 14;
function fit(L, W, h, narrow) {
  const no = numbered(), cols = []; for (let c = 1; c <= L.cols; c++) {
    const cs = L.cells.filter(x => x.kind === 'step' && x.c0 === c); let min = 30, want = 30, v = 28;
    for (const s of cs) {
      const d = RG.heat(s.x.detail, units), a = fnt(RG.stepTint(c, L.cols).w, 16), b = fnt(400, 14), name = no(s.x) + s.x.do;
      min = Math.max(min, longest(name, a) + 16, longest(d, b) + 16); want = Math.max(want, Math.min(150, Math.max(tw(name, a), tw(d, b)) + 18));
      const H = tall(s.span, h); v = Math.max(v, Math.ceil((tw(s.x.do + ' ', a) + tw(d, b)) * 1.08 / (H - 26)) * 19 + 8);
    } cols.push({ min, want, v, up: false });
  }
  let ing = Math.min(300, Math.max(W < 600 ? narrow : 210, W * .34)), sum = () => ing + cols.reduce((t, c) => t + (c.up ? c.v : c.min) + 1.5, 3);
  while (sum() > W) { const c = cols.filter(c => !c.up && c.min > c.v).sort((a, b) => (b.min - b.v) - (a.min - a.v))[0]; if (!c) break; c.up = true; }
  if (h === 320 && sum() > W) { ing = narrow; for (const c of cols) if (c.up && c.v < 30) c.v = 23; } // very long recipes on a phone
  return { ing, cols, h, ok: sum() <= W };
}
function draw() {
  const L = RG.layout(R), g = $('grid'), P = R.before.length, W = $('wrap').clientWidth, C = columns(L, W);
  g.className = edit ? 'edit' : '';
  g.style.gridTemplateColumns = `minmax(${Math.floor(C.ing)}px,${W < 600 ? 16 : 22}fr) ` + C.cols.map(c => c.up ? c.v + 'px' : `minmax(${Math.ceil(c.min)}px,${(c.want / 11).toFixed(1)}fr)`).join(' ');
  const no = numbered();
  g.innerHTML = R.before.map((b, i) => `<div class="pre" style="grid-row:${i + 1}">${mark(b)}</div>`).join('') + L.cells.map(c => {
    const pos = `grid-row:${c.row + 1 + P}/span ${c.span};grid-column:${c.c0 + 1}/${c.c1 + 2}`;
    if (c.kind === 'gap') return `<div class="gap" style="${pos}"></div>`;
    if (c.kind === 'item') { if (!c.x) return `<div class="item" style="${pos}"></div>`; const [a, n] = itemText(c.x); return `<button class="item" data-id="${c.x.id}" style="${pos}">${a ? `<b>${esc(a)}</b> ` : ''}${esc(n)}${c.x.was ? ` <em>for ${esc(shortName(c.x.was.name))}</em>` : !edit && hasSwap(c.x) ? SWAPICON : ''}</button>`; }
    const t = RG.stepTint(c.c0, L.cols), n = RG.stepTint(c.c0, L.cols, true), up = C.cols[c.c0 - 1].up, H = tall(c.span, C.h), d = RG.heat(c.x.detail, units);
    return `<button class="step${up ? ' v' : ''}" data-id="${c.x.id}" style="${pos};background:light-dark(${t.bg},${n.bg});color:light-dark(${t.ink},${n.ink});font-weight:${t.w}">${up ? `<i>${no(c.x)}</i>` : ''}<span${up ? ` style="max-height:${H - 26}px"` : ''}><b>${up ? '' : `<i>${no(c.x)}</i> `}${esc(c.x.do)}</b>${d ? `${up ? '' : '<br>'}<small>${nb(d)}</small>` : ''}</span></button>`;
  }).join('');
  light();
}
// the title goes from light to bold to chilli red, like the page titles on akshatthakur.com
function ramp(t) {
  const n = [...t].length; let i = 0; $('title').setAttribute('aria-label', t);
  $('title').innerHTML = t.split(' ').map(w => `<span aria-hidden="true">${[...w].map(ch => { const p = i++ / Math.max(1, n - 1); return `<span style="font-weight:${Math.round(300 + 500 * p)}${p > .6 ? `;color:color-mix(in srgb,var(--accent) ${Math.round((p - .6) * 250)}%,var(--ink))` : ''}">${esc(ch)}</span>`; }).join('')}</span>`).join((i++, ' '));
}
function show() {
  ramp(R.title);
  const s = R.source; $('src').innerHTML = s.url ? `From <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name || new URL(s.url).hostname)}</a>` : esc(s.name);
  $('pick').hidden = !R.pick; $('pick').innerHTML = R.pick ? R.pick.list.map(p => `<button data-pick="${esc(p)}" aria-pressed="${p === R.pick.on}">${esc(p.toLowerCase())}</button>`).join('') : '';
  const y = R.yield; $('amt').textContent = y.q ? `${+(y.q * k).toFixed(1)} ${y.u && !/^servings?$/i.test(y.u) ? y.u : +(y.q * k).toFixed(1) === 1 ? 'serving' : 'servings'}` : k === 1 ? 'full batch' : k === .5 ? 'half batch' : `${k} batches`;
  $('less').disabled = y.q ? y.q * k <= 1 : k <= .5; $('scaled').hidden = k === 1; $('eyenote').hidden = units !== 'eye'; $('eyenote').textContent = 'Hands and mugs vary, so taste as you go.' + (AN.baked ? ' Flour, yeast and baking powder still need measuring.' : '');
  document.querySelectorAll('[data-u]').forEach(b => b.setAttribute('aria-pressed', b.dataset.u === units));
  $('view').hidden = edit; $('editing').hidden = !edit; $('undo').disabled = !hist.length;
  $('save').hidden = $('link').hidden = !db; $('link').hidden ||= !PAGE; $('pdf').hidden = $('png').hidden = !dl;
  $('save').textContent = id ? 'save changes' : 'save';
  const f = RG.checks(R), ul = (h, l) => l?.length ? `<h3>// ${h}</h3><ul>${l.map(x => `<li>${esc(x[0].toUpperCase() + x.slice(1))}</li>`).join('')}</ul>` : ''; $('flags').innerHTML = ul('amounts that don’t add up in the original', f) + (R.auto ? '<h3>// worth a look</h3><p>The steps were worked out automatically, so check them against the original before you cook.' + (R.warn?.length ? ' ' + esc(R.warn.join(' ')) : '') + '</p>' : ''); $('rnotes').innerHTML = (R.notes?.length ? '<h3 class="sh">// notes from the recipe</h3><ul>' + R.notes.map(n => `<li>${n.of ? `<b>${esc(n.of)}</b>: ` : ''}${esc(n.text)}</li>`).join('') + '</ul>' : ''); $('rnotes').hidden = !R.notes?.length; $('flags').hidden = !$('flags').innerHTML;
  $('full').innerHTML = R.steps.map((s, i) => `<li data-s="${i}"><button aria-label="show step ${i + 1}">${i + 1}</button><p><b>${esc(s.do)}</b>${s.detail ? `, ${mark(s.detail, s)}` : ''}${s.full ? `<br>${mark(s.full, s)}` : ''}</p></li>`).join('');
  if (cook != null) bar();
  draw(); keep();
}
const load = (r, i = null) => { R = copy(r); id = i; k = 1; edit = false; hist = []; cook = null; $('bar').hidden = true; tab('grid', false); say(''); try { history.replaceState(null, '', i ? '#r-' + i : '#'); } catch {} show(); AN.on.load?.(R); };
new ResizeObserver(() => draw()).observe($('wrap')); document.fonts?.ready.then(() => draw());

/* view controls */
const bump = d => { const y = R.yield.q; if (y) { const st = y >= 12 ? Math.max(1, Math.round(y / 4)) : 1; k = Math.max(1, Math.round(y * k) + d * st) / y; } else k = Math.max(.5, k + d * .5); show(); };
$('less').onclick = () => bump(-1); $('more').onclick = () => bump(1);
document.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { units = b.dataset.u; show(); });

/* editing */
const dlg = $('dlg'), change = f => { hist.push(copy(R)); f(); show(); };
const opts = (list, sel) => `<option value="">Nothing, it’s finished</option>` + list.map(s => `<option value="${s.id}"${s.id === sel ? ' selected' : ''}>${esc([s.do, s.detail].filter(Boolean).join(' '))} (step ${R.steps.indexOf(s) + 1})</option>`).join('');
function open(html, acts) {
  dlg.innerHTML = `<form method="dialog">${html}</form>`; dlg.querySelector('form').onsubmit = e => { e.preventDefault(); const a = e.submitter?.value || 'ok'; dlg.close(); acts[a]?.(); }; dlg.onclick = null; dlg.showModal();
}
const raw = x => x.amounts.map(a => RG.fmtAmt({ ...a, raw: 1 })).join('; ');
function editItem(x) {
  const isNew = !x; x ||= { id: 'i' + Date.now(), name: '', amounts: [], into: R.steps[0]?.id || null };
  open(`<h3>${isNew ? 'Add ingredient' : 'Edit ingredient'}</h3><label>Amount<input id="e-a" value="${esc(raw(x))}" placeholder="1 cup; 125 g"></label><label>Ingredient<input id="e-n" value="${esc(x.name)}" required></label><label>Goes into<select id="e-t">${opts(R.steps, x.into)}</select></label><div class="row"><button class="go" value="ok">${isNew ? 'add' : 'update'}</button><button value="no" formnovalidate>cancel</button>${isNew ? '' : '<button value="del" formnovalidate>delete</button>'}</div>`, {
    ok: () => change(() => { const n = { ...x, amounts: RG.parseAmounts($('e-a').value), name: $('e-n').value.trim(), into: $('e-t').value || null }; if (isNew) { let p = R.items.findLastIndex(i => i.into === n.into); R.items.splice(p < 0 ? R.items.length : p + 1, 0, n); } else R.items = R.items.map(i => i.id === x.id ? n : i); }),
    del: () => change(() => { R.items = R.items.filter(i => i.id !== x.id); }) });
}
function editStep(x) {
  const bad = RG.under(R, x.id);
  open(`<h3>Edit step</h3><label>Action<input id="e-d" value="${esc(x.do)}" required maxlength="40"></label><label>Time and heat<input id="e-h" value="${esc(x.detail)}" maxlength="60"></label><label>Full instruction<textarea id="e-f" rows="3">${esc(x.full)}</textarea></label><label>Goes into<select id="e-t">${opts(R.steps.filter(s => !bad.has(s.id)), x.into)}</select></label><div class="row"><button class="go" value="ok">update</button><button value="no" formnovalidate>cancel</button><button value="after" formnovalidate>add step after</button><button value="del" formnovalidate>delete</button></div>`, {
    ok: () => change(() => { R.steps = R.steps.map(s => s.id === x.id ? { ...s, do: $('e-d').value.trim(), detail: $('e-h').value.trim(), full: $('e-f').value.trim(), into: $('e-t').value || null } : s); }),
    after: () => { let n; change(() => { n = { id: 's' + Date.now(), do: 'new step', detail: '', full: '', into: x.into }; R.steps = R.steps.map(s => s.id === x.id ? { ...s, into: n.id } : s); R.steps.splice(R.steps.findIndex(s => s.id === x.id) + 1, 0, n); }); editStep(n); },
    del: () => change(() => { for (const o of [...R.items, ...R.steps]) if (o.into === x.id) o.into = x.into; R.steps = R.steps.filter(s => s.id !== x.id); }) });
}
$('grid').onclick = e => {
  const b = e.target.closest('[data-id]'); if (!b) return; const i = R.items.find(x => x.id === b.dataset.id), s = R.steps.find(x => x.id === b.dataset.id);
  if (edit) return i ? editItem(i) : editStep(s); if (i) return swapFor(i); go(R.steps.indexOf(s), false);
};
$('edit').onclick = () => { stopCook(); edit = true; k = 1; hist = []; say(''); show(); };
$('done').onclick = () => { edit = false; show(); };
$('undo').onclick = () => { if (hist.length) { R = hist.pop(); show(); } };
$('addi').onclick = () => editItem(null);
$('adds').onclick = () => { let n; change(() => { n = { id: 's' + Date.now(), do: 'new step', detail: '', full: '', into: null }; for (const o of [...R.items, ...R.steps]) if (!o.into) o.into = n.id; R.steps.push(n); }); editStep(n); };
$('meta').onclick = () => open(`<h3>Title and prep</h3><label>Title<input id="e-n" value="${esc(R.title)}" required></label><div class="row" style="flex-wrap:nowrap"><label>Makes<input id="e-q" inputmode="decimal" value="${esc(R.yield.q ?? '')}"></label><label>Of what<input id="e-u" value="${esc(R.yield.u)}" placeholder="servings"></label></div><label>Before you start, one per line<textarea id="e-b" rows="4">${esc(R.before.join('\n'))}</textarea></label><div class="row"><button class="go" value="ok">update</button><button value="no" formnovalidate>cancel</button></div>`, {
  ok: () => change(() => { R.title = $('e-n').value.trim(); const q = parseFloat($('e-q').value); R.yield = { q: q > 0 ? q : null, u: $('e-u').value.trim() }; R.before = $('e-b').value.split('\n').map(s => s.trim()).filter(Boolean); }) });

/* tabs */
const TABS = ['grid', 'swaps', 'pantry', 'timeline', 'eye', 'rescue'], HASH = new RegExp(`^#(${TABS.join('|')})$`);
function tab(t, push = true) {
  for (const n of TABS) { $('tab-' + n).hidden = n !== t; $('nav-' + n)?.setAttribute('aria-current', n === t ? 'page' : 'false'); }
  if (push) { try { history.replaceState(null, '', '#' + t); } catch {} } if (t !== 'grid') stopCook(); hideTip(); if (t === 'grid') draw(); AN.on.tab?.(t);
}
$('nav-grid').onclick = () => tab('grid'); for (const n of ['swaps', 'pantry', 'timeline']) $('nav-' + n).onclick = () => tab(n);

/* amounts on hover: find ingredient names inside step text */
const STOP = new Set('a an the of or and in for with to rest more little other any another now goes half fresh dried dry frozen boneless skinless skin-on large medium small whole cooked raw toasted roasted preserved plain full-fat light heavy thick low-sodium unsalted salted neutral vegetable cooking thai japanese chinese korean italian short-grain mild hot sweet ground white black red green yellow brown palm fish soy oyster sour baking chili powder paste sauce leaf flake fillet piece seed stalk sprig stem clove purpose all-purpose left bowl marinade optional pressed per person good spring bell lime-leaf spur long holy one two three four five inch'.split(' '));
const CUT = new Set('thigh breast wing drumstick fillet mince strip loin shoulder chop steak rib belly'.split(' ')); // "chicken" can mean chicken thighs, but "beef" is not beef broth
const PLAIN = new Set(['water', 'oil', 'salt']); // so common that a mention only counts in the step that adds it
const sing = w => { w = w.toLowerCase(); return w === 'leaves' ? 'leaf' : /ss$|^(hummus|asparagus|couscous|molasses|swiss)$/.test(w) ? w : w.replace(/ies$/, 'y').replace(/(o|sh|ch|x)es$/, '$1').replace(/s$/, ''); };
const words = s => (String(s).match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []);
const REST = /^(rest of|the rest|remaining|a little|more|half the|marinade left)/i;
const base = n => n.replace(/\([^)]*\)/g, ' ').split(',')[0].replace(/^(rest of|a little( more)?( of)?|remaining|more)\s+(the\s+)?/i, '').trim();
const shortName = n => base(n).split(/ or /)[0];
let AL = null, ALof = null;
function aliases() {
  if (ALof === R.items) return AL; ALof = R.items; AL = new Map();
  for (const it of R.items) for (const alt of base(it.name).split(/ or | and /)) {
    const w = words(alt).map(sing); for (let i = 0; i < w.length; i++) for (let j = i + 1; j <= w.length; j++) {
      const p = w.slice(i, j); if (p.every(x => STOP.has(x))) if (!(i === 0 && j === w.length && w.length > 1)) continue; if (!w.slice(j).every(x => STOP.has(x) || CUT.has(x))) continue; if (STOP.has(p.at(-1)) && j < w.length) continue; if (j - i > 1 && STOP.has(p.at(-1)) && !(i === 0 || !STOP.has(p[0])) && j < w.length) continue;
      const key = p.join(' '); if (!AL.has(key)) AL.set(key, []); const l = AL.get(key); if (!l.some(x => x.it === it)) l.push({ it, exact: i === 0 && j === w.length });
    }
  } return AL;
}
const inTree = (s, it) => s && RG.under(R, s.id).has(it.into);
function tipFor(list, s) { // what one mention should say
  return list.map(it => {
    const b = base(it.name), key = words(b).map(sing).at(-1), sibs = R.items.filter(x => x !== it && words(shortName(x.name)).map(sing).at(-1) === key && (REST.test(x.name) || REST.test(it.name))), a = RG.amounts(it, k, units), n = (it.name.match(/\(([^)]*now[^)]*)\)/) || [])[1];
    if (sibs.length || n) { const tot = [it, ...sibs].find(x => x.amounts.some(m => m.q)), t = tot && RG.amounts(tot, k, units); return `${REST.test(it.name) ? it.name.split(',')[0] : n ? `${b}: ${n}` : it === tot ? b + ': ' : `${b}: ${a}`}${t ? (it === tot && !n ? '' : ', ') + t + ' in total' : ''}`; }
    return `${b}: ${a || 'no amount given'}`;
  }).join('\n');
}
function mark(text, s) { // text -> safe HTML with ingredient names marked
  const t = RG.heat(text, units), re = /[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu, toks = []; let m; while (m = re.exec(t)) toks.push([m.index, m[0], sing(m[0])]);
  const al = aliases(); let out = '', at = 0;
  for (let i = 0; i < toks.length; i++) {
    let hit = null, n = 0; for (let L = Math.min(5, toks.length - i); L > 0; L--) { const key = toks.slice(i, i + L).map(x => x[2]).join(' '); if (al.has(key)) { hit = al.get(key); n = L; break; } }
    if (!hit || /^(like|pouring)$/.test(toks[i - 1]?.[2])) continue;
    const end = toks[i + n]; if (n === 1 && end && /^(sauce|paste|powder)$/.test(end[2]) && t.slice(toks[i][0] + toks[i][1].length, end[0]) === ' ') continue; // "garlic paste" isn't the garlic
    if (n === 1 && PLAIN.has(toks[i][2])) { hit = hit.filter(x => s && x.it.into === s.id); if (!hit.length) continue; }
    const tiers = [x => s && x.it.into === s.id, x => x.exact && inTree(s, x.it), x => inTree(s, x.it), x => x.exact, () => true]; let pick = []; for (const f of tiers) { pick = hit.filter(f); if (pick.length) break; }
    if (pick.length > 1 && pick.some(x => x.exact)) pick = pick.filter(x => x.exact); if (pick.length > 1 && s && pick.every(x => x.it.into !== s.id)) { const main = pick.filter(x => !REST.test(x.it.name)); if (main.length) pick = main; } if (pick.length > 3) continue;
    const a = toks[i][0], b = toks[i + n - 1][0] + toks[i + n - 1][1].length; out += esc(t.slice(at, a)) + `<span class="amt" tabindex="0" data-tip="${esc(tipFor(pick.map(x => x.it), s))}">${esc(t.slice(a, b))}</span>`; at = b; i += n - 1;
  } return out + esc(t.slice(at));
}
const tip = $('tip'); let tipEl = null;
function showTip(el) { tipEl = el; tip.textContent = el.dataset.tip; tip.hidden = false; (dlg.open ? dlg : document.body).append(tip); const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect(); tip.style.left = Math.max(8, Math.min(innerWidth - t.width - 8, r.left + r.width / 2 - t.width / 2)) + 'px'; tip.style.top = (r.top > t.height + 12 ? r.top - t.height - 7 : r.bottom + 7) + 'px'; }
function hideTip() { tip.hidden = true; tipEl = null; }
document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const a = e.target.closest?.('.amt'); a ? showTip(a) : hideTip(); });
document.addEventListener('focusin', e => { const a = e.target.closest?.('.amt'); if (a) showTip(a); });
document.addEventListener('click', e => { const a = e.target.closest?.('.amt'); a ? showTip(a) : hideTip(); }); addEventListener('scroll', hideTip, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (tipEl) hideTip(); else if (!dlg.open) stopCook(); } else if (cook != null && !dlg.open && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { if (e.key === 'ArrowRight') go(cook + 1); if (e.key === 'ArrowLeft') go(cook - 1); } });

/* cook mode: one step lit, the rest dimmed */
let lock = null;
function light(i = cook) {
  const s = i == null ? null : R.steps[i], near = s && new Set([s.id, ...R.items.filter(x => x.into === s.id).map(x => x.id), ...R.steps.filter(x => x.into === s.id).map(x => x.id)]);
  $('grid').classList.toggle('lit', !!s); $('grid').querySelectorAll('[data-id]').forEach(e => { e.classList.toggle('near', !!s && near.has(e.dataset.id)); e.classList.toggle('cur', !!s && e.dataset.id === s.id); });
  $('full').querySelectorAll('li').forEach((l, n) => l.classList.toggle('cur', n === i));
}
function bar() {
  const s = R.steps[cook], its = R.items.filter(x => x.into === s.id), prev = R.steps.filter(x => x.into === s.id);
  $('b-n').textContent = `step ${cook + 1} of ${R.steps.length}`; $('b-t').innerHTML = `<b>${esc(s.do)}</b>${s.detail ? ` ${mark(s.detail, s)}` : ''}`; $('b-f').innerHTML = mark(s.full, s);
  $('b-i').innerHTML = [...prev.map(p => `<li>from step ${R.steps.indexOf(p) + 1}, ${esc(p.do)}</li>`), ...its.map(x => { const [a, n] = itemText(x); return `<li>${a ? `<b>${esc(a)}</b> ` : ''}${esc(n)}</li>`; })].join('');
  $('b-prev').disabled = !cook; $('b-next').textContent = cook === R.steps.length - 1 ? 'finish' : 'next'; $('bar').hidden = false; document.body.style.paddingBottom = $('bar').offsetHeight + 'px';
}
function go(i, scroll = true) {
  if (i < 0) return; if (i >= R.steps.length) return stopCook(); cook = i; hideTip(); bar(); light(); if (!lock) navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => {});
  const el = $('grid').querySelector('.near:not(.cur)') || $('grid').querySelector('.cur'), r = el?.getBoundingClientRect(); if (scroll && r && (r.top < 8 || r.bottom > innerHeight - $('bar').offsetHeight - 8)) scrollTo({ top: scrollY + r.top - 16 });
}
function stopCook() { cook = null; $('bar').hidden = true; document.body.style.paddingBottom = ''; lock?.release?.(); lock = null; light(); }
$('cook').onclick = () => go(0); $('b-prev').onclick = () => go(cook - 1); $('b-next').onclick = () => go(cook + 1); $('b-x').onclick = stopCook;
$('full').onclick = e => { const l = e.target.closest('li'); if (l && !e.target.closest('.amt')) go(+l.dataset.s); };
$('grid').onpointerover = e => { if (cook != null || edit || e.pointerType === 'touch') return; const b = e.target.closest('.step'); light(b ? R.steps.findIndex(s => s.id === b.dataset.id) : null); }; $('grid').onpointerleave = () => { if (cook == null) light(null); };

/* swaps */
const SWAPICON = '<svg class="sw" viewBox="0 0 16 12" aria-hidden="true"><path d="M1 4h12M10 1l3 3-3 3M15 9H4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const hasSwap = it => !!SW.find(it.name) && SW.suggest(SW.context(R, it), { avoid }).list.length > 0;
const chips = (all, on, attr) => all.map(([v, t]) => `<button type="button" class="chip" data-${attr}="${v}" aria-pressed="${on.includes(v)}">${t}</button>`).join('');
const src = c => `<a href="${esc(SW.SRC[c][1])}" target="_blank" rel="noopener">${esc(SW.SRC[c][0])}</a>`;
const cap = s => s && s[0].toUpperCase() + s.slice(1);
function results(c, scale, use) { // shared by the grid's pop-up and the swaps tab
  const r = SW.suggest(c, { avoid }), en = r.entry; if (!en) return { html: `<p>${esc(cap(shortName(c.name)))} isn’t in the published lists.</p><div class="cooks"></div>`, r };
  const facts = [en.keep && r.star ? `<p class="warn">${esc(en.keep)}</p>` : '', en.never ? `<p>Don’t use ${esc(en.never)}.</p>` : '', en.none && !r.list.length ? `<p>${esc(en.none)}</p>` : !r.list.length ? '<p>Nothing on the lists fits this.</p>' : r.list[0].score < 45 && !r.star ? '<p class="warn">None of these is a close match here.</p>' : ''].join('');
  const list = r.list.slice(0, 5).map((x, i) => {
    const ps = SW.parts(en, x, c.amounts), amt = ps.length && ps.every(p => p.amounts.length) ? ps.map(p => `<b>${esc(RG.amounts(p, scale, units))}</b> ${esc(p.name)}`).join(' + ') : '', rat = SW.ratio(x), nf = x.noteFor && Object.entries(x.noteFor).filter(([m]) => c.methods.has(m)).map(y => y[1]).join(' ');
    return `<li><div class="top"><h4>${esc(cap(x.name))}</h4><span class="fit" title="fit out of 100">${x.score}</span></div>${amt || rat ? `<p>${amt || esc(cap(rat))}</p>` : ''}${x.note || nf ? `<p>${esc([x.note, nf].filter(Boolean).join(' '))}</p>` : ''}<p class="why">${x.why.slice().sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).map(w => `<span class="${w[0] < 0 ? 'neg' : ''}">${esc(w[1])} ${w[0] > 0 ? '+' : '−'}${Math.abs(w[0])}</span>`).join('')}</p><p class="mono">${src(x.src)}</p>${use ? `<button type="button" class="go" data-use="${i}">use this</button>` : ''}</li>`;
  }).join('');
  return { html: facts + `<ol class="swaps">${list}</ol><div class="cooks"></div>` + (r.dropped.length ? `<p class="mono">left out: ${esc([...new Set(r.dropped)].join(', '))}</p>` : '') + (avoid.length ? '<p class="mono">if this is for an allergy, check the labels too</p>' : ''), r };
}
// Under the published swaps: what a model trained on other cooks' swaps would reach for. It can't vouch for allergens, so it stays out of the way when something is being avoided.
let turn = 0;
async function cooks(root, c, r) {
  const box = root.querySelector('.cooks'), me = ++turn; if (!box || avoid.length || c.name.length < 3) return;
  try { await SM2.load(); } catch { return; } if (me !== turn) return;
  const g = SM2.suggest(c.name, c.others); if (!g) return; const has = r.list.flatMap(x => [x.name, ...x.parts.map(p => String(p[1]))]).join(' | ').toLowerCase(), l = g.list.filter(x => !has.includes(x.name.replace(/s$/, ''))).slice(0, 4); if (!l.length) return;
  box.innerHTML = `<h3>// what other cooks used</h3><ul class="swaps">${l.map(x => `<li><div class="top"><h4>${esc(cap(x.name))}</h4><span class="fit">${Math.round(x.p * 100)}%</span></div></li>`).join('')}</ul><p class="mono">how likely a cook would be to pick it, learned from 49,044 swaps in <a href="https://github.com/facebookresearch/gismo" target="_blank" rel="noopener">recipe comments</a>. nobody has checked these, and there are no amounts, so taste as you go.</p>`;
}
const AV = SW.AVOID.map(a => [a, a]);
function swapFor(it) {
  const c = SW.context(R, it);
  const paint = () => {
    const { html, r } = results(c, k, true); $('d-r').innerHTML = html; cooks($('d-r'), c, r); $('d-av').innerHTML = chips(AV, avoid, 'av');
    dlg.onclick = e => {
      if (e.target === dlg) return dlg.close(); const a = e.target.closest('[data-av]'), u = e.target.closest('[data-use]');
      if (a) { avoid = avoid.includes(a.dataset.av) ? avoid.filter(x => x !== a.dataset.av) : [...avoid, a.dataset.av]; paint(); keep(); draw(); syncSwaps(); }
      if (u) { applySwap(it, r.entry, r.list[u.dataset.use], c); dlg.close(); } if (e.target.id === 'd-back') { revert(it); dlg.close(); }
    };
  };
  open(`<h3>${it.was ? `${esc(cap(shortName(it.name)))}, for ${esc(shortName(it.was.name))}` : `Out of ${esc(shortName(it.name))}?`}</h3><p class="mono">${esc([RG.amounts(it, k, units), 'in ' + R.title.toLowerCase(), [...c.methods].map(m => SW.METHODS[m]).filter(Boolean).join(', ')].filter(Boolean).join(' · '))}</p>${it.was ? `<div><button type="button" class="go" id="d-back">go back to ${esc(shortName(it.was.name))}</button></div>` : ''}<div><p class="mono">leave out anything with</p><div class="chips" id="d-av"></div></div><div id="d-r"></div><div class="row"><button value="no">close</button></div>`, {});
  paint();
}
function applySwap(it, en, x, c) {
  const g = it.g || it.id, was = it.was || copy(it), ps = SW.parts(en, x, c.amounts), rat = SW.ratio(x);
  const add = ps.length ? ps.map((p, i) => ({ id: 'i' + Date.now() + i, name: p.name + (!p.amounts.length && x.r ? `, ${x.r}` : ''), amounts: p.amounts, into: it.into, was, g })) : [{ id: 'i' + Date.now(), name: 'no ' + shortName(was.name), amounts: [], into: it.into, was, g }];
  const at = R.items.indexOf(it); R.items = R.items.filter(y => y !== it && y.g !== g); R.items.splice(at, 0, ...add); show(); say(`Swapped ${shortName(was.name)}. Tap the new ingredient to go back.`);
}
function revert(it) { const at = R.items.findIndex(y => y.g === it.g), w = { ...it.was, into: it.into }; R.items = R.items.filter(y => y.g !== it.g); R.items.splice(at, 0, w); show(); say(`Back to ${shortName(w.name)}.`); }

/* swaps tab */
let sm = [];
const SM = Object.entries(SW.METHODS).filter(m => m[0] !== 'whip');
$('s-list').innerHTML = SW.T.map(x => `<option value="${esc(x.id)}">`).join('');
function syncSwaps() { $('s-av').innerHTML = chips(AV, avoid, 'av'); $('s-m').innerHTML = chips(SM, sm, 'm'); findSwaps(); }
function swapCtx() {
  const others = $('s-o').value.split(/[,\n]/).map(x => x.trim().toLowerCase()).filter(Boolean), title = $('s-d').value.trim().toLowerCase(), m = new Set(sm); if (!m.size && SW.BAKED.test(title)) m.add('baking'); if (!m.size && /curry|stew|soup|sauce|braise|simmer/.test(title)) m.add('simmer'); if (!m.size && /stir.?fry|fried/.test(title)) m.add('fry'); if (/whipped/.test(title)) m.add('whip');
  return { name: $('s-i').value.trim(), amounts: RG.parseAmounts($('s-a').value), title, methods: m, others, soda: /baking soda|bicarb/.test(others.join()), cui: SW.cuisine(title + ' ' + others.join(' ')), step: '' };
}
let wait; function findSwaps() { const c = swapCtx(), x = c.name.length < 3 ? null : results(c, 1, false); $('s-r').innerHTML = x ? x.html : ''; clearTimeout(wait); turn++; if (x) wait = setTimeout(() => cooks($('s-r'), c, x.r), 250); }
$('swapf').onsubmit = e => e.preventDefault(); $('swapf').oninput = findSwaps;
$('swapf').onclick = e => { const a = e.target.closest('[data-av]'), m = e.target.closest('[data-m]'); if (a) { avoid = avoid.includes(a.dataset.av) ? avoid.filter(x => x !== a.dataset.av) : [...avoid, a.dataset.av]; keep(); draw(); syncSwaps(); } if (m) { sm = sm.includes(m.dataset.m) ? sm.filter(x => x !== m.dataset.m) : [...sm, m.dataset.m]; syncSwaps(); } };
$('s-ex').onclick = e => { const b = e.target.closest('button'); if (!b) return; const [i, a, d, o] = b.dataset.v.split('|'); $('s-i').value = i; $('s-a').value = a; $('s-d').value = d; $('s-o').value = o; sm = []; syncSwaps(); };
$('s-src').innerHTML = 'ratios from ' + ['a24', 'csu', 'nms', 'nd', 'fn', 'ppg', 'skr', 'moc', 'chb', 'kab', 'kae', 'joc', 'htk', 'rtb', 'inq'].map(src).join(', ') + '. BC harvest months from ' + src('pyo') + '. fit scores, closeness and how easy things are to find are estimates.';

/* export: the grid drawn on a canvas, then saved as PNG or wrapped in a one-page PDF */
function picture() {
  const L = RG.layout(R), S = 2.5, pad = 24, IW = 330, F = fnt, no = numbered(), body = F(400, 18), bold = F(700, 18), sm = F(400, 16), act = c => F(RG.stepTint(c.c0, L.cols).w, 18);
  const cw = []; for (let c = 1; c <= L.cols; c++) cw.push(Math.max(76, ...L.cells.filter(x => x.kind === 'step' && x.c0 === c).map(s => { const d = RG.heat(s.x.detail, units); const a = act(s), m = no(s.x) + s.x.do; return Math.max(longest(m, a), longest(d, sm), Math.min(140, Math.max(tw(m, a), tw(d, sm)))) + 22; })));
  const min = 760 - IW - cw.reduce((a, b) => a + b, 0); if (min > 0) cw.forEach((_, i) => cw[i] += min / cw.length);
  const X = [0, IW]; cw.forEach(w => X.push(X.at(-1) + w)); const W = X.at(-1);
  const wrap = (words, w) => { const out = [[]]; let x = 0; for (const [t, f] of words) for (const p of String(t).split(/\s+/).filter(Boolean)) { const z = tw(p, f), sp = tw(' ', f); if (x && x + sp + z > w) { out.push([]); x = 0; } out.at(-1).push([p, f, x ? x + sp : 0]); x = (x ? x + sp : 0) + z; } return out.map(l => ({ l, w: l.length ? l.at(-1)[2] + tw(l.at(-1)[0], l.at(-1)[1]) : 0 })); };
  const LH = 22, rowH = Array(L.rows).fill(36), txt = new Map();
  for (const c of L.cells) { if (c.kind === 'item' && c.x) { const [a, n] = itemText(c.x), t = wrap([[a, bold], [n, body]], IW - 20); txt.set(c, t); rowH[c.row] = Math.max(36, t.length * LH + 14); } }
  for (const c of L.cells) if (c.kind === 'step') { const w = cw[c.c0 - 1] - 14, d = RG.heat(c.x.detail, units), t = [...wrap([[no(c.x).trim(), sm], [c.x.do, act(c)]], w), ...(d ? wrap([[d, sm]], w) : [])]; txt.set(c, t); let have = 0; for (let r = c.row; r < c.row + c.span; r++) have += rowH[r]; const need = t.length * LH + 14; if (need > have) for (let r = c.row; r < c.row + c.span; r++) rowH[r] += (need - have) / c.span; }
  const TF = '300 34px Roboto,sans-serif', tl = wrap([[R.title, TF]], W), pre = R.before.map(b => wrap([[RG.heat(b, units), body]], W - 20)), top = pad + tl.length * 36 + (R.source.url ? 24 : 0) + 12;
  let y = top; const PY = pre.map(p => { const a = y; y += p.length * LH + 14; return a; }), Y = [y]; rowH.forEach(h => Y.push(Y.at(-1) + h));
  const cv = document.createElement('canvas'), H = Y.at(-1) + pad; cv.width = (W + pad * 2) * S; cv.height = H * S; const g = cv.getContext('2d'); g.scale(S, S); g.fillStyle = '#fff'; g.fillRect(0, 0, W + pad * 2, H); g.translate(pad, 0); g.textBaseline = 'middle';
  const text = (t, x, y, w, h, mid, lh = LH) => { let yy = y + (h - t.length * lh) / 2 + lh / 2; for (const { l, w: lw } of t) { const o = mid ? (w - lw) / 2 : 0; for (const [p, f, px] of l) { g.font = f; g.fillText(p, x + o + px, yy); } yy += lh; } };
  const box = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); g.strokeStyle = '#111'; g.lineWidth = 1.5; g.strokeRect(x, y, w, h); };
  g.fillStyle = '#111'; text(tl, 0, pad, W, tl.length * 36, false, 36); if (R.source.url) { g.font = sm; g.fillText('From ' + (R.source.name || R.source.url) + ', ' + new URL(R.source.url).hostname, 0, top - 24, W); }
  pre.forEach((p, i) => { const h = p.length * LH + 14; box(0, PY[i], W, h, '#f7f7f7'); g.fillStyle = '#111'; text(p, 10, PY[i], W - 20, h, true); });
  for (const c of L.cells) { const x = X[c.c0], y = Y[c.row], w = X[c.c1 + 1] - x, h = Y[c.row + c.span] - y, t = c.kind === 'step' ? RG.stepTint(c.c0, L.cols) : { bg: c.kind === 'gap' ? '#f7f7f7' : '#fff', ink: '#111' }; box(x, y, w, h, t.bg); g.fillStyle = t.ink; if (txt.has(c)) text(txt.get(c), x + (c.kind === 'step' ? 7 : 10), y, w - (c.kind === 'step' ? 14 : 20), h, c.kind === 'step'); }
  return cv;
}
const blob = (cv, t) => new Promise(r => cv.toBlob(r, t, .94));
async function pdf(cv) {
  const img = new Uint8Array(await (await blob(cv, 'image/jpeg')).arrayBuffer()), land = cv.width > cv.height, [PW, PH] = land ? [792, 612] : [612, 792], z = Math.min((PW - 48) / cv.width, (PH - 48) / cv.height, .4), w = cv.width * z, h = cv.height * z;
  const parts = [], off = []; let n = 0; const E = new TextEncoder(), add = p => { p = typeof p === 'string' ? E.encode(p) : p; parts.push(p); n += p.length; }, obj = (i, s) => { off[i] = n; add(`${i} 0 obj\n${s}\nendobj\n`); };
  add('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>'); obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PW} ${PH}]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>`);
  const s = `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${((PW - w) / 2).toFixed(2)} ${(PH - 24 - h).toFixed(2)} cm /I Do Q`; obj(4, `<</Length ${s.length}>>\nstream\n${s}\nendstream`);
  off[5] = n; add(`5 0 obj\n<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>\nstream\n`); add(img); add('\nendstream\nendobj\n');
  const x = n; add(`xref\n0 6\n0000000000 65535 f \n${off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
async function out(kind) {
  try { const cv = picture(), data = kind === 'pdf' ? await pdf(cv) : await blob(cv, 'image/png'); await dl.save({ filename: (R.title.replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 80) || 'recipe') + '.' + kind, data }); say('Saved.'); }
  catch (e) { if (!e.code) console.error(e); if (e.code !== 'declined') say(e.code === 'host_unavailable' ? 'This app can’t save files. Open the page in a browser to download it.' : 'The download didn’t start. Try again.'); }
}
$('pdf').onclick = () => out('pdf'); $('png').onclick = () => out('png');

/* reading a recipe: rules in parse.js, all in the browser */
const VIDEO = /(^|\.)(youtube\.com|youtu\.be|tiktok\.com|instagram\.com|vimeo\.com|facebook\.com|fb\.watch)$/;
const bare = u => String(u || '').replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/$/, '').toLowerCase();
const known = q => { const f = x => bare(x.source.url) === bare(q) && x.source.url || x.title.toLowerCase() === q.trim().toLowerCase(), r = rows.find(x => f(x.recipe)); return r ? [r.recipe, r.id] : [EX.find(f)]; };
const asUrl = t => { const s = t.trim(); if (/\s/.test(s)) return null; try { const u = new URL(/^https?:/i.test(s) ? s : /^[\w-]+(\.[\w-]+)+(\/|$)/.test(s) ? 'https://' + s : 'x'); return /^https?:$/.test(u.protocol) ? u : null; } catch { return null; } };
const kind = t => !t.trim() ? '' : asUrl(t) ? 'link' : /\n/.test(t.trim()) || t.length > 90 ? 'text' : 'search';
const LABEL = { '': 'make the grid', link: HOST.read ? 'read this link' : 'open this link', text: 'make the grid', search: 'find a recipe' };
const label = () => { $('go').textContent = LABEL[kind($('q').value)]; };
const clearAsk = () => { status(''); $('results').innerHTML = ''; $('q').value = ''; label(); };
const go2 = (r, i) => { clearAsk(); pending = null; load(r, i || null); $('recipe').scrollIntoView({ block: 'start' }); };
const out2 = l => l.map(([t, u, n]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener"><b>${esc(t)}</b>${n ? esc(n) : ''}</a></li>`).join('');
function fromText(t, want) {
  let j = null; try { j = RP.parse(t, want); } catch (e) { console.error(e); } const r = j && RG.normalise(j);
  if (!r) { status('I couldn’t find both ingredients and steps in that. Paste the ingredient list and the method, each on its own lines.'); return false; }
  if (pending) r.source = { name: pending.host, url: pending.url }; r.auto = true; r.warn = j.warn; if (j.notes.length) r.notes = j.notes; if (j.pick) r.pick = { ...j.pick, text: t }; go2(r);
}
$('pick').onclick = e => { const p = e.target.closest('[data-pick]')?.dataset.pick; if (!p || !R.pick || p === R.pick.on) return; const s = R.source, i = R.pick.list.indexOf(p); pending = null; fromText(R.pick.text, p); R.source = s; show(); $('pick').children[i]?.focus(); };
function fromLink(u) {
  const [hit, hid] = known(u.href); if (hit) return go2(hit, hid); if (VIDEO.test(u.hostname)) return status('Videos aren’t supported. If the recipe is in the caption, paste that text here.');
  if (HOST.read) return readLink(u);
  pending = { url: u.href, host: u.hostname.replace(/^www\./, '') }; $('q').value = ''; label(); status(`I can’t open pages from here yet. Copy the ingredients and steps from ${pending.host}, paste them above, and I’ll keep the credit.`); $('results').innerHTML = out2([['open the page', u.href, '']]);
}
function find(t) {
  const [hit, hid] = known(t); if (hit) return go2(hit, hid); if (HOST.search) return searchFor(t.trim()); const q = encodeURIComponent(t.trim()); status('Pick a recipe, then paste it above.');
  $('results').innerHTML = sites(q);
}
const WHY = { blocked: 'That site doesn’t let other pages read it.', norecipe: 'I couldn’t find a recipe on that page.', missing: 'That page doesn’t exist.', members: 'That recipe is for members of the site, so I haven’t copied it. If you’re a member, you can still use it here.', down: 'I couldn’t open that page.' };
const asText = j => [j.title, j.yield && `Serves ${j.yield}`, 'Ingredients', ...j.ingredients, 'Instructions', ...(n => j.steps.map(x => /:$/.test(x) && x.length < 60 ? x : `${++n}. ${x}`))(0), ...(j.notes?.length ? ['Notes', ...j.notes] : [])].filter(Boolean).join('\n');
const sites = q => out2([['Just One Cookbook', 'https://www.justonecookbook.com/?s=' + q, 'japanese'], ['RecipeTin Eats', 'https://www.recipetineats.com/?s=' + q, 'a bit of everything'], ['Hot Thai Kitchen', 'https://hot-thai-kitchen.com/?s=' + q, 'thai'], ['the whole web', 'https://duckduckgo.com/?q=' + q + '+recipe', '']]);
Object.assign(AN, { kind, asUrl, WHY, asText, known: t => known(t)[0], video: u => VIDEO.test(u.hostname), sites: t => sites(encodeURIComponent(t.trim())) });
// links and search, where the page has a server to fetch for it
let busy = 0;
const askToPaste = (u, why) => { pending = { url: u.href, host: u.hostname.replace(/^www\./, '') }; $('q').value = ''; label(); status(`${why} Copy the ingredients and steps from ${pending.host}, paste them above, and I’ll keep the credit.`); $('results').innerHTML = out2([['open the page', u.href, ''], ...(HOST.get && why !== WHY.members ? [['add Andaza to your browser', HOST.get, 'it reads the page you have open']] : [])]); };
async function readLink(u) {
  const me = ++busy; $('results').innerHTML = ''; status(`Reading ${u.hostname.replace(/^www\./, '')}…`); $('go').disabled = true;
  const j = await HOST.read(u.href).catch(() => ({ error: 'down' })); $('go').disabled = false; if (me !== busy) return;
  if (j.error) return askToPaste(u, WHY[j.error] || WHY.down);
  const was = pending; pending = { url: j.url || u.href, host: j.site || u.hostname.replace(/^www\./, '') };
  if (fromText(asText(j)) === false) { pending = was; askToPaste(u, 'I couldn’t work out the steps on that page.'); }
}
async function searchFor(q) {
  const me = ++busy; $('results').innerHTML = ''; status('Searching…'); $('go').disabled = true;
  const l = await HOST.search(q).catch(() => null); $('go').disabled = false; if (me !== busy) return;
  const atk = out2([["America's Test Kitchen", 'https://duckduckgo.com/?q=' + encodeURIComponent('site:americastestkitchen.com/recipes ' + q), 'look on their site']]);
  if (!l?.length) { $('results').innerHTML = atk; status(l ? 'Nothing found. Try fewer words, or paste a recipe or a link.' : 'Search isn’t answering right now. Paste a recipe or a link instead.'); return; }
  status(''); $('results').innerHTML = l.map(x => `<li><button type="button" data-r="${esc(x.url)}"><b>${esc(x.title)}</b>${esc(x.site)}</button></li>`).join('') + atk;
}
$('results').onclick = e => { const b = e.target.closest('[data-r]'); if (b) fromLink(new URL(b.dataset.r)); };
$('q').oninput = label;
function run() { const t = $('q').value, m = kind(t); if (!m) return $('q').focus(); m === 'link' ? fromLink(asUrl(t)) : m === 'text' ? fromText(t) : find(t); }
$('ask').onsubmit = e => { e.preventDefault(); run(); };
$('q').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && kind($('q').value) !== 'text') { e.preventDefault(); run(); } };

/* saving */
const good = r => r && Array.isArray(r.items) && Array.isArray(r.steps) && Array.isArray(r.before) && r.source && r.yield;
async function save() {
  const n = id || Math.random().toString(36).slice(2, 10); $('save').disabled = true;
  try { await db.doc('recipes/' + n).set({ title: R.title, recipe: copy(R), at: Date.now() }); id = n; try { history.replaceState(null, '', '#r-' + n); } catch {} show(); say('Saved.'); return true; }
  catch { say(HOST.saveError); return false; } finally { $('save').disabled = false; }
}
$('save').onclick = save;
$('link').onclick = async () => { if (HOST.share) { const u = await HOST.share(copy(R)); try { await navigator.clipboard.writeText(u); say('Link copied.'); } catch { say(u); } return; } const go = id ? Promise.resolve(true) : save(); if (!await go) return; const u = PAGE + '#r-' + id; try { await navigator.clipboard.writeText(u); say('Link copied.' + HOST.linkNote); } catch { say(u); } };
function listSaved() {
  $('saved').hidden = !db; $('none').hidden = !!rows.length;
  $('list').innerHTML = rows.map(r => `<li><button class="open" data-o="${esc(r.id)}">${esc(r.title)}<small>${esc(r.recipe.source.name)}</small></button><button class="text" data-d="${esc(r.id)}" aria-label="delete ${esc(r.title)}">delete</button></li>`).join('');
}
$('list').onclick = async e => {
  const o = e.target.closest('[data-o]'), d = e.target.closest('[data-d]');
  if (o) { const r = rows.find(x => x.id === o.dataset.o); load(r.recipe, r.id); $('recipe').scrollIntoView(); }
  if (d) { if (!d.dataset.sure) { d.dataset.sure = 1; d.textContent = 'really delete?'; return; } try { await db.doc('recipes/' + d.dataset.d).delete(); if (id === d.dataset.d) { id = null; show(); } } catch { d.textContent = 'Couldn’t delete'; } }
};
// A shared link can hold anything, so only the fields a recipe needs are kept
const str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '', num = x => typeof x === 'number' && isFinite(x) ? x : null, idOk = x => typeof x === 'string' && /^[\w-]{1,40}$/.test(x);
function tidyShared(j) {
  if (!good(j) || j.items.length > 120 || j.steps.length > 80 || ![...j.items, ...j.steps].every(x => x && idOk(x.id) && (x.into == null || idOk(x.into)))) throw new Error('bad link');
  const u = str(j.source.url, 2000);
  return { title: str(j.title, 200) || 'Recipe', source: { name: str(j.source.name, 100), url: /^https?:\/\//i.test(u) ? u : '' }, yield: { q: num(j.yield.q), u: str(j.yield.u, 40) }, before: j.before.slice(0, 20).map(x => str(x, 500)), auto: !!j.auto, warn: [],
    items: j.items.map(x => ({ id: x.id, name: str(x.name, 200), into: x.into ?? null, amounts: (Array.isArray(x.amounts) ? x.amounts : []).slice(0, 6).map(a => ({ q: num(a?.q), q2: num(a?.q2), u: str(a?.u, 40) })) })),
    steps: j.steps.map(x => ({ id: x.id, do: str(x.do, 80), detail: str(x.detail, 300), full: str(x.full, 2000), into: x.into ?? null })) };
}
const shared = () => HOST.open?.(location.hash).then(j => { j = tidyShared(j); { load(j); $('recipe').scrollIntoView(); } }).catch(() => status('That shared link looks incomplete.'));
// A recipe sent over from the browser extension or the bookmark button
async function handed() {
  let h; try { h = await HOST.take(location.hash); } catch { return status('That recipe didn’t come through in one piece. Try again, or paste it here.'); }
  try { history.replaceState(null, '', location.pathname); } catch {} tab('grid', false);
  if (h.dish) { $('q').value = h.dish; label(); return run(); }
  const u = h.url ? new URL(h.url) : null, host = u ? h.name || u.hostname.replace(/^www\./, '') : '';
  if (h.members && u) return askToPaste(u, WHY.members); if (!h.text) return u ? fromLink(u) : status('There was no recipe in that.');
  pending = u ? { url: u.href, host } : null; if (fromText(h.text, h.pick) === false) { pending = null; return u ? askToPaste(u, 'I couldn’t work out the steps on that page.') : null; }
  if (h.k !== 1) { k = h.k; show(); } if (h.act === 'cook') go(0); if (h.act === 'swaps') tab('swaps', false);
  if (h.act === 'timeline') { const all = [R]; for (const t of h.more) { let j = null; try { j = RP.parse(t); } catch {} const r = j && RG.normalise(j); if (r) { if (u) r.source = { name: host, url: u.href }; r.auto = true; r.warn = j.warn; all.push(r); } } tab('timeline', false); all.forEach(r => AN.join(copy(r))); } if (h.act === 'save') { for (let i = 0; !db && i < 40; i++) await new Promise(r => setTimeout(r, 50)); if (db) save(); }
}
let wanted = (location.hash.match(/^#r-([a-z0-9]+)$/) || [])[1];
const fromHash = () => { const r = wanted && rows.find(x => x.id === wanted); if (r) { wanted = null; load(r.recipe, r.id); } };
addEventListener('hashchange', () => { if (/^#p=/.test(location.hash) && HOST.take) return handed(); if (/^#s=/.test(location.hash)) return shared(); if (HASH.test(location.hash)) return tab(location.hash.slice(1), false); const m = location.hash.match(/^#r-([a-z0-9]+)$/); if (m && m[1] !== id) { wanted = m[1]; fromHash(); } });

$('ex').innerHTML = EX.map((x, i) => `<button type="button" data-x="${i}">${esc(x.title.toLowerCase())}</button>`).join(' ');
$('ex').onclick = e => { const b = e.target.closest('[data-x]'); if (b) { load(EX[b.dataset.x]); $('recipe').scrollIntoView({ block: 'start' }); } };

/* start */
const boot = d => { if (good(d?.R)) { R = d.R; id = d.id || null; k = d.k || 1; units = d.units || 'both'; avoid = d.avoid || []; syncSwaps(); edit = !!d.edit; hist = d.hist || []; } if (d?.q) $('q').value = d.q; label(); show(); };
let last = null; try { last = JSON.parse(localStorage.getItem('rg2')); } catch {}
const hot = HOST.hot; hot?.snapshot?.(() => ({ avoid, R, id, k, units, edit, hist: hist.slice(-20), q: $('q').value }));
boot(last); syncSwaps(); { const h = location.hash.match(HASH); if (h && h[1] !== 'grid') queueMicrotask(() => tab(h[1], false)); } if (/^#s=/.test(location.hash)) shared(); if (/^#p=/.test(location.hash) && HOST.take) setTimeout(handed); hot?.ready?.(d => d?.R && boot(d));
const use = HOST.use;
use('downloads').then(d => { dl = d; show(); });
use('db').then(d => { db = d; show(); listSaved(); d?.collection('recipes').onSnapshot(s => { rows = s.docs.map(x => ({ id: x.id, ...x.data() })).filter(x => good(x.recipe)).sort((a, b) => b.at - a.at); listSaved(); fromHash(); AN.on.rows?.(); }, () => { $('none').textContent = 'Saved recipes couldn’t load. Reload the page.'; }); });
}
