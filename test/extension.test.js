import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { extract, extractAll, asText } from '../public/extract.js';

const page = (...r) => r.map(x => `<script type="application/ld+json">${JSON.stringify({ '@type': 'Recipe', recipeIngredient: ['1 cup rice', '2 cups water'], recipeInstructions: ['Simmer for 12 minutes.'], ...x })}</script>`).join('');
const file = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('finds every recipe on a page, each once', () => assert.deepEqual(extractAll(page({ name: 'Rice' }, { name: 'Dal' }, { name: 'rice' })).map(x => x.title), ['Rice', 'Dal']));
test('keeps a recipe that has no steps, but only when asked for all of them', () => { const h = page({ name: 'Rice', recipeInstructions: [] }); assert.equal(extractAll(h)[0].steps.length, 0); assert.equal(extract(h), null); });
test('never copies a members-only recipe', () => { const [r] = extractAll(page({ name: 'Rice', isAccessibleForFree: false })); assert.equal(r.members, true); assert.equal(r.ingredients, undefined); });
test('writes a recipe out as text the parser can read', () => assert.match(asText(extractAll(page({ name: 'Rice', recipeYield: '4' }))[0]), /^Rice\nServes 4\nIngredients\n1 cup rice\n2 cups water\nInstructions\n1\. Simmer/));
test('the extension asks for nothing that shows a warning', () => { const m = JSON.parse(file('extension/manifest.json')); assert.deepEqual(m.permissions.sort(), ['activeTab', 'scripting', 'sidePanel', 'storage']); assert.equal(m.host_permissions, undefined); assert.equal(m.content_scripts, undefined); });
test('the install page matches the current extension', () => { const h = file('public/get/index.html'); assert.ok(h.includes(`version ${JSON.parse(file('extension/manifest.json')).version} now`)); assert.ok(!h.includes('{{')); new Function(decodeURIComponent(h.match(/href="javascript:([^"]+)"/)[1])); });
test('the Firefox build has what Mozilla asks for', { skip: !existsSync(new URL('../dist/firefox/manifest.json', import.meta.url)) }, () => { const m = JSON.parse(file('dist/firefox/manifest.json')), c = JSON.parse(file('extension/manifest.json')); assert.equal(m.version, c.version); assert.deepEqual(m.permissions, ['activeTab', 'scripting', 'storage']); assert.equal(m.sidebar_action.default_panel, 'panel.html'); assert.ok(m.browser_specific_settings.gecko.id && !m.browser_specific_settings.gecko.update_url && !m.side_panel); });
