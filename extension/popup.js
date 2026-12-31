import { extractAll, asText } from './extract.js';
import { $, esc, send, make, bump, serves, amount, copyList, title } from './common.js';

let src = null, R = null, k = 1, tab = null;
const payload = (a, more) => ({ t: src.text, u: src.url, n: src.name, k, v: R?.pick?.on, a, m: more });
const leave = async (...x) => { await send(...x); window.close(); };

// Runs inside the page, once, when the icon is clicked
const peek = () => ({ html: document.documentElement.outerHTML.slice(0, 6e6), said: String(getSelection()).trim(), url: location.href, name: document.querySelector('meta[property="og:site_name"]')?.content || location.hostname.replace(/^www\./, ''), title: document.title });

/* the grid */
const pen = document.createElement('canvas').getContext('2d'), tw = (t, f) => { pen.font = f; return pen.measureText(t).width; }, fnt = (w, s) => `${w} condensed ${s}px Roboto`;
const longest = (t, f) => Math.max(0, ...String(t).split(/\s+/).map(w => tw(w, f))), no = s => R.steps.indexOf(s) + 1 + ' ', tall = (n, h) => Math.max(h, n * (h > 120 ? 50 : 40)) - 14;
function fit(L, W, h) { // as many steps as possible stay the right way up; the rest turn on their side
  const cols = []; for (let c = 1; c <= L.cols; c++) {
    let min = 30, want = 30, v = 28; for (const s of L.cells.filter(x => x.kind === 'step' && x.c0 === c)) {
      const d = RG.heat(s.x.detail, 'both'), a = fnt(RG.stepTint(c, L.cols).w, 16), b = fnt(400, 14), name = no(s.x) + s.x.do;
      min = Math.max(min, longest(name, a) + 18, longest(d, b) + 18); want = Math.max(want, Math.min(150, Math.max(tw(name, a), tw(d, b)) + 20)); v = Math.max(v, Math.ceil((tw(s.x.do + ' ', a) + tw(d, b)) * 1.08 / (tall(s.span, h) - 26)) * 19 + 8);
    } cols.push({ min, want, v, up: false });
  }
  const ing = 210, sum = () => ing + cols.reduce((t, c) => t + (c.up ? c.v : c.min) + 1.5, 3);
  while (sum() > W) { const c = cols.filter(c => !c.up && c.min > c.v).sort((a, b) => (b.min - b.v) - (a.min - a.v))[0]; if (!c) break; c.up = true; }
  return { ing, cols, h, ok: sum() <= W };
}
function draw() {
  const L = RG.layout(R), P = R.before.length; let C; for (const h of [120, 170, 230, 320]) if ((C = fit(L, 640, h)).ok) break;
  $('grid').style.gridTemplateColumns = `minmax(${C.ing}px,22fr) ` + C.cols.map(c => c.up ? c.v + 'px' : `minmax(${Math.ceil(c.min)}px,${(c.want / 11).toFixed(1)}fr)`).join(' ');
  $('grid').innerHTML = R.before.map((b, i) => `<div class="pre" style="grid-row:${i + 1}">${esc(RG.heat(b, 'both'))}</div>`).join('') + L.cells.map(c => {
    const at = `grid-row:${c.row + 1 + P}/span ${c.span};grid-column:${c.c0 + 1}/${c.c1 + 2}`; if (c.kind === 'gap') return `<div class="gap" style="${at}"></div>`;
    if (c.kind === 'item') { if (!c.x) return `<div class="item" style="${at}"></div>`; const [a, n] = amount(c.x, k); return `<div class="item" style="${at}"><span>${a ? `<b>${esc(a)}</b> ` : ''}${esc(n)}</span></div>`; }
    const t = RG.stepTint(c.c0, L.cols), up = C.cols[c.c0 - 1].up, d = esc(RG.heat(c.x.detail, 'both')), i = `<i>${no(c.x)}</i>`;
    return `<div class="step${up ? ' v' : ''}" title="${esc(c.x.full)}" style="${at};background:${t.bg};color:${t.ink}">${up ? i : ''}<span${up ? ` style="max-height:${tall(c.span, C.h) - 26}px"` : ''}><b style="font-weight:${t.w}">${up ? '' : i}${esc(c.x.do)}</b>${d ? ` <small>${d}</small>` : ''}</span></div>`;
  }).join('');
}
function show() {
  document.body.className = ''; $('other').hidden = true; $('recipe').hidden = false; $('title').innerHTML = title(R.title); $('amt').textContent = serves(R, k); draw();
  $('pick').hidden = !R.pick; $('pick').innerHTML = (R.pick?.list || []).map(p => `<button data-p="${esc(p)}" aria-pressed="${p === R.pick.on}">${esc(p)}</button>`).join('');
  const w = R.warn.join(' '); $('warn').hidden = !w; $('warn').textContent = w;
  chrome.storage.session.set({ cook: { ...src, pick: R.pick?.on, k, id: Date.now() } });
}
async function use(s) {
  src = s; k = 1; R = make(src); if (!R) return lost(s); show();
  const { recent = [] } = await chrome.storage.local.get('recent'); if (!tab?.incognito) chrome.storage.local.set({ recent: [{ title: R.title, url: src.url }, ...recent.filter(x => x.url !== src.url)].slice(0, 5) });
}

