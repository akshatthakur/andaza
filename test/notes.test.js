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
test('each part keeps to its own ingredients', () => {
  const r = RP.parse(`Miso Ramen
Serves 1
Ingredients
Overnight dashi:
10 g kelp
10 g bonito flakes
6 cups water
Broth:
2 chicken carcasses
4 chicken wings
1/2 onion, quartered
12 cups water
Miso tare:
1/2 cup miso paste
2 tbsp mirin
1 tbsp sake
Instructions
Overnight dashi:
1. Place all ingredients in a large jar, pour in the water and soak overnight.
Broth:
2. Place all ingredients in a large pot and bring to a boil. Simmer for 3 hours, adding the dashi as needed.
Miso tare:
3. Combine all the ingredients in a small pan and simmer for 2 -3 minutes.
4. Divide the tare between bowls and pour over the broth.
`), n = Object.fromEntries(r.ingredients.map(x => [x.id, x.name])), of = i => r.steps[i].uses.map(u => n[u] || u); assert.deepEqual(r.warn, []);
  assert.deepEqual(of(0), ['kelp', 'bonito flakes', 'water']); assert.deepEqual(of(1), ['chicken carcasses', 'chicken wings', 'onion, quartered', 'water']); assert.equal(of(2).length, 2); assert.deepEqual(of(3), ['miso paste', 'mirin', 'sake']);
});
test('titled steps, a slurry and a named marinade', () => {
  const r = RP.parse('Tofu\nIngredients\n1 lb tofu\n1 tbsp oil\n1 cup stock\n2 tsp cornflour\n1/4 cup water\nInstructions\n1. Simmer the tofu – Heat the oil in a wok, add the stock and tofu and simmer for 10 minutes. There should still be plenty of sauce.\n2. Cornflour slurry – Mix the water and cornflour together. This will thicken the sauce.\n3. Thicken – Add the slurry and stir gently.'), last = r.steps.at(-1);
  assert.deepEqual(r.warn, []); assert.equal(last.uses.length, 2); assert.ok(last.uses.every(u => r.steps.some(s => s.id === u)));
  const b = RP.parse('Biryani\nIngredients\nMarinade:\n1/2 cup yoghurt\n2 tsp paprika\nMain:\n1 lb chicken thighs\nInstructions\n1. Mix Marinade in a large pot. Add chicken and coat well. Marinate 20 minutes.\n2. Cook for 30 minutes.'); assert.deepEqual(b.warn, []); assert.equal(b.steps[0].uses.length + (b.steps[1].uses.length === 1 ? 0 : 1), 3);
});
test('an ingredient used twice never breaks the page', () => {
  const r = RP.parse('Broth\nIngredients\n4 chicken wings\n6 cups water\n1 onion\n1 tsp salt\n1/2 cup miso paste\nInstructions\n1. Boil the water in a large pot and poach the wings for 30 seconds.\n2. Place all ingredients in a large pot, pour in the water and simmer for 3 hours.\n3. Stir well to dissolve the miso mixture into the wing broth.'); assert.ok(r.steps.length > 1);
});
test('water for the rice is its own pot', () => {
  const r = RP.parse('Biryani\nIngredients\nMarinade:\n1/2 cup yoghurt\n1/2 cup water\nMain:\n1 lb chicken thighs\nRice:\n2 cups rice\n1 tbsp salt\nInstructions\nMarinade:\n1. Mix marinade in a pot. Add chicken and marinade 20 minutes.\nRice:\n2. Bring 3 litres water to the boil, add salt, then rice. Boil for 4 minutes, drain and set aside.\nMain:\n3. Place pot with chicken onto a stove over medium heat and cook for 5 minutes. Top with the rice and steam for 25 minutes.');
  const n = Object.fromEntries(r.ingredients.map(x => [x.id, x.name])), s = r.steps.find(x => /litres/.test(x.full)); assert.ok(s.uses.every(u => ['rice', 'salt'].includes(n[u]))); assert.deepEqual(r.warn, []);
});
