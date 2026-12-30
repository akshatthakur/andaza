// Suggests swaps from what other cooks did: a small network that reads the missing ingredient and the rest of the recipe.
const SM2 = (() => {
  let M = null, loading = null;
  const key = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\([^)]*\)/g, ' ').replace(/,.*$/, '').replace(/chilli/g, 'chili').replace(/[^a-z0-9&%' -]/g, ' ').trim().replace(/\s+/g, '_');
  const toks = s => [...new Set(s.replace(/-/g, '_').split('_').filter(w => w.length > 2))];
  function unpack(raw) {
    const bin = atob(raw.data), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    const m = {}, T = { int8: Int8Array, uint8: Uint8Array, uint16: Uint16Array, float32: Float32Array }; let at = 0;
    for (const [k, type, shape] of raw.meta) { const n = shape.reduce((a, b) => a * b, 1), X = T[type]; m[k] = new X(buf.buffer, at, n); at += Math.ceil(n * X.BYTES_PER_ELEMENT / 4) * 4; }
    m.names = raw.names.split('|'); m.n = m.names.length; m.d = m.E.length / m.n; m.idx = new Map(m.names.map((x, i) => [x, i])); raw.alias.split('|').forEach(x => { const [a, i] = x.split('~'); if (!m.idx.has(a)) m.idx.set(a, +i); });
    m.tok = m.names.map(toks); m.df = new Map(); m.tok.forEach(t => t.forEach(w => m.df.set(w, (m.df.get(w) || 0) + 1))); m.idf = w => { const f = m.df.get(w); return f ? Math.log(m.n / f) : 0; }; m.norm = m.tok.map(t => Math.sqrt(t.reduce((s, w) => s + m.idf(w) ** 2, 0)) + 1e-6);
    return m;
  }
  const load = () => loading ||= new Promise((ok, no) => { if (typeof SWAP_MODEL !== 'undefined') return ok(); const s = document.createElement('script'); s.src = 'model-data.js'; s.onload = ok; s.onerror = () => { loading = null; no(new Error('model')); }; document.head.append(s); }).then(() => (M ||= unpack(SWAP_MODEL)));
  const ONE = [w => w, w => w.replace(/ies$/, 'y'), w => w.replace(/oes$/, 'o'), w => w.replace(/s$/, '')];
  // Names the data has under something else, and ones it would misread. null means it doesn't know it, which is better than reading "lime leaves" as "lime".
  const NAMES = [[/garlic chive|chinese chive/, 'chinese_chive'], [/\bchives?\b(?!.*cheese)/, 'fresh_chive'], [/panko/, 'panko_breadcrumb'], [/parmesan|parmigiano/, 'parmesan_cheese'], [/paneer/, 'paneer_cheese'], [/ponzu/, 'ponzu_sauce'], [/daikon/, 'daikon_radish'], [/kabocha/, 'kabocha_squash'], [/five.?spice/, 'chinese_five_spice_powder'],
    [/gochugaru|korean (red )?(chil|pepper (flake|powder))/, 'korean_red_pepper_powder'], [/doubanjiang|broad bean paste|chil[ie] bean paste/, 'chili_bean_paste'], [/fermented black bean|douchi/, 'black_bean_paste'], [/ke[ct]jap|kecap|sweet soy/, 'ketjap_manis'], [/amch(u|oo)r|mango powder/, 'amchoor_powder'], [/asafo?etida|\bhing\b/, 'asafoetida_powder'], [/chaa?t masala/, 'chat_masala'], [/za.?atar/, "za'atar_spice_mix"], [/kimchi/, 'cabbage_kimchi'],
    [/dried (shiitake|chinese mushroom)/, 'dried_shiitake_mushroom'], [/(makrut|kaffir).*lea|lime lea/, 'kaffir_lime_leaf'], [/thai holy basil|holy basil|thai basil/, 'thai_basil'], [/pandan|screwpine/, 'pandan_leaf'], [/perilla|shiso|tia to/, 'shiso_leaf'], [/belacan|shrimp paste/, 'shrimp_paste'], [/(sichuan|szechuan|szechwan) pepper/, 'szechuan_peppercorn'], [/black cardamom/, 'black_cardamom_pod'], [/anardana|pomegranate seed/, 'pomegranate_seed'], [/shichimi|ichimi|togarashi/, 'shichimi_togarashi'],
    [/karashi/, 'chinese_hot_mustard'], [/tamarind/, 'tamarind_juice'], [/gula (melaka|jawa)|palm sugar/, 'palm_sugar'], [/besan|gram flour|chickpea flour/, 'chickpea_flour'], [/(dried )?(tangerine|mandarin|orange) peel/, 'orange_peel'], [/chapati flour|\batta\b/, 'whole_wheat_flour'],
    [/water spinach|morning glory|kewra|(turmeric|betel|salam|curry leaf plant) lea|rice paddy|torch ginger|sand ginger|vietnamese (coriander|mint|balm)|rau ram|laksa lea|sweet wheat paste|sweet potato noodle|preserved radish|chrysanthemum|yuzu kosho|kelp noodle/, null]];
  function find(name) { const k = String(name || '').toLowerCase().normalize('NFC'), a = NAMES.find(x => x[0].test(k)); if (a) return a[1] == null ? null : M.idx.get(a[1]) ?? plain(name); return plain(name); }
  function plain(name) { // longest run of words the model knows, preferring the end of the phrase: "finely chopped yellow onion" -> yellow_onion
    const w = key(name).split('_').filter(Boolean); for (let len = Math.min(5, w.length); len; len--) for (let a = w.length - len; a >= 0; a--) { const p = w.slice(a, a + len); for (const f of ONE) { const i = M.idx.get([...p.slice(0, -1), f(p.at(-1))].join('_')); if (i != null && i > 0) return i; } } return null;
  }
  function scores(s, ctx) {
    const { d, n, E, Es, T, Ts, A, Cc, K, H1, H2, g, nw } = M, es = Float32Array.from({ length: d }, (_, j) => E[s * d + j] * Es[s]), mul = (v, W, out) => { const r = new Float32Array(out); for (let i = 0; i < v.length; i++) if (v[i]) for (let j = 0; j < out; j++) r[j] += v[i] * W[i * out + j]; return r; };
    const c = new Float32Array(d); ctx = [...new Set(ctx)].filter(i => i != null && i !== s).slice(0, 16);
    if (ctx.length) { const k = mul(es, K, d), a = ctx.map(i => { let t = 0; for (let j = 0; j < d; j++) t += k[j] * E[i * d + j] * Es[i]; return t + M.cw[i]; }), mx = Math.max(...a), w = a.map(x => Math.exp(x - mx)), sum = w.reduce((x, y) => x + y); ctx.forEach((i, q) => { for (let j = 0; j < d; j++) c[j] += w[q] / sum * E[i * d + j] * Es[i]; }); }
    const h = new Float32Array(3 * d); for (let j = 0; j < d; j++) { h[j] = es[j]; h[d + j] = c[j]; h[2 * d + j] = es[j] * c[j]; }
    const a = mul(es, A, d), b = mul(c, Cc, d), u = mul(h, H1, d); for (let j = 0; j < d; j++) u[j] = .5 * u[j] * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (u[j] + .044715 * u[j] ** 3))); const v = mul(u, H2, d), qv = a.map((x, j) => x + b[j] + v[j]);
    const cs = new Float32Array(n), cr = new Float32Array(n); let tot = 0; for (let i = 0; i < M.ps.length; i++) { if (M.ps[i] === s) { cs[M.pt[i]] = M.pc[i]; tot += M.pc[i]; } if (M.pt[i] === s) cr[M.ps[i]] = M.pc[i]; }
    const mine = new Set(M.tok[s]), z = new Float32Array(n), tx = new Float32Array(n), near = new Float32Array(n);
    for (let i = 0; i < n; i++) { let x = 0; for (const w of M.tok[i]) if (mine.has(w)) x += M.idf(w) ** 2; tx[i] = x / (M.norm[i] * M.norm[s]); }
    // what people used for the dozen ingredients with the most similar names
    const kin = new Map(Array.from(tx, (x, i) => [x, i]).filter(x => x[0] > 0 && x[1] !== s).sort((a, b) => b[0] - a[0]).slice(0, 12).map(([x, i]) => [i, x * x])); for (let i = 0; i < M.ps.length; i++) { const w = kin.get(M.ps[i]); if (w) near[M.pt[i]] += w * M.pc[i]; }
    for (let i = 0; i < n; i++) { let t = 0; for (let j = 0; j < d; j++) t += qv[j] * T[i * d + j]; z[i] = M.scale[0] * t * Ts[i] + M.bias[i] + g[0] * Math.log1p(cs[i] * 4) + g[1] * Math.log1p(cr[i] * 4) + g[2] * tx[i] + g[3] * Math.log((cs[i] + .02) / (tot + 1)) * .5 + nw[0] * Math.log1p(4 * near[i]); }
    for (const i of ctx) z[i] += nw[2]; // it's already in the recipe
    z[s] = -1e9; return { z, cs };
  }
  const pretty = x => x.replace(/_/g, ' ').replace(/\s+/g, ' ');
  const VAGUE = new Set('spice spices seasoning seasonings spice_mix fat cooky cookie food mix mixture topping filling sauce meat vegetable vegetables fruit liquid herb herbs flavoring'.split(' '));
  const FORM = /^(fresh|frozen|diced|chopped|minced|sliced|canned|whole|large|small|nuts?|leaf|leaves|cheese)$/; // the same thing in another form
  function suggest(name, others, { top = 4, floor = .04 } = {}) {
    const s = find(name); if (s == null) return null; const { z, cs } = scores(s, others.map(find)), mx = z.reduce((a, b) => Math.max(a, b)), e = z.map(x => Math.exp(x - mx)), sum = e.reduce((a, b) => a + b), l = Array.from(e, (x, i) => [x / sum, i]).sort((a, b) => b[0] - a[0]).slice(0, 25), out = [], same = [new Set(M.tok[s].filter(w => !FORM.test(w)))];
    for (const [p, i] of l) { if (p < floor || out.length >= top) break; if (VAGUE.has(M.names[i]) || M.names[i] === 'water' && p < .4) continue; const t = new Set(M.tok[i].filter(w => !FORM.test(w))); if (same.some(o => o.size === t.size && [...t].every(w => o.has(w) || o.has(w + 's') || o.has(w.replace(/s$/, ''))))) continue; same.push(t); out.push({ name: pretty(M.names[i]), p, seen: cs[i] }); }
    return { as: pretty(M.names[s]), list: out };
  }
  return { load, suggest, find: x => find(x), scores, get m() { return M; } };
})();
if (typeof module !== 'undefined') module.exports = SM2;