/* when it isn't simple */
const other = h => { document.body.className = 'small'; $('recipe').hidden = true; $('other').hidden = false; $('other').innerHTML = h; };
function which(list) {
  other(`<h1>${list.length === 2 ? 'two' : list.length} recipes here.</h1><p>Which one?</p><ul class="rows">${list.map((x, i) => `<li><button data-i="${i}">${esc(x.title)}</button></li>`).join('')}${list.length < 6 ? `<li><button data-all>${list.length === 2 ? 'both' : 'all of them'}, as one dinner</button></li>` : ''}</ul>`);
  $('other').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('all' in b.dataset) { src = list[0]; k = 1; return leave(payload('timeline', list.slice(1).map(x => x.text))); } use(list[b.dataset.i]); };
}
function noSteps(r) {
  other('<h1>no steps.</h1><p>I found the ingredients, but not the method. Highlight the steps on the page, then click Andaza again.</p><button class="go" id="only">copy the ingredients</button>');
  $('only').onclick = async e => { const b = e.currentTarget; await navigator.clipboard.writeText(r.ingredients.join('\n')); b.textContent = 'copied'; };
}
async function lost(s) {
  const { recent = [] } = await chrome.storage.local.get('recent'), why = s?.members ? ['members only.', 'The site keeps this recipe for its members, so I haven’t copied it.'] : ['no recipe here.', s ? 'If there is one, highlight the ingredients and steps, then click Andaza again. Or look for a dish.' : 'I can’t read this page. Look for a dish?'];
  other(`<h1>${why[0]}</h1><p>${why[1]}</p><form><input id="dish" aria-label="a dish" placeholder="a dish"></form>${recent.length ? `<p class="mono">// last opened</p><ul class="rows">${recent.slice(0, 3).map((x, i) => `<li><button data-i="${i}">${esc(x.title)}</button></li>`).join('')}</ul>` : ''}`);
  $('other').querySelector('form').onsubmit = e => { e.preventDefault(); const q = $('dish').value.trim(); if (q) leave({ q }); };
  $('other').onclick = e => { const b = e.target.closest('[data-i]'); if (b) chrome.tabs.create({ url: recent[b.dataset.i].url }).then(() => window.close()); }; $('dish').focus();
}

/* the buttons */
$('less').onclick = () => { k = bump(R, k, -1); show(); }; $('more').onclick = () => { k = bump(R, k, 1); show(); };
$('pick').onclick = e => { const p = e.target.closest('[data-p]')?.dataset.p; if (p) { src = { ...src, pick: p }; R = make(src); show(); } };
$('cook').onclick = () => { // Chrome has a side panel, Firefox has a sidebar, and anything else cooks on the site
  const go = chrome.sidePanel?.open ? chrome.sidePanel.open({ windowId: tab.windowId }) : globalThis.browser?.sidebarAction?.open ? browser.sidebarAction.open() : Promise.reject(); go.then(() => window.close(), () => leave(payload('cook'))); };
$('save').onclick = () => leave(payload('save')); $('dinner').onclick = () => leave(payload('timeline')); $('full').onclick = () => leave(payload());
$('copy').onclick = async () => { await copyList(R, k); $('copy').textContent = 'copied'; setTimeout(() => $('copy').textContent = 'copy the list', 1500); };

async function start() {
  await Promise.all(['300 16px', '400 16px', 'condensed 700 16px'].map(f => document.fonts.load(f + ' Roboto')));
  // ?tab= is only for the tests, which can't open a popup over a page
  const t = +new URLSearchParams(location.search).get('tab'); [tab] = t ? [await chrome.tabs.get(t)] : await chrome.tabs.query({ active: true, currentWindow: true });
  let p; try { [{ result: p }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: peek }); } catch { return lost(); } if (!p) return lost();
  const from = { url: p.url, name: p.name }, all = extractAll(p.html), whole = all.filter(x => !x.members && x.steps.length), bare = all.find(x => !x.members && !x.steps.length);
  // highlighting something is asking for that part of the page
  if (p.said.length > 80) { const picked = { text: p.said, ...from }; if (make(picked)) return use(picked); if (!whole.length && bare) { const both = { text: asText({ ...bare, steps: p.said.split(/\n+/).map(x => x.trim()).filter(Boolean) }), ...from }; if (make(both)) return use(both); } }
  const list = whole.map(x => ({ title: x.title, text: asText(x), url: p.url, name: x.site || p.name }));
  if (list.length > 1) return which(list); if (list.length) return use(list[0]); if (bare) return noSteps(bare); lost({ members: all.some(x => x.members) });
}
start();
