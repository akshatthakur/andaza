// Searches recipe sites that offer an open search feed, and ranks what comes back.
import { fetchPage } from './fetch-page.js';
import { decode } from './extract.js';
// name, address, and what it's known for
export const SITES = [
  ["RecipeTin Eats", "https://www.recipetineats.com", "any"],
  ["Budget Bytes", "https://www.budgetbytes.com", "any"],
  ["Cookie and Kate", "https://cookieandkate.com", "any"],
  ["Smitten Kitchen", "https://smittenkitchen.com", "any"],
  ["Once Upon a Chef", "https://www.onceuponachef.com", "any"],
  ["Minimalist Baker", "https://minimalistbaker.com", "any"],
  ["Love and Lemons", "https://www.loveandlemons.com", "west"],
  ["Pinch of Yum", "https://pinchofyum.com", "west"],
  ["Skinnytaste", "https://www.skinnytaste.com", "west"],
  ["Natasha's Kitchen", "https://natashaskitchen.com", "west"],
  ["Sally's Baking Addiction", "https://sallysbakingaddiction.com", "bake"],
  ["The Mediterranean Dish", "https://www.themediterraneandish.com", "med"],
  ["Just One Cookbook", "https://www.justonecookbook.com", "jp"],
  ["Sudachi", "https://sudachirecipes.com", "jp"],
  ["Chopstick Chronicles", "https://www.chopstickchronicles.com", "jp"],
  ["Maangchi", "https://www.maangchi.com", "kr"],
  ["Korean Bapsang", "https://www.koreanbapsang.com", "kr"],
  ["My Korean Kitchen", "https://mykoreankitchen.com", "kr"],
  ["The Woks of Life", "https://thewoksoflife.com", "cn"],
  ["Omnivore's Cookbook", "https://omnivorescookbook.com", "cn"],
  ["Red House Spice", "https://redhousespice.com", "cn"],
  ["China Sichuan Food", "https://www.chinasichuanfood.com", "cn"],
  ["Hot Thai Kitchen", "https://hot-thai-kitchen.com", "th"],
  ["Vicky Pham", "https://vickypham.com", "vn"],
  ["Hungry Huy", "https://www.hungryhuy.com", "vn"],
  ["RunAway Rice", "https://runawayrice.com", "vn"],
  ["Rasa Malaysia", "https://rasamalaysia.com", "sea cn"],
  ["What To Cook Today", "https://whattocooktoday.com", "sea cn"],
  ["Panlasang Pinoy", "https://panlasangpinoy.com", "ph"],
  ["Kawaling Pinoy", "https://www.kawalingpinoy.com", "ph"],
  ["Ministry of Curry", "https://ministryofcurry.com", "in"],
  ["Hebbar's Kitchen", "https://hebbarskitchen.com", "in"],
  ["Piping Pot Curry", "https://pipingpotcurry.com", "in"],
  ["Cook with Manali", "https://www.cookwithmanali.com", "in"],
  ["Whisk Affair", "https://www.whiskaffair.com", "in"]
];
// When a dish clearly belongs somewhere, ask the sites that specialise in it and a few all-rounders. Otherwise ask everyone.
const FROM = {
  jp: /japan|ramen|udon|soba|donburi|\w+don\b|teriyaki|miso|tonkatsu|okonomiyaki|takoyaki|gyoza|onigiri|sushi|tempura|yakisoba|yakitori|sukiyaki|karaage|dashi|chawanmushi|matcha|mochi/,
  kr: /korea|kimchi|bibimbap|bulgogi|japchae|tteok|jjigae|gochujang|gimbap|kimbap|galbi|banchan|samgyetang|bossam/,
  cn: /chinese|sichuan|szechuan|canton|mapo|kung pao|chow mein|lo mein|dan ?dan|dumpling|wonton|bao\b|congee|char siu|dim sum|hot pot|xiao long|scallion pancake|general tso/,
  th: /thai|pad (thai|see|kra)|tom (yum|kha)|massaman|panang|larb|som tum|khao|satay/,
  vn: /vietnam|\bpho\b|banh|bun (cha|bo)|goi cuon|ca kho|thit/,
  sea: /malay|singapore|indones|laksa|rendang|nasi|satay|sambal|char kway|hainan|roti canai/,
  ph: /filipin|pinoy|adobo|sinigang|lumpia|pancit|kare.?kare|lechon|tinola|sisig/,
  in: /indian|\bda+l\b|paneer|masala|biryani|dosa|idli|sambar|curry|tikka|korma|vindaloo|chana|aloo|paratha|naan|roti\b|khichdi|poha|halwa|raita|tandoori|saag|palak|rajma|pakora|samosa/
};
export const places = q => { const s = q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return Object.keys(FROM).filter(k => FROM[k].test(s)); };
export const ask = q => { const p = places(q); return p.length ? SITES.filter(([, , t]) => t === 'any' || t.split(' ').some(x => p.includes(x))) : SITES; };
const words = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[\p{L}\d]+/gu) || [], stem = w => w.length > 4 ? w.replace(/(es|s)$/, '') : w;
export function rank(q, hits) {
  const p = places(q), per = {}, home = new Set(SITES.filter(([, , t]) => t.split(' ').some(x => p.includes(x))).map(x => x[0])), want = [...new Set(words(q).filter(w => !/^(recipe|recipes|the|a|with|and|of)$/.test(w)).map(stem))], seen = new Set();
  return hits.map(h => { const t = words(h.title).map(stem), n = want.filter(w => t.includes(w)).length / Math.max(1, want.length); return { ...h, score: n - t.length * .012 - (h.at || 0) * .03 - (/\b(recipes|ideas|guide|how to|best \d+|\d+ best|bonus|meal plan|round-?up|menu)\b/i.test(h.title) ? .4 : 0) + (home.has(h.site) ? .12 : 0) }; })
    .filter(h => h.score > .25 && !/\/(web-stories|photo|talk|category|tag|videos?|shop|glossary)\//.test(h.url) && !/substitut|how i edit|how to (grow|freeze|store|start|clean|choose)/i.test(h.title) && !seen.has(h.url) && seen.add(h.url)).sort((a, b) => b.score - a.score).filter(h => (per[h.site] = (per[h.site] || 0) + 1) <= 2).slice(0, 12).map(({ title, url, site }) => ({ title, url, site }));
}
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
async function one([site, base], q) {
  const r = await fetchPage(`${base}/wp-json/wp/v2/search?per_page=12&_fields=title,url&search=${encodeURIComponent(q)}`, { accept: 'application/json', ms: 4500 });
  if (r.status !== 200) throw new Error(`${site} ${r.status}`); return JSON.parse(r.text).filter(x => typeof x.url === 'string' && /^https:/.test(x.url) && host(x.url) === host(base)).map((x, at) => ({ title: decode(x.title).trim(), url: x.url, site, at }));
}
export async function search(q) {
  const all = await Promise.allSettled(ask(q).map(s => one(s, q))), ok = all.filter(x => x.status === 'fulfilled');
  all.forEach(x => x.reason && console.warn('search:', x.reason.message)); return ok.length ? rank(q, ok.flatMap(x => x.value)) : null;
}
