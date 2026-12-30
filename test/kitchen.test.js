import test from 'node:test'; import assert from 'node:assert/strict'; import vm from 'node:vm'; import fs from 'node:fs';
const src = f => fs.readFileSync(new URL('../public/' + f, import.meta.url), 'utf8');
const { RG, SW, KT, EX } = vm.runInNewContext(['grid.js', 'swaps.js', 'kitchen.js', 'examples.js'].map(src).join('\n') + '\n;({ RG, SW, KT, EX: RG_EXAMPLES.map(RG.normalise) })', { console });
const dish = (title, steps) => RG.normalise({ title, ingredients: [{ id: 'i1', name: 'thing', amounts: [] }], steps: steps.map((s, i) => ({ id: 's' + i, do: s[0], detail: s[1], full: '', uses: [i ? 's' + (i - 1) : 'i1'] })) });
const over = (a, b, c, d) => a < d && c < b;

test('every swap has a source and every ingredient finds itself', () => {
  for (const x of SW.T) { assert.equal(SW.find(x.id), x, x.id); for (const o of x.opts) assert.ok(SW.SRC[o.src], `${x.id}: ${o.name}`); }
  for (const [n, id] of [['Vietnamese coriander', 'Vietnamese coriander'], ['black cardamom pods', 'black cardamom'], ['fresh mint leaves', 'mint'], ['sweet soy sauce', 'kecap manis'], ['ground white pepper', 'white pepper'], ['chicken stock', 'broth']]) assert.equal(SW.find(n)?.id, id, n);
});
test('the plan keeps one cook, the right order and the burner limit', () => {
  for (const burners of [1, 2, 4]) { const { list } = KT.plan([EX[2], EX[3], EX[4]], { burners });
    list.forEach((a, i) => { for (const b of list.slice(i + 1)) assert.ok(!over(a.start, a.start + a.hands, b.start, b.start + b.hands), `${a.do} and ${b.do}`); for (const n of a.next) { const b = list.find(x => x.k === n); if (b) assert.ok(b.start >= a.end); } assert.ok(a.end <= 0); });
    for (const t of list.filter(x => x.use === 'burner')) assert.ok(list.filter(x => x.use === 'burner' && x.start <= t.start && x.end > t.start).length <= burners); }
});
test('dishes that need different oven temperatures don’t share it', () => {
  const a = dish('Hot', [['bake', '425°F 30 min'], ['serve', '']]), b = dish('Cool', [['bake', '325°F 40 min'], ['serve', '']]), c = dish('Near', [['bake', '400°F 30 min'], ['serve', '']]);
  const bakes = p => p.list.filter(t => t.do === 'bake'), apart = p => { const [x, y] = bakes(p); return !over(x.start, x.end, y.start, y.end); };
  const p = KT.plan([a, b]); assert.ok(apart(p)); assert.ok(p.notes.some(n => n.kind === 'oven')); const q = KT.plan([a, c]); assert.ok(!apart(q)); assert.ok(q.notes.some(n => n.kind === 'share')); assert.ok(!apart(KT.plan([a, b], { ovens: 2 })));
});
test('reads times', () => { for (const [t, m] of [['10-13 min', 13], ['fridge 3-24 hours', 180], ['1 hour 30 minutes', 90], ['half an hour', 30], ['2 min per side', 4], ['overnight', 480], ['until golden', null]]) assert.equal(KT.minutes(t), m, t); });
test('amounts by eye, except what has to be measured', () => {
  const e = (a, n) => RG.amounts({ name: n, amounts: RG.parseAmounts(a) }, 1, 'eye'); assert.equal(e('1 tbsp', 'ginger'), '1 thumb'); assert.equal(e('1 tsp', 'turmeric'), '1 fingertip'); assert.equal(e('1 cup', 'heavy cream'), '1 small mug'); assert.equal(e('2', 'eggs'), '2'); assert.match(e('1 tsp', 'baking powder'), /1 tsp/);
});
test('the pantry knows what’s missing', () => {
  const m = (h, a) => KT.match(KT.DISHES, h, KT.BASICS, SW, RG, a), f = m(['cooked rice', 'eggs', 'scallions', 'tamari']).find(d => d.t === 'Egg fried rice'); assert.equal(f.miss.length, 0);
  assert.deepEqual([...m(['lentils', 'garlic', 'cumin', 'turmeric']).find(d => d.t === 'Dal tadka').miss], ['onion']); assert.notEqual(KT.canon('makrut lime leaves'), 'lime'); assert.notEqual(KT.canon('chicken broth'), 'chicken');
});
test('rescue leaves out what you avoid', () => { const r = KT.rescue('salty', { text: 'chicken curry', others: ['cream'] }, ['dairy']); assert.ok(r.list.every(x => !/dairy/.test(x.tags || ''))); assert.equal(r.drop.length, 1); assert.match(KT.rescue('raw', { text: 'roast chicken' }).p.stop, /165°F/); });
test('the model finds ingredients by the names people use, and admits what it doesn’t know', async () => {
  const { SM2 } = vm.runInNewContext(src('model-data.js') + '\n' + src('model.js') + '\n;({ SM2 })', { atob, console }); const m = await SM2.load(), as = n => { const i = SM2.find(n); return i == null ? null : m.names[i]; };
  for (const [n, v] of [['chives', 'fresh_chive'], ['paneer', 'paneer_cheese'], ['Sichuan peppercorns', 'szechuan_peppercorn'], ['makrut lime leaves', 'kaffir_lime_leaf'], ['finely chopped yellow onion', 'yellow_onion'], ['Vietnamese coriander', null], ['water spinach', null]]) assert.equal(as(n), v, n);
  assert.match(SM2.suggest('mirin', ['soy sauce', 'sake', 'salmon']).list[0].name, /sake|cooking wine/);
});
