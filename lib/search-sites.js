// Searches recipe sites that offer an open search feed, and ranks what comes back.
import { fetchPage } from './fetch-page.js';
import { decode } from './extract.js';
export const SITES = [['RecipeTin Eats', 'https://www.recipetineats.com'], ['Just One Cookbook', 'https://www.justonecookbook.com'], ['Hot Thai Kitchen', 'https://hot-thai-kitchen.com'], ['The Woks of Life', 'https://thewoksoflife.com'], ['Cookie and Kate', 'https://cookieandkate.com'], ['Budget Bytes', 'https://www.budgetbytes.com']];
const words = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[\p{L}\d]+/gu) || [], stem = w => w.length > 4 ? w.replace(/(es|s)$/, '') : w;
export function rank(q, hits) {
  const want = [...new Set(words(q).filter(w => !/^(recipe|recipes|the|a|with|and|of)$/.test(w)).map(stem))], seen = new Set();
  return hits.map(h => { const t = words(h.title).map(stem), n = want.filter(w => t.includes(w)).length / Math.max(1, want.length); return { ...h, score: n - t.length * .012 - (h.at || 0) * .03 - (/\b(recipes|ideas|guide|how to|best \d+|\d+ best|bonus|meal plan)\b/i.test(h.title) ? .4 : 0) }; })
    .filter(h => h.score > .25 && !seen.has(h.url) && seen.add(h.url)).sort((a, b) => b.score - a.score).slice(0, 10).map(({ title, url, site }) => ({ title, url, site }));
}
async function one([site, base], q) {
  const r = await fetchPage(`${base}/wp-json/wp/v2/search?per_page=6&subtype=post&_fields=title,url&search=${encodeURIComponent(q)}`, { accept: 'application/json', ms: 5000 });
  if (r.status !== 200) throw new Error(`${site} ${r.status}`); return JSON.parse(r.text).filter(x => typeof x.url === 'string' && x.url.startsWith(base + '/')).map((x, at) => ({ title: decode(x.title).trim(), url: x.url, site, at }));
}
export async function search(q) {
  const all = await Promise.allSettled(SITES.map(s => one(s, q))), ok = all.filter(x => x.status === 'fulfilled');
  all.forEach(x => x.reason && console.warn('search:', x.reason.message)); return ok.length ? rank(q, ok.flatMap(x => x.value)) : null;
}
