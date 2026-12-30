// Worked examples, in the parsed-recipe shape, so they pass through the same code as any other recipe.
const RG_EXAMPLES = (() => {
  const A = s => s.map(([amt, name], i) => ({ id: 'i' + (i + 1), name, amounts: RG.parseAmounts(amt) }));
  const S = s => s.map(([id, d, detail, full, uses]) => ({ id, do: d, detail, full, uses: uses.split(' ').map(u => /^\d/.test(u) ? 'i' + u : u) }));
  const joc = 'Just One Cookbook', rte = 'RecipeTin Eats', htk = 'Hot Thai Kitchen';
  const X = (title, name, url, y, before, ing, steps) => ({ title, source: { name, url }, yield: y, before, ingredients: A(ing), steps: S(steps) });
  return [
    X('Oyakodon', joc, 'https://www.justonecookbook.com/oyakodon/', { q: 2, u: 'servings' }, [], [
      ['1/2 cup', 'dashi'], ['2 tbsp', 'soy sauce'], ['2 tbsp', 'mirin'], ['2 tsp', 'sugar'], ['1/2; 4 oz; 113 g', 'yellow onion, sliced 1/4 inch thick'],
      ['10 oz; 283 g', 'boneless, skinless chicken thighs, in 3/4 to 1 inch pieces'], ['1 tbsp', 'sake'], ['3-4 large', 'eggs, whites lightly cut (two-thirds goes in now, mostly whites)'], ['', 'rest of the eggs, mostly yolks'], ['4 sprigs', 'mitsuba or green onions, chopped'],
      ['2 servings', 'cooked Japanese short-grain rice'], ['', 'shichimi togarashi, optional'], ['', 'sansho pepper, optional']], [
      ['s1', 'mix', 'until sugar dissolves', 'Stir the seasonings together until the sugar is gone.', '1 2 3 4'],
      ['s2', 'marinate', '5 min', 'Toss the chicken in the sake and leave it while you prep.', '6 7'],
      ['s3', 'simmer', 'medium', 'Lay the onion flat in the pan, pour in enough sauce to cover it and bring to a simmer.', 's1 5'],
      ['s4', 'cook', 'medium-low 5 min, flip halfway', 'Spread the chicken over the onion. Cook uncovered until the chicken is done through and the onion is tender.', 's3 s2'],
      ['s5', 'pour in', 'medium, until starting to set', 'With the sauce gently simmering, pour the eggs in a circle, away from the edge. Cover briefly if the whites need longer.', 's4 8'],
      ['s6', 'add', 'medium-low, to your liking', 'Add the remaining egg and the mitsuba, then cook to the doneness you like.', 's5 9 10'],
      ['s7', 'serve', '', 'Spoon over the rice with some of the sauce. Finish with the spices if using.', 's6 11 12 13']]),
    X('Miso salmon', joc, 'https://www.justonecookbook.com/miso-salmon/', { q: 2, u: 'servings' }, ['Start 1 to 2 hours ahead to marinate the salmon', 'Heat the broiler on high, 550°F (290°C), for 5 minutes with the rack about 9 inches (23 cm) from the heat', 'Line a baking sheet with foil, not parchment, and oil it lightly'], [
      ['2 tbsp', 'miso'], ['1 tbsp', 'sake'], ['1 tbsp', 'mirin'], ['1 tbsp', 'soy sauce'], ['1/4 tsp', 'toasted sesame oil'], ['2; 3/4 lb; 340 g', 'skin-on salmon fillets, under 1 inch thick'], ['1/2 tsp', 'toasted sesame seeds, optional'], ['1', 'green onion, chopped, optional']], [
      ['s1', 'mix', '', 'Mix the marinade in a wide bowl or tray.', '1 2 3 4 5'],
      ['s2', 'marinate', 'fridge 1-2 hours', 'Check the salmon for bones, set it skin side up and spoon the marinade over. Cover and chill. Fillets thicker than an inch can go 3 hours, but not overnight.', 's1 6'],
      ['s3', 'broil', '10-13 min, 125-130°F (52-54°C) inside', 'Scrape off the extra marinade, since it burns easily. Broil skin side down without flipping.', 's2'],
      ['s4', 'top', '', 'Scatter over the sesame seeds and green onion.', 's3 7 8']]),
    X('Butter chicken', rte, 'https://www.recipetineats.com/butter-chicken/', { q: 4, u: 'servings' }, ['Start at least 3 hours ahead to marinate the chicken'], [
      ['1/2 cup; 120 ml', 'full-fat plain yogurt'], ['1 tbsp', 'lemon juice'], ['1 tsp', 'turmeric powder'], ['2 tsp', 'garam masala'], ['1/2 tsp', 'chili powder or cayenne pepper'], ['1 tsp', 'ground cumin'], ['1 tbsp', 'fresh ginger, grated'], ['2', 'garlic cloves, crushed'], ['750 g; 1.5 lb', 'chicken thigh fillets, in bite-size pieces'],
      ['2 tbsp; 30 g', 'ghee or butter, or 1 tbsp vegetable oil'], ['', 'marinade left in the bowl'], ['1 cup', 'tomato passata'], ['1 cup', 'heavy cream'], ['1 tbsp', 'sugar'], ['1 1/4 tsp', 'salt'], ['', 'basmati or white rice, cooked'], ['', 'fresh coriander, optional']], [
      ['s1', 'marinate', 'fridge 3-24 hours', 'Combine the marinade with the chicken, cover and refrigerate.', '1 2 3 4 5 6 7 8 9'],
      ['s2', 'sear', 'high 3 min, until opaque', 'Heat the ghee. Lift the chicken out with the marinade that clings to it, keep what is left in the bowl, and cook the chicken. It won’t brown much.', 's1 10'],
      ['s3', 'simmer', 'low 20 min', 'Stir in the rest, including the leftover marinade, and lower the heat. Taste for salt at the end.', 's2 11 12 13 14 15'],
      ['s4', 'serve', '', 'Serve over rice with coriander if using.', 's3 16 17']]),
    X('Beef stroganoff', rte, 'https://www.recipetineats.com/beef-stroganoff/', { q: 4, u: 'servings' }, [], [
      ['600 g; 1.2 lb', 'scotch fillet (boneless rib eye), flattened and cut in 5 mm strips'], ['1/2 tsp', 'cooking salt'], ['1/4 tsp', 'black pepper'], ['2 tbsp', 'vegetable oil, half per batch'],
      ['50 g; 3 tbsp', 'butter'], ['1 large', 'onion, sliced'], ['300 g; 10 oz', 'mushrooms, sliced'], ['2 tbsp', 'flour'], ['2 cups', 'beef broth, preferably low-sodium'], ['2/3 cup', 'sour cream'], ['1 tbsp', 'Dijon mustard'], [';to taste', 'salt and pepper'], ['250-300 g; 8-10 oz', 'pasta or egg noodles, cooked'], ['', 'chives, chopped, optional']], [
      ['s1', 'season', '', 'Season the beef strips.', '1 2 3'],
      ['s2', 'sear', 'high 30 sec per side, 2 batches', 'Sear half the beef at a time, leaving it alone for 30 seconds before turning. Move it to a plate while still pink inside.', 's1 4'],
      ['s3', 'cook', 'medium-high 1 min', 'Lower the heat, melt the butter in the same pan and start the onion.', '5 6'],
      ['s4', 'brown', 'until golden', 'Add the mushrooms. Scrape up the browned bits as they cook.', 's3 7'],
      ['s5', 'stir in', '1 min', 'Stir in the flour and cook it out.', 's4 8'],
      ['s6', 'whisk in', 'half, then the rest', 'Whisk in half the broth until smooth, then the rest.', 's5 9'],
      ['s7', 'simmer', 'medium-low 3-5 min, until like pouring cream', 'Stir in the sour cream and mustard until smooth, bring to a simmer, then lower the heat and let it thicken. Adjust the seasoning.', 's6 10 11 12'],
      ['s8', 'return beef', '1 min', 'Add the beef and its juices, simmer for a minute and take it off the heat right away so it stays tender.', 's7 s2'],
      ['s9', 'serve', '', 'Serve over the noodles, with chives if using.', 's8 13 14']]),
    X('Pad thai', htk, 'https://hot-thai-kitchen.com/best-pad-thai/', { q: 2, u: 'servings' }, ['Start about 1 hour ahead to soak the noodles', 'Cook no more than 2 or 3 servings per wok'], [
      ['35 g; 3 tbsp', 'palm sugar, chopped, tightly packed'], ['3 tbsp; 45 ml', 'water'], ['3-4 tbsp', 'Thai cooking tamarind'], ['2 tbsp', 'fish sauce'], ['4 oz; 115 g', 'dry medium rice noodles'],
      ['3 oz; 85 g', 'pressed tofu, cut small'], ['3 cloves', 'garlic, chopped'], ['1/4 cup', 'shallots, roughly chopped'], ['3 tbsp', 'sweet preserved daikon radish, finely chopped'], ['2 tbsp', 'dried shrimp, roughly chopped'], [';to taste', 'dried chili flakes, optional'], ['', 'a little of the oil, if the wok is dry'],
      ['2', 'eggs'], ['', 'a little more oil'], ['10 medium', 'shrimp, or another protein'], ['3 tbsp; 45 ml', 'vegetable oil, for all the frying'], ['2 1/2 cups; 120 g', 'mung bean sprouts, loosely packed'], ['7-10 stalks; 70 g', 'garlic chives, in 2 inch pieces'], ['1/4 cup', 'roasted peanuts, roughly chopped (half goes in now)'], ['', 'rest of the peanuts'], ['1', 'lime']], [
      ['s1', 'soak', 'room temp water 1 hour', 'Soak the noodles until opaque and fully pliable. Drain, then cut them once with scissors.', '5'],
      ['s2', 'caramelize', 'medium, until darkened', 'Melt the palm sugar in a small pot, stirring until it darkens.', '1'],
      ['s3', 'simmer', 'then heat off', 'Add the liquids right away. The sugar will seize, then dissolve as it sits. Check that it has before you cook.', 's2 2 3 4'],
      ['s4', 'sear', 'high, until just cooked', 'Coat a hot wok with oil, sear the shrimp and set them aside.', '15 16'],
      ['s5', 'sauté', 'medium, until garlic is golden', 'In the same wok, cook until the garlic turns golden and the shallots wilt.', '6 7 8 9 10 11 12'],
      ['s6', 'toss', 'high, until sauce is absorbed', 'Add the noodles and sauce. Taste a noodle, and if it is still firm add a splash of water and keep tossing.', 's3 s1 s5'],
      ['s7', 'set egg', '30 sec', 'Push the noodles aside, oil the gap, add the eggs and break the yolks. Lay the noodles on top, wait, then flip and toss.', 's6 13 14'],
      ['s8', 'toss', 'heat off', 'Return the shrimp and juices, add the vegetables and nuts, turn off the heat and toss until the sprouts just wilt.', 's7 s4 17 18 19'],
      ['s9', 'top', '', 'Plate right away, scatter over the peanuts and squeeze on the lime.', 's8 20 21']]),
    X('Pad kra pao', htk, 'https://hot-thai-kitchen.com/holy-basil-stir-fry/', { q: 2, u: 'servings' }, [], [
      ['5-10', 'Thai chilies'], ['5 cloves', 'garlic'], ['1', 'spur chili or other mild red pepper, chopped'], ['', 'vegetable oil, as needed'], ['300 g', 'chicken, coarsely ground'],
      ['1 tbsp', 'oyster sauce'], ['1 tbsp', 'soy sauce'], ['2 tsp', 'fish sauce'], ['1 1/2 tsp', 'black soy sauce'], ['2 tbsp', 'water'], ['1 1/2 tsp', 'sugar'], ['1/2 small', 'onion, diced'], ['1/2 cup', 'long beans, in short pieces'], ['1 1/2 cups', 'holy basil leaves, loosely packed'],
      ['2-3', 'eggs, 1 per person'], [';about 1 cm deep', 'vegetable oil'], ['', 'jasmine rice, cooked'], ['', 'prik nam pla, optional']], [
      ['s1', 'pound', 'to a fine paste', 'Pound the Thai chilies in a mortar.', '1'],
      ['s2', 'pound', 'to a rough paste', 'Add the garlic and mild chili and keep pounding.', 's1 2 3'],
      ['s3', 'mix', 'until sugar dissolves', 'Stir the sauce together.', '6 7 8 9 10 11'],
      ['s4', 'sauté', 'medium-high, until garlic is golden', 'Cook the paste in a little oil.', 's2 4'],
      ['s5', 'toss', 'until broken up', 'Add the chicken and toss until there are no big clumps.', 's4 5'],
      ['s6', 'toss', 'until nearly cooked', 'Add the sauce and keep tossing.', 's5 s3'],
      ['s7', 'toss', 'until chicken is cooked', 'Add the onion and beans and toss until the chicken is cooked through.', 's6 12 13'],
      ['s8', 'stir in', 'heat off', 'Take the pan off the heat, stir in the basil and adjust the seasoning.', 's7 14'],
      ['s9', 'fry', 'medium-high, until edges brown', 'Get the oil very hot in a small pan, crack in the egg and fry until the edges are browned and bubbly.', '15 16'],
      ['s10', 'serve', '', 'Serve the stir-fry over rice with the egg on top.', 's8 s9 17 18']])
  ];
})();
if (typeof module !== 'undefined') module.exports = RG_EXAMPLES;
