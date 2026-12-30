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
function steps(x) {
  if (x == null) return []; if (typeof x === 'string') { const l = lines(x); return l.length === 1 && l[0].length > 260 ? l[0].split(/(?<=[a-z)][.!])\s+(?=[A-Z])/) : l; }
  if (Array.isArray(x)) return x.flatMap(steps); if (x.itemListElement) return steps(x.itemListElement);
  const t = clean(x.text || x.description || ''), n = clean(x.name || ''); return t ? [t] : n ? [n] : [];
}
function microdata(html) { // older pages mark up the visible text instead
  const get = p => [...html.matchAll(new RegExp(`<(\\w+)[^>]*itemprop\\s*=\\s*["'][^"']*\\b(?:${p})\\b[^"']*["'][^>]*>([\\s\\S]*?)</\\1>`, 'gi'))].map(m => m[2]);
  const ing = get('recipeIngredient|ingredients').map(clean).filter(Boolean); return ing.length > 1 ? { recipeIngredient: ing, recipeInstructions: get('recipeInstructions'), name: get('name')[0] } : null;
}
// A page can say its recipe is for paying members. If it does, it isn't ours to copy out.
const locked = r => [r.isAccessibleForFree, ...list(r.hasPart).map(p => p?.isAccessibleForFree)].some(v => v === false || /(^|\/)false$/i.test(String(v ?? '')));
export function extract(html) {
  const r = blocks(html).map(b => findRecipe(b)).find(Boolean) || microdata(html); if (!r) return null; if (locked(r)) return { members: true };
  const ingredients = list(r.recipeIngredient || r.ingredients).flatMap(x => typeof x === 'string' ? lines(x) : []).slice(0, 80), st = steps(r.recipeInstructions).slice(0, 60); if (ingredients.length < 2 || !st.length) return null;
  const y = list(r.recipeYield).map(clean).sort((a, b) => b.length - a.length)[0] || '';
  const site = html.match(/<meta[^>]*property=["']og:site_name["'][^>]*content=["']([^"']+)/i) || html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:site_name["']/i);
  return { title: clean(r.name || html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || 'Recipe').slice(0, 160), site: site ? clean(site[1]).slice(0, 80) : '', yield: (y.match(/\d+(\s*[-–]\s*\d+)?/) || [''])[0], ingredients: ingredients.map(x => x.slice(0, 300)), steps: st.map(x => x.slice(0, 1500)) };
}
