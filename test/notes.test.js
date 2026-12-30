import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const load = (file, name) => vm.runInThisContext(readFileSync(new URL(`../public/${file}`, import.meta.url), 'utf8') + `;globalThis.${name} = ${name};`);
load('grid.js', 'RG'); load('parse.js', 'RP');

// a made-up recipe with every kind of footnote I've run into
const text = `Weeknight Noodles
Serves 4
Ingredients
8 oz dried rice noodles (Note 1)
1 lb boneless chicken thighs, sliced¹
3 tbsp soy sauce**
1 tbsp oyster sauce [2]
2 tsp sesame oil – see notes
1 tbsp cornstarch (see note 3)
2 tbsp neutral oil†
4 cloves garlic, minced
1 cup bean sprouts - optional
2 green onions, sliced *
Salt and white pepper, to taste
Instructions
1. Soak the noodles in hot water for 20 minutes (Note 1), then drain.
2. Toss the chicken with the soy sauce, oyster sauce and cornstarch.** Leave for 10 minutes.
*You can marinate it overnight if you have the time.
3. Heat the oil in a wok over high heat. Add the garlic and cook for 30 seconds.
Tip: don't let the garlic burn, it turns bitter fast.
4. Add the chicken and stir-fry for 4 minutes [2].
5. Add the noodles and toss for 2 minutes. Stir in the bean sprouts and sesame oil.
6. Garnish with green onions and serve.*
Notes
1. Any flat rice noodle works. Add 2 cups of water if dry.
* Store for up to 3 days.
`;

test('footnote markers stay out of the grid', () => {
  const r = RP.parse(text), names = r.ingredients.map(x => x.name); assert.equal(r.warn.length, 0); assert.equal(names.length, 11);
  assert.ok(!/[*†¹[\]]|notes?\b/i.test(names.join() + r.steps.map(s => s.full).join()), names.join());
  for (const n of ['dried rice noodles', 'boneless chicken thighs, sliced', 'soy sauce', 'oyster sauce', 'bean sprouts, optional']) assert.ok(names.includes(n), n);
});
test('tips stay with their step', () => {
  const s = RP.parse(text).steps; assert.match(s.find(x => /garlic/i.test(x.full)).full, /bitter fast/); assert.match(s.find(x => x.do === 'toss').full, /overnight/);
});
test('asides and loose amounts', () => {
  const i = l => { const { name, amounts } = RP.ingredient(l); return [name, ...amounts.map(a => `${a.q ?? ''} ${a.u}`.trim())]; };
  assert.deepEqual(i('2 cups rice - Follow the packet. *1'), ['rice', '2 cup']);
  assert.deepEqual(i('1/2 a large packet of curry roux *2'), ['curry roux', '0.5 large packet']);
  assert.deepEqual(i('2 cups water approximately 500 ml'), ['water', '2 cup', '500 ml']);
  assert.deepEqual(i('Pinch of salt and pepper to taste'), ['salt and pepper', 'a pinch']);
  assert.deepEqual(i('1 cup half-and-half'), ['half-and-half', '1 cup']);
});
test('"your preferred protein" is the chicken in the steps', () => {
  const r = RP.parse('Curry\nIngredients\n1 tbsp oil\n9 oz your preferred protein\n1/2 packet curry roux\n2 cups water\nInstructions\n1. Heat the oil in a pot and add the chicken to brown.\n2. Add the water and simmer for 15 minutes.\n3. Turn the heat off, break the curry sauce blocks apart and add to the pot.');
  assert.deepEqual(r.warn, []); const id = n => r.ingredients.find(x => x.name === n).id; assert.ok(r.steps[0].uses.includes(id('your preferred protein'))); assert.ok(r.steps.at(-1).uses.includes(id('curry roux')) && r.steps.at(-1).uses.includes(r.steps.at(-2).id));
});
