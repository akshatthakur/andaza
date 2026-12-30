// Pure recipe logic: amounts, units, tree, layout. No DOM, so it can move to any site unchanged.
const RG = (() => {
  const US = ['tsp', 'tbsp', 'cup', 'fl oz', 'pint', 'quart', 'gallon', 'oz', 'lb'];
  const ME = ['g', 'kg', 'ml', 'l'];
  const ML = { tsp: 5, tbsp: 15, cup: 240, 'fl oz': 30, pint: 475, quart: 950, gallon: 3785, ml: 1, l: 1000 };
  const GR = { oz: 28.35, lb: 453.59, g: 1, kg: 1000 };
  const ALIAS = { teaspoon: 'tsp', teaspoons: 'tsp', tsps: 'tsp', t: 'tsp', tablespoon: 'tbsp', tablespoons: 'tbsp', tbsps: 'tbsp', tbs: 'tbsp', tbl: 'tbsp', cups: 'cup', c: 'cup', 'fluid ounce': 'fl oz', 'fluid ounces': 'fl oz', floz: 'fl oz', pints: 'pint', pt: 'pint', quarts: 'quart', qt: 'quart', gallons: 'gallon', gal: 'gallon', ounce: 'oz', ounces: 'oz', pound: 'lb', pounds: 'lb', lbs: 'lb', gram: 'g', grams: 'g', gm: 'g', gr: 'g', kilogram: 'kg', kilograms: 'kg', kgs: 'kg', milliliter: 'ml', milliliters: 'ml', millilitre: 'ml', millilitres: 'ml', cc: 'ml', liter: 'l', liters: 'l', litre: 'l', litres: 'l' };
  // Grams per US cup. First match wins, so specific names come before general ones.
  // 0 means "too variable to weigh from a cup".
  const DENSITY = [
    [/kosher|flak|sea salt/, 0], [/vinegar|broth|stock|water|wine|coffee|espresso|juice|extract|beer|buttermilk|soy sauce|fish sauce|coconut milk|dashi|sake|mirin|passata|pur[ée]e/, 'liquid'], [/(green|long|string|runner|french) beans?|sprout/, 0], [/\bcooked\b/, 0],
    [/peanut butter|almond butter|tahini|nut butter/, 258], [/cream cheese|mascarpone|ricotta/, 235], [/butternut|butter ?bean|cocoa butter/, 0], [/butter|ghee|shortening|lard/, 227],
    [/almond (flour|meal)|ground almond/, 96], [/corn ?starch|corn ?flour|potato starch|tapioca/, 125], [/flour/, 125], [/brown sugar|muscovado|jaggery/, 213], [/powdered sugar|icing sugar|confectioner/, 120], [/sugar(?! snap)/, 200],
    [/cocoa|cacao/, 85], [/chocolate|choc chip/, 170], [/honey|molasses|corn syrup|golden syrup/, 335], [/syrup/, 315], [/\boil\b/, 'liquid'],
    [/sour cream|yogh?urt|creme fraiche|crème fraîche/, 243], [/\bcream\b|\bmilk\b/, 'liquid'], [/parmesan|pecorino/, 100], [/cheese|cheddar|mozzarella/, 113],
    [/panko/, 60], [/bread ?crumbs/, 108], [/\boats?\b/, 90], [/(basmati|jasmine|white|brown|arborio|long.grain) rice|^rice$/, 190], [/baking soda|baking powder/, 225], [/yeast/, 150], [/table salt|\bsalt\b/, 290], [/lentil|dal\b|chickpea|beans/, 190], [/walnut|pecan|almond|cashew|peanut|hazelnut|\bnuts\b/, 120], [/raisin|currant|sultana/, 150]
  ];
  const density = n => (DENSITY.find(d => d[0].test(String(n).toLowerCase())) || [])[1];
  const sys = u => US.includes(u) ? 'us' : ME.includes(u) ? 'me' : 'n';
  const isWt = u => u in GR, isVol = u => u in ML;
  function unit(u) {
    const s = String(u || '').trim(); if (s === 'T') return 'tbsp';
    const k = s.toLowerCase().replace(/\.$/, ''); return ALIAS[k] || (US.includes(k) || ME.includes(k) ? k : s);
  }
  const num = v => { v = typeof v === 'string' ? toNum(v) : v; return Number.isFinite(v) && v > 0 ? v : null; };
  const VF = { '¼': .25, '½': .5, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': .125, '⅜': .375, '⅝': .625, '⅞': .875, '⅙': 1 / 6, '⅕': .2 };
  function toNum(s) {
    s = String(s).trim().replace(/[¼½¾⅓⅔⅛⅜⅝⅞⅙⅕]/g, c => ' ' + VF[c]).trim(); let t = 0;
    for (const p of s.split(/\s+/)) { const f = p.match(/^(\d+)\/(\d+)$/); t += f ? f[1] / f[2] : Number(p); } return t;
  }
  // "1 1/2 cups; 180 g" -> amounts
  const N = '(?:\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d*\\.?\\d+\\s*[¼½¾⅓⅔⅛⅜⅝⅞⅙⅕]?|[¼½¾⅓⅔⅛⅜⅝⅞⅙⅕])';
  const AMT = new RegExp(`^(${N})(?:\\s*(?:-|–|to)\\s*(${N}))?\\s*(.*)$`);
  function parseAmounts(s) {
    return String(s || '').split(';').map(x => x.trim()).filter(Boolean).map(x => {
      const m = x.match(AMT); return m ? { q: num(m[1]), q2: m[2] ? num(m[2]) : null, u: unit(m[3]) } : { q: null, q2: null, u: x };
    });
  }
  function frac(x, raw) { // raw: the recipe's own number, so keep 1.2 as 1.2 instead of rounding it to 1 1/4
    if (raw && ![1, 2, 3, 4, 8].some(d => Math.abs(x * d - Math.round(x * d)) < .021 * d)) return String(+x.toFixed(2));
    if (x >= 20) return String(Math.round(x));
    let w = Math.floor(x + 1e-6), r = x - w, best = [0, ''], d = r;
    for (const [a, b] of [[1, 8], [1, 4], [1, 3], [3, 8], [1, 2], [5, 8], [2, 3], [3, 4], [7, 8]]) if (Math.abs(r - a / b) < d) { d = Math.abs(r - a / b); best = [a / b, a + '/' + b]; }
    if (1 - r < d) { w++; best = [0, '']; }
    if (!w && !best[1]) return String(+x.toPrecision(1));
    return [w || '', best[1]].filter(Boolean).join(' ');
  }
  const metric = (x, rough) => rough && x >= 20 ? Math.round(x / 5) * 5 : x >= 10 ? Math.round(x) : +x.toFixed(1);
  // Is this an amount a set of measuring cups can hold? If not, spoons are more exact.
  const spoon = c => c >= .97 ? Math.abs(c * 4 - Math.round(c * 4)) < .1 || Math.abs(c * 3 - Math.round(c * 3)) < .1 || c > 3 : [.25, 1 / 3, .5, 2 / 3, .75, .875].some(m => Math.abs(c - m) / m < .04);
  function nice(a) { // pick a sensible unit after scaling or converting
    let { q, q2, u } = a; const go = (f, n) => { q *= f; if (q2) q2 *= f; u = n; };
    if (u === 'cup' && q < .97 && !spoon(q)) go(16, 'tbsp');
    if (u === 'tbsp' && q < .95) go(3, 'tsp');
    if (u === 'tsp' && q >= 2.95) go(1 / 3, 'tbsp');
    if (u === 'tbsp' && q >= 3.95 && spoon(q / 16)) go(1 / 16, 'cup');
    if (u === 'oz' && q >= 16) go(1 / 16, 'lb'); if (u === 'lb' && q < .5) go(16, 'oz');
    if (u === 'g' && q >= 1000) go(.001, 'kg'); if (u === 'ml' && q >= 1000) go(.001, 'l');
    if (u === 'kg' && q < 1) go(1000, 'g'); if (u === 'l' && q < 1) go(1000, 'ml');
    return { ...a, q, q2, u };
  }
  function fmtAmt(a) {
    if (!a.q) return a.u || '';
    const f = x => sys(a.u) === 'me' ? String(a.raw ? +x.toFixed(2) : /^k?g$|ml/.test(a.u) && a.u !== 'kg' ? metric(x, a.calc) : +x.toFixed(2)) : frac(a.calc && a.u === 'oz' ? Math.round(x * 2) / 2 || .5 : x, a.raw);
    const A = f(a.q), B = a.q2 ? f(a.q2) : '';
    const u = a.u === 'cup' && (a.q2 || a.q) > 1 && (B || A) !== '1' ? 'cups' : a.u === 'l' ? 'L' : a.u === 'ml' ? 'mL' : a.u; return (B && B !== A ? A + '–' + B : A) + (u ? ' ' + u : '');
  }
  function derive(a, name) { // the same amount in the other system, or null when it can't be known
    if (!a.q) return null; const s = sys(a.u), d = density(name), mk = (f, u) => ({ q: a.q * f, q2: a.q2 ? a.q2 * f : null, u, calc: true });
    if (s === 'us') {
      if (isWt(a.u)) return nice(mk(GR[a.u], 'g'));
      const ml = ML[a.u]; if (d === 'liquid') return a.q * ml < 46 ? null : nice(mk(ml, 'ml'));
      if (!d) return null; const g = ml / 240 * d; return a.q * ml < 46 && d !== 227 ? null : nice(mk(g, 'g'));
    }
    if (s === 'me') {
      if (isVol(a.u)) return nice(mk(ML[a.u] / 240, 'cup'));
      if (typeof d === 'number' && d) return nice(mk(GR[a.u] / d, 'cup'));
      return nice(mk(GR[a.u] / 28.35, 'oz'));
    }
    return null;
  }
  function amounts(it, k = 1, mode = 'both') {
    if (mode === 'eye') { const e = typeof KT === 'undefined' ? null : KT.eye(it, k, { sys, derive, density }); return e || amounts(it, k, 'both'); }
    const list = (it.amounts || []).map(a => { const b = { ...a, q: a.q && a.q * k, q2: a.q2 && a.q2 * k, raw: k === 1 }; return k === 1 ? b : a.q ? nice(b) : b; });
    const cnt = list.find(a => sys(a.u) === 'n'), us = list.find(a => sys(a.u) === 'us'), me = list.find(a => sys(a.u) === 'me');
    const u2 = us || (me && derive(me, it.name)), m2 = me || (us && derive(us, it.name)), out = [];
    if (cnt) out.push(cnt);
    if (mode === 'us') out.push(u2 || m2); else if (mode === 'me') out.push(m2 || u2);
    else out.push(...(cnt ? [us, me] : me && !us ? [m2, u2] : [u2, m2]));
    const t = out.filter(Boolean).map(a => (a.calc && mode === 'both' ? 'about ' : '') + fmtAmt(a)).filter(Boolean);
    return t.length ? t[0] + (t.length > 1 ? ` (${t.slice(1).join('; ')})` : '') : '';
  }
  function heat(text, mode) { // 350°F (175°C) -> whichever system is showing
    const r5 = x => Math.round(x / 5) * 5, R = '(\\d{2,3})(?:\\s*(?:-|–|to)\\s*(\\d{2,3}))?\\s*(?:°|º|degrees )\\s*';
    const re = new RegExp(`${R}([FC])\\b(?:\\s*[(/]\\s*${R}[FC]\\)?)?`, 'g');
    return String(text || '').replace(re, (m, a, b, s, c, d) => {
      const cv = x => x && (s === 'F' ? r5((x - 32) / 1.8) : r5(x * 1.8 + 32)), o = s === 'F' ? 'C' : 'F', p = (x, y) => y ? x + '–' + y : x;
      const own = p(a, b) + '°' + s, oth = p(c || cv(a), c ? d : cv(b)) + '°' + o, want = mode === 'us' ? 'F' : mode === 'me' ? 'C' : '';
      return !want ? `${own} (${oth})` : want === s ? own : oth;
    });
  }
  function checks(R) { // stated pairs that can't both be right
    const out = [];
    for (const it of R.items) {
      const us = it.amounts.find(a => sys(a.u) === 'us' && a.q), me = it.amounts.find(a => sys(a.u) === 'me' && a.q); if (!us || !me) continue;
      let want; const d = density(it.name);
      if (isWt(us.u) && isWt(me.u)) want = us.q * GR[us.u];
      else if (isVol(us.u) && isVol(me.u)) want = us.q * ML[us.u];
      else if (isVol(us.u) && isWt(me.u) && typeof d === 'number' && d) want = us.q * ML[us.u] / 240 * d;
      if (!want) continue; const wt = isWt(me.u), got = me.q * (wt ? GR : ML)[me.u], r = got / want;
      if (r > 1.35 || r < .74) out.push(`${it.name}: ${fmtAmt({ ...us, raw: 1 })} is about ${metric(want)} ${wt ? 'g' : 'mL'}, but the recipe also says ${fmtAmt({ ...me, raw: 1 })}.`);
    }
    return out;
  }
  const str = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
  // Parsed recipe (steps list what they use) -> stored recipe (each part knows what it goes into)
  function normalise(j) {
    const items = [], steps = [], at = {}; let c = 0;
    for (const i of Array.isArray(j.ingredients) ? j.ingredients : []) {
      const o = { id: 'i' + ++c, name: str(i.name, 120), amounts: (Array.isArray(i.amounts) ? i.amounts : []).slice(0, 4).map(a => ({ q: num(a.q), q2: num(a.q2), u: unit(str(a.u, 24)) })).filter(a => a.q || a.u), into: null };
      if (o.name) { items.push(o); at[i.id] = o; }
    }
    (Array.isArray(j.steps) ? j.steps : []).forEach((s, n) => {
      const o = { id: 's' + (n + 1), do: str(s.do, 40) || 'mix', detail: str(s.detail, 60), full: str(s.full, 1800), into: null };
      for (const u of Array.isArray(s.uses) ? s.uses : []) {
        const p = at[u]; if (!p) continue; // only ingredients and earlier steps exist here, so no loops
        if (!p.into) p.into = o.id;
        else if (p.into !== o.id) items.push({ id: 'i' + ++c, name: p.name ? `${p.name} (more)` : `reserved from "${p.do}"`, amounts: [], into: o.id });
      }
      steps.push(o); at[s.id] = o;
    });
    if (!items.length || !steps.length) return null;
    const y = j.yield || {};
    return { v: 1, title: str(j.title, 120) || 'Untitled recipe', source: { name: str(j.source?.name, 80), url: /^https?:\/\//.test(j.source?.url || '') ? String(j.source.url).slice(0, 600) : '' }, yield: { q: num(y.q), u: str(y.u, 40) }, before: (Array.isArray(j.before) ? j.before : []).map(b => str(b, 160)).filter(Boolean).slice(0, 6), items, steps };
  }
  // Tree -> cells {kind,row,span,c0,c1}. Column 0 is ingredients; a step sits one column right of its deepest input.
  function layout(R) {
    const kids = {}, idx = new Map(R.items.map((x, i) => [x.id, i]));
    for (const x of [...R.items, ...R.steps]) (kids[x.into || ''] ||= []).push(x);
    const f = x => idx.get(x.id);
    // Whatever starts first goes on top: branches in cooking order, then loose ingredients in listed order
    const no = new Map(R.steps.map((x, i) => [x.id, i])), early = {}, begin = x => early[x.id] ??= Math.min(no.get(x.id), ...(kids[x.id] || []).filter(y => no.has(y.id)).map(begin));
    for (const k in kids) kids[k].sort((a, b) => no.has(a.id) && no.has(b.id) ? begin(a) - begin(b) : no.has(a.id) ? -1 : no.has(b.id) ? 1 : f(a) - f(b));
    const cells = []; let row = 0;
    const put = x => {
      if (idx.has(x.id)) { const c = { kind: 'item', x, row: row++, span: 1, c0: 0, c1: 0 }; cells.push(c); return c; }
      const start = row, ch = (kids[x.id] || []).map(put); if (!ch.length) { cells.push({ kind: 'item', x: null, row: row++, span: 1, c0: 0, c1: 0 }); }
      const col = 1 + Math.max(0, ...ch.map(c => c.c0)), me = { kind: 'step', x, row: start, span: row - start, c0: col, c1: col };
      pad(ch, col); cells.push(me); return me;
    };
    const pad = (ch, col) => { let run = null; for (const c of ch) { if (c.c0 + 1 > col - 1) { run = null; continue; } if (run && run.c0 === c.c0 + 1) run.span += c.span; else cells.push(run = { kind: 'gap', row: c.row, span: c.span, c0: c.c0 + 1, c1: col - 1 }); } };
    const roots = (kids[''] || []).map(put), cols = Math.max(0, ...roots.map(r => r.c0)); pad(roots, cols + 1);
    return { cells, rows: row, cols };
  }
  const under = (R, id) => { const s = new Set([id]); let n; do { n = s.size; for (const x of R.steps) if (s.has(x.into)) s.add(x.id); } while (s.size > n); return s; };
  // Steps run through the dabba as the food comes together: coriander, turmeric, cumin, garam masala, and chilli for the last one.
  const RAMP = [[0, 234, 215, 174], [.5, 229, 160, 13], [.75, 143, 94, 46], [1, 107, 64, 38]], CHILLI = [194, 48, 28];
  function stepTint(c, cols) {
    const last = c === cols, t = cols < 3 ? 0 : (c - 1) / (cols - 2), k = Math.max(1, RAMP.findIndex(x => x[0] >= t)), [p, q] = [RAMP[k - 1], RAMP[k]], f = (t - p[0]) / (q[0] - p[0]);
    const v = last ? CHILLI : [1, 2, 3].map(i => Math.round(p[i] + (q[i] - p[i]) * f)), lin = x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
    const L = .2126 * lin(v[0]) + .7152 * lin(v[1]) + .0722 * lin(v[2]); // whichever of black or white reads better
    return { bg: `rgb(${v})`, ink: (L + .05) / .0555 > 1.05 / (L + .05) ? '#111' : '#fff', w: last ? 800 : Math.round(400 + (cols < 2 ? 0 : (c - 1) / (cols - 1)) * 400) };
  }
  // Amounts that never appear in the pasted text
  function unseen(R, text) {
    const t = String(text).replace(/(\d)\s*-\s*(\d+\/\d)/g, '$1 $2').replace(/(\d),(\d{3})\b/g, '$1$2'), seen = (t.match(new RegExp(N, 'g')) || []).map(toNum).concat((t.match(/\d+\/\d+|\d*\.?\d+|[¼½¾⅓⅔⅛⅜⅝⅞⅙⅕]/g) || []).map(toNum));
    'one two three four five six seven eight nine ten eleven twelve'.split(' ').forEach((w, i) => new RegExp('\\b' + w + '\\b', 'i').test(t) && seen.push(i + 1)); if (/\bhalf\b/i.test(t)) seen.push(.5); if (/\ban?\b/i.test(t)) seen.push(1);
    const ok = q => !q || seen.some(x => Math.abs(x - q) < .02 * Math.max(1, q)); return R.items.filter(i => i.amounts.some(a => !ok(a.q) || !ok(a.q2))).map(i => `${i.name}: ${i.amounts.map(a => fmtAmt({ ...a, raw: 1 })).join('; ')}`);
  }
  return { amounts, density, heat, checks, normalise, layout, parseAmounts, fmtAmt, under, stepTint, unseen, unit, sys, nice, toNum, N };
})();
if (typeof module !== 'undefined') module.exports = RG;
