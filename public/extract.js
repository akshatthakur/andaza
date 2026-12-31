// Reads the recipe that most recipe pages carry as structured data (schema.org/Recipe).
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', deg: '°', frac12: '½', frac14: '¼', frac34: '¾', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', eacute: 'é', egrave: 'è', ntilde: 'ñ', uuml: 'ü', ouml: 'ö', auml: 'ä', ccedil: 'ç', times: '×', hellip: '…' };
export const decode = s => String(s ?? '').replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) => { if (e[0] !== '#') return NAMED[e] ?? NAMED[e.toLowerCase()] ?? m; const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ''; });
const clean = s => decode(decode(String(s ?? '').replace(/<[^>]*>/g, ' '))).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').replace(/ ([,.;:)])/g, '$1').trim();
const lines = s => decode(String(s)).replace(/<\/(p|li|div|h\d)>|<br\s*\/?>/gi, '\n').split(/\r?\n+/).map(clean).filter(Boolean);
const list = x => x == null ? [] : Array.isArray(x) ? x : [x];
const isA = (x, t) => list(x?.['@type']).some(v => String(v).replace(/^.*[/:]/, '') === t);

// Some sites leave real line breaks inside the quotes, which isn't valid JSON
const escapeBreaks = t => t.replace(/"(?:[^"\\]|\\[\s\S])*"/g, q => q.replace(/[\u0000-\u001f]/g, c => c === '\n' ? '\\n' : ' '));
function blocks(html) {
  const out = []; for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)) {
    const t = m[1].replace(/^\s*(<!--|\/\/<!\[CDATA\[|<!\[CDATA\[)/, '').replace(/(-->|\/\/\]\]>|\]\]>)\s*$/, '').trim();
    const e = escapeBreaks(t); for (const f of [t, e, e.replace(/,\s*([\]}])/g, '$1')]) try { out.push(JSON.parse(f)); break; } catch { /* try the next clean-up */ }
  } return out;
}
function findRecipe(x, depth = 0) {
  if (!x || typeof x !== 'object' || depth > 8) return null; if (!Array.isArray(x) && isA(x, 'Recipe') && (x.recipeIngredient || x.ingredients)) return x;
  for (const v of Object.values(x)) { const r = findRecipe(v, depth + 1); if (r) return r; } return null;
}
// "Marinade" or "For the sauce" above a run of lines. Without it, "mix all the ingredients" means the whole recipe.
const heading = s => { const t = clean(s).replace(/[\s:]+$/, ''); return t && t.length < 55 ? [t + ':'] : []; };
const SHORT = /^(?:abbreviated|short version|quick (?:version|summary)|recipe summary|tl;?dr)\b/i;
// Structured data leaves the ingredient headings out, but the visible recipe card has them
function grouped(html, ing) {
  const at = html.search(/class\s*=\s*["'][^"']*\b(?:wprm-recipe-ingredients-container|tasty-recipes-ingredients(?:-body)?|mv-create-ingredients)\b/); if (at < 0) return ing;
  const out = [], rest = html.slice(at, at + 400000); let n = 0, heads = 0;
  for (const m of rest.matchAll(/<(h[2-6]|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)) { if (n === ing.length) break; if (/^li$/i.test(m[1])) out.push(ing[n++]); else if (!/^(?:recipe )?(?:ingredients?|equipment)\b/i.test(clean(m[2]))) { const h = heading(m[2]); if (h.length) { out.push(h[0]); heads++; } } }
  // only trust it when the first and last lines are the same ones
  const lis = [...rest.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].slice(0, n).map(m => letters(clean(m[1]))); return heads && n === ing.length && ing.every((x, i) => lis[i].includes(letters(x).slice(-12))) ? out : ing;
}
// The numbered notes under the card, for the "*1" and "(Note 2)" in the ingredients
function notes(html) {
  const m = html.match(/<[^>]*class\s*=\s*["'][^"']*\b(?:wprm-recipe-notes|tasty-recipes-notes(?:-body)?|mv-create-notes)\b(?!-)[^>]*>/); if (!m) return [];
  let t = html.slice(m.index + m[0].length, m.index + 20000); const end = t.search(/<[^>]*class\s*=\s*["'][^"']*\b(?:wprm-(?:recipe-)?(?:nutrition|video|author|call-to-action|private-notes)|tasty-recipes-(?:nutrition|other|source|footer)|mv-create-nutrition)|<\/article>/); if (end >= 0) t = t.slice(0, end);
  return lines(t.replace(/<[^>]*$/, '').replace(/<\/span>\s*<span[^>]*display:\s*block/gi, '<br><span ')).filter(x => !/^(?:recipe )?notes?:?$/i.test(x)).slice(0, 40).map(x => x.slice(0, 600));
}
const letters = s => s.toLowerCase().replace(/[^\p{L}]/gu, '');
function steps(x) {
  if (x == null) return []; if (typeof x === 'string') { const l = lines(x); return l.length === 1 && l[0].length > 260 ? l[0].split(/(?<=[a-z)][.!])\s+(?=[A-Z])/) : l; }
  if (Array.isArray(x)) { const full = x.filter(s => !SHORT.test(clean(s?.name))); return (full.length ? full : x).flatMap(steps); }
  if (x.itemListElement) return [...heading(x.name), ...steps(x.itemListElement)];
  const t = clean(x.text || x.description || ''), n = clean(x.name || ''); return t ? [t] : n ? [n] : [];
}
function microdata(html) { // older pages mark up the visible text instead
  const get = p => [...html.matchAll(new RegExp(`<(\\w+)[^>]*itemprop\\s*=\\s*["'][^"']*\\b(?:${p})\\b[^"']*["'][^>]*>([\\s\\S]*?)</\\1>`, 'gi'))].map(m => m[2]);
  const ing = get('recipeIngredient|ingredients').map(clean).filter(Boolean); return ing.length > 1 ? { recipeIngredient: ing, recipeInstructions: get('recipeInstructions'), name: get('name')[0] } : null;
}
// A page can say its recipe is for paying members. If it does, it isn't ours to copy out.
const locked = r => [r.isAccessibleForFree, ...list(r.hasPart).map(p => p?.isAccessibleForFree)].some(v => v === false || /(^|\/)false$/i.test(String(v ?? '')));
export function extract(html) {
  const r = blocks(html).map(b => findRecipe(b)).find(Boolean) || microdata(html); return r ? read(r, html) : null;
}
// Every recipe on the page, each once. One without steps is kept, with none.
export function extractAll(html) {
  const found = [], seen = new Set(), walk = (x, d = 0) => { if (!x || typeof x !== 'object' || d > 8) return; if (!Array.isArray(x) && isA(x, 'Recipe') && (x.recipeIngredient || x.ingredients)) return void found.push(x); Object.values(x).forEach(v => walk(v, d + 1)); };
  blocks(html).forEach(b => walk(b)); if (!found.length) { const m = microdata(html); if (m) found.push(m); }
  return found.map(r => read(r, html, true)).filter(r => { const k = r && (r.title || '').toLowerCase(); return r && !seen.has(k) && seen.add(k); });
}
export const asText = j => [j.title, j.yield && `Serves ${j.yield}`, 'Ingredients', ...j.ingredients, 'Instructions', ...(n => j.steps.map(x => /:$/.test(x) && x.length < 60 ? x : `${++n}. ${x}`))(0), ...(j.notes?.length ? ['Notes', ...j.notes] : [])].filter(Boolean).join('\n');
function read(r, html, loose) {
  if (locked(r)) return loose ? { title: clean(r.name).slice(0, 160), members: true } : { members: true };
  const ingredients = list(r.recipeIngredient || r.ingredients).flatMap(x => typeof x === 'string' ? lines(x) : []).slice(0, 80), st = steps(r.recipeInstructions).slice(0, 60); if (ingredients.length < 2 || !st.length && !loose) return null;
  const y = list(r.recipeYield).map(clean).sort((a, b) => b.length - a.length)[0] || '';
  const site = html.match(/<meta[^>]*property=["']og:site_name["'][^>]*content=["']([^"']+)/i) || html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:site_name["']/i);
  const both = grouped(html, ingredients);
  return { title: clean(r.name || html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || 'Recipe').slice(0, 160), site: site ? clean(site[1]).slice(0, 80) : '', yield: (y.match(/\d+(\s*[-–]\s*\d+)?/) || [''])[0], ingredients: both.map(x => x.slice(0, 300)), steps: st.map(x => x.slice(0, 1500)), notes: notes(html) };
}
