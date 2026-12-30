import test from 'node:test';
import assert from 'node:assert/strict';
import { extract } from '../lib/extract.js';
import { isPrivate, checkUrl, fetchPage } from '../lib/fetch-page.js';
import { rank, ask, places, SITES } from '../lib/search-sites.js';
import recipe from '../api/recipe.js';
import * as f from './fixtures.js';

test('reads a recipe from each shape sites use', () => {
  const g = extract(f.graph); assert.equal(g.title, 'Chicken Piccata & Lemon'); assert.equal(g.site, 'Test & Kitchen'); assert.equal(g.yield, '6'); assert.equal(g.ingredients.length, 7); assert.equal(g.ingredients[1], '½ teaspoon black pepper'); assert.equal(g.steps.length, 4); assert.ok(!/[<>]/.test(g.steps.join()));
  assert.deepEqual(extract(f.sections).steps.filter(x => /:$/.test(x)), ['Chicken:', 'Sauce:']); assert.equal(extract(f.sections).steps.length, 6); assert.equal(extract(f.oneString).steps.length, 4);
  assert.deepEqual(extract(f.sloppy).steps, ['Fry the onion.', 'Add the stock.']); const m = extract(f.micro); assert.equal(m.title, 'Old soup'); assert.deepEqual(m.ingredients, ['1 onion', '2 cups stock']); assert.equal(m.steps.length, 2); assert.equal(extract(f.none), null);
});
test('keeps the headings that split a recipe into parts', () => {
  const ld = { '@type': 'Recipe', name: 'Ramen', recipeIngredient: ['10 g kelp', '6 cups water', '2 tbsp miso', '1 tbsp mirin'], recipeInstructions: [{ '@type': 'HowToSection', name: 'Abbreviated recipe', itemListElement: [{ text: 'Soak, mix, pour.' }] }, { '@type': 'HowToSection', name: 'Dashi', itemListElement: [{ text: 'Soak all the ingredients.' }] }] };
  const card = '<div class="wprm-recipe-ingredients-container"><h3>Ingredients</h3><h4>Dashi</h4><ul><li><span>10 g</span> kelp</li><li>6 cups water</li></ul><h4>Miso tare:</h4><ul><li>2 tbsp miso</li><li>1 tbsp mirin</li></ul></div>', html = c => `<script type="application/ld+json">${JSON.stringify(ld)}</script>${c}`;
  const r = extract(html(card)); assert.deepEqual(r.ingredients, ['Dashi:', '10 g kelp', '6 cups water', 'Miso tare:', '2 tbsp miso', '1 tbsp mirin']); assert.deepEqual(r.steps, ['Dashi:', 'Soak all the ingredients.']);
  assert.equal(extract(html(card.replace('kelp', 'something else'))).ingredients.length, 4);
});
test('reads the numbered notes', () => {
  const ld = JSON.stringify({ '@type': 'Recipe', name: 'Curry', recipeIngredient: ['1 potato *4', '1 onion'], recipeInstructions: ['Cook it all.'] }), page = `<script type="application/ld+json">${ld}</script><div class="wprm-recipe-notes-container"><h3>Notes</h3><div class="wprm-recipe-notes"><span style="display: block;">*4 About 300g.</span><div class="wprm-spacer"></div><span style="display: block;">*5 Waxy ones.</span></div></div><div class="wprm-nutrition-label-container">Calories: 500</div>`;
  assert.deepEqual(extract(page).notes, ['*4 About 300g.', '*5 Waxy ones.']);
});
test('refuses private and odd addresses', async () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '169.254.169.254', '192.168.1.1', '172.20.0.1', '100.64.1.1', '0.0.0.0', '::1', '::ffff:127.0.0.1', 'fe80::1', 'fd00::1', '64:ff9b::7f00:1', '2002:7f00:1::']) assert.ok(isPrivate(ip), ip);
  for (const ip of ['93.184.216.34', '2606:2800:220:1:248:1893:25c8:1946']) assert.ok(!isPrivate(ip), ip);
  for (const u of ['file:///etc/passwd', 'http://127.0.0.1/', 'http://2130706433/', 'http://0x7f.1/', 'http://[::1]/', 'http://localhost/', 'https://a:b@example.com/', 'https://example.com:8080/', 'nope']) assert.equal(checkUrl(u), null, u);
  assert.ok(checkUrl('https://example.com/recipe')); await assert.rejects(fetchPage('http://169.254.169.254/latest'));
});
test('puts the dish asked for above roundups', () => {
  const l = rank('butter chicken', [{ title: '25 Best Chicken Recipes', url: 'a', site: 's', at: 0 }, { title: 'Butter Chicken', url: 'b', site: 's', at: 3 }, { title: 'Lentil Soup', url: 'c', site: 's', at: 0 }, { title: 'Butter Chicken', url: 'b', site: 's', at: 4 }]);
  assert.equal(l[0].url, 'b'); assert.ok(!l.some(x => x.url === 'c')); assert.equal(l.filter(x => x.url === 'b').length, 1);
});
test('leaves members-only recipes alone', () => { assert.deepEqual(extract(f.members), { members: true }); });
test('asks the right sites', () => {
  assert.deepEqual(places('Phở bò'), ['vn']); assert.deepEqual(places('kimchi fried rice'), ['kr']); assert.deepEqual(places('banana bread'), []); assert.equal(ask('banana bread').length, SITES.length);
  const l = ask('chana masala').map(x => x[0]); assert.ok(l.includes('Ministry of Curry') && l.includes('RecipeTin Eats') && !l.includes('Maangchi'));
  const r = rank('laksa', [0, 1, 2, 3].map(i => ({ title: 'Laksa ' + i, url: 'https://a/' + i, site: 'A', at: i })).concat({ title: 'Laksa Substitutes', url: 'https://b/', site: 'B', at: 0 }, { title: 'Laksa', url: 'https://c/photo/laksa', site: 'C', at: 0 })); assert.equal(r.length, 2);
});
test('the function only answers its own pages', async () => {
  const call = async (url, headers = {}) => { let out; await recipe({ method: 'GET', url, headers }, { setHeader() {}, end(b) { out = { code: this.statusCode, ...JSON.parse(b) }; } }); return out; };
  assert.equal((await call('/api/recipe?url=https://example.com', { 'sec-fetch-site': 'cross-site' })).code, 403); assert.equal((await call('/api/recipe?url=http://10.0.0.1/')).error, 'badurl');
});
