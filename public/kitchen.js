// The logic behind by eye, rescue, timeline and pantry. No DOM, so it can be tested on its own.
const KT = (() => {
  const low = s => String(s || '').toLowerCase().normalize('NFC');

  /* ---------- by eye ---------- */
  // Hands differ, so these are rough. Hand sizes: Mississippi State and University of Georgia Extension. The mug and espresso cup are estimates.
  const ML = { tsp: 5, tbsp: 15, cup: 240, 'fl oz': 30, pint: 475, quart: 950, gallon: 3785, ml: 1, l: 1000 }, GR = { oz: 28.35, lb: 453.59, g: 1, kg: 1000 };
  const LIQUID = /\b(oil|water|vinegar|broth|stock|wine|sake|mirin|juice|sauce|milk|cream|dashi|beer|syrup|extract|passata|ponzu|sherry|vermouth)\b/, NOTLIQ = /sour cream|cream cheese|cream of tartar|powder|coconut cream|cranberry sauce/;
  const MEAT = /\b(chicken|beef|pork|lamb|steak|salmon|fish|cod|tuna|turkey|duck|veal|fillet|mince|brisket|tofu|paneer|shrimp|prawn|tilapia|halibut|trout)\b/, MEATNOT = /broth|stock|sauce|bouillon|powder|paste/;
  const MEASURE = /yeast|baking (soda|powder)|gelatin|agar|curing|pink salt|xanthan|\bflour\b|cream of tartar/;
  const half = x => x < .75 ? .5 : Math.round(x * 2) / 2, n2 = x => { const w = Math.floor(x + .01), f = x - w > .2; return (w || '') + (f ? '½' : '') || '½'; };
  const some = (x, one, many) => { x = half(x); return x === .5 ? `half ${/^[aeiou]/.test(one) ? 'an' : 'a'} ${one}` : x === 1 ? `1 ${one}` : `${n2(x)} ${many}`; };
  function vol(ml, name) {
    if (LIQUID.test(name) && !NOTLIQ.test(name)) {
      if (ml < 1.7) return 'a few drops'; if (ml < 4) return 'half a bottle cap'; if (ml <= 37) return some(ml / 5, 'bottle cap', 'bottle caps');
      if (ml < 95) return some(ml / 60, 'espresso cup', 'espresso cups'); return some(ml / 240, 'small mug', 'small mugs');
    }
    if (ml < .9) return 'a pinch'; if (ml < 1.9) return 'a big pinch'; if (ml < 3.6) return 'half a fingertip'; if (ml < 12) return some(ml / 5, 'fingertip', 'fingertips');
    if (ml < 75) return some(ml / 15, 'thumb', 'thumbs'); if (ml < 180) return some(ml / 120, 'cupped hand', 'cupped hands'); return some(ml / 240, 'fist', 'fists');
  }
  // What to show in place of an amount, or null to leave the amount alone
  function eye(it, k, G) {
    const name = low(it.name), list = (it.amounts || []).filter(a => a.q); if (!list.length || MEASURE.test(name)) return null;
    const cnt = list.find(a => G.sys(a.u) === 'n'); if (cnt) return null; // two eggs is already by eye
    const v = list.find(a => ML[a.u]), w = list.find(a => GR[a.u]), top = a => (a.q2 ? (a.q + a.q2) / 2 : a.q) * k;
    if (MEAT.test(name) && !MEATNOT.test(name) && w) return some(top(w) * GR[w.u] / 85, 'palm', 'palms');
    if (v) return vol(top(v) * ML[v.u], name);
    if (w) { const c = G.derive({ q: top(w), u: 'g' === w.u ? 'g' : w.u }, it.name), g = top(w) * GR[w.u], d = G.density(it.name); if (typeof d === 'number' && d) return vol(g / d * 240, name); if (d === 'liquid') return vol(g, name); }
    return null;
  }
  const HANDS = [['a pinch', 'about ⅛ tsp', 'what two fingers pick up', 9], ['a fingertip', '1 tsp', 'tip to first joint', 15], ['a bottle cap', '1 tsp of liquid', 'a plastic water bottle cap', 15], ['a thumb', '1 tbsp', 'the whole thumb', 22], ['an espresso cup', '¼ cup, 60 mL', 'filled near the top', 35], ['a palm', '3 oz, 85 g of meat or fish', 'flat, without the fingers', 39], ['a cupped hand', '½ cup', 'one hand, not heaped', 44], ['a fist', '1 cup', 'closed, all of it', 55]];
  const COINS = [['½ tsp', 'a dime'], ['1 tsp', 'a penny'], ['½ tbsp', 'a nickel'], ['1 tbsp', 'a quarter']];
  // first thing, second thing, how much of the second for one of the first, unit, note
  const RATIOS = [
    ['jasmine rice', 'water', 1.25, 'cup', 'Rinsed, in a covered pot. By eye, the water comes up to about the first knuckle above the rice.', /jasmine|thai|rice/], ['basmati rice', 'water', 1.5, 'cup', 'Rinsed and soaked for 20 minutes.', /basmati|biryani|curry|masala|butter chicken/], ['Japanese short-grain rice', 'water', 1.1, 'cup', 'Rinsed until the water is nearly clear.', /japanese|short-grain|sushi|donburi|oyakodon/],
    ['red or yellow dal', 'water', 3, 'cup', 'For a pourable dal. Add hot water if it thickens as it sits.', /dal|lentil/], ['rice, for congee', 'water', 8, 'cup', 'Up to 10 for something you can drink.', /congee|porridge/], ['atta, for roti', 'water', .5, 'cup', 'Add it slowly. Older flour takes more.', /roti|atta|paratha/],
    ['oil, for dressing', 'vinegar or citrus', 1 / 3, 'tbsp', 'Go to half if you like it sharp.', /salad|dressing|vinaigrette/], ['soy sauce, for teriyaki', 'mirin', 1, 'tbsp', 'And the same again of sake, plus sugar to taste.', /teriyaki|soy sauce/], ['water, for a thickener', 'cornstarch', 1 / 2, 'tbsp', 'Stir it again just before it goes in. A tbsp of cornstarch thickens about a cup of liquid.', /cornstarch|stir|sauce/], ['pasta water', 'salt', 2, 'L', 'Teaspoons of table salt for each litre, or a tablespoon of flaky salt.', /pasta|noodle|spaghetti|fettuccine/], ['fish sauce, for nuoc cham', 'lime juice', 1, 'tbsp', 'Then the same of sugar, and three or four times as much water.', /vietnam|fish sauce|nuoc|noodle/], ['oats', 'water or milk', 2, 'cup', 'Less if you like them thick.', /oat/]
  ];
  // name, how to tell, a temperature where safety depends on it, what in a recipe brings it up
  const DONE = [
    ['Onions', 'Translucent when you can see the pan through them, golden when the edges catch, brown when they’ve shrunk to a third and smell sweet.', '', /(?<!green |spring )onion|shallot/], ['Garlic', 'Stop when it smells nutty and is barely gold. Brown garlic turns bitter.', '', /garlic/],
    ['Whole spices', 'They sizzle straight away, swell or pop, and you can smell them across the kitchen. Mustard seeds stop popping.', '', /cumin seed|mustard seed|whole spice|cardamom pod|clove(?!s?,|s? of| garlic)|star anise/], ['A masala', 'The oil separates and shows at the edges, and the raw smell of ginger and garlic is gone.', '', /masala|curry|ginger.*garlic|garam/],
    ['Hot oil', 'It shimmers and moves like water. A wooden chopstick gives off steady small bubbles when it’s ready to fry.', '', /\boil\b|\bfry\b|sear/], ['Chicken and other poultry', 'You can’t tell from the colour, so check the thickest part.', '165°F (74°C)', /chicken|turkey|duck|poultry/], ['Ground beef, pork or lamb', 'It can look brown before it’s safe.', '160°F (71°C)', /(ground|minced?) (beef|pork|lamb|veal|meat)|mince\b|meatball|burger|sausage/], ['Beef, pork or lamb, whole cuts', 'It springs back when you press it. Rest it for 3 minutes.', '145°F (63°C)', /steak|(?<!ground |minced? )(beef|pork|lamb)(?! (broth|stock|mince))|\broast\b|\bchops?\b/],
    ['Fish', 'It turns opaque and comes apart with a fork.', '145°F (63°C)', /salmon|cod|fish(?! sauce)|tuna|tilapia|halibut|trout/], ['Shrimp', 'Pearly and opaque, curled into a C. An O is overdone.', '', /shrimp|prawn/], ['Eggs', 'Safe when the yolk and white are both firm. Runny is a choice, and not a good one for small kids, older people or anyone pregnant.', '160°F (71°C) for egg dishes', /\beggs?\b(?! noodle)/],
    ['Rice', 'The surface has small craters and the bubbling has gone quiet. Then leave it for 10 minutes with the lid on.', '', /\brice\b(?! (vinegar|wine|noodle|flour))/], ['Noodles and pasta', 'Bite one. There’s a thin pale line in the middle a minute before it’s done, which is when it goes into a sauce.', '', /noodle|pasta|spaghetti|udon|ramen|fettuccine|linguine/], ['Dal and beans', 'One squashes flat between two fingers with no grit in the middle.', '', /lentil|\bdal\b|chickpea|(?<!long |green |soy )beans?\b(?! (sauce|paste|sprout))/], ['Braised meat', 'A fork goes in and twists without a fight. If it’s tough, it needs longer, not less.', '', /brais|stew|short rib|brisket|shank/],
    ['A reduced sauce', 'It coats a spoon, and a line drawn through it with your finger stays put.', '', /simmer|reduce|cream/], ['Cakes and quick breads', 'The middle springs back, the edges pull away from the tin and a skewer comes out with crumbs but no batter.', '', /cake|muffin|banana bread|loaf/], ['Bread', 'It’s well browned and sounds hollow when you knock on the bottom.', '', /bread|dough|yeast/], ['Leafy greens', 'Bright green and just collapsed. Olive green is too far.', '', /spinach|bok choy|kale|greens|chard/]
  ];
  const doneFor = R => { const t = low([R.title, ...R.items.map(i => i.name), ...R.steps.map(s => `${s.do} ${s.full}`)].join(' | ')); return DONE.filter(d => d[3].test(t)); };
  const ratiosFor = R => { const t = low([R.title, ...R.items.map(i => i.name)].join(' | ')); return RATIOS.filter(r => r[5].test(t)); };

  /* ---------- rescue ---------- */
  const RS_SRC = {
    sf: ["America's Test Kitchen, seasoning fixes", 'https://www.americastestkitchen.com/lessons/articles/2287-seasoning-fixes'], fx: ["America's Test Kitchen, how to fix it", 'https://www.americastestkitchen.com/articles/5816-is-your-dish-too-salty-sweet-sour-spicy-heres-how-to-fix-it'],
    hp: ['HuffPost and Food52', 'https://www.huffpost.com/entry/how-to-save-an-overly-sal_b_5195848/amp'], el: ['Experience Life', 'https://experiencelife.lifetime.life/article/5-meal-fixes-to-save-your-recipe/'], th: ['Taste of Home', 'https://www.tasteofhome.com/collection/common-cooking-mistakes-and-how-to-fix-them/'], sr: ['Simply Recipes', 'https://www.aol.com/articles/asked-3-chefs-fix-over-180100024.html'],
    fs: ['USDA food safety', 'https://www.fsis.usda.gov/sites/default/files/media_file/2021-04/FSF-Brochure-NOV2019.pdf'], fg: ['FoodSafety.gov', 'https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures'], lo: ['USDA, leftovers', 'https://www.govinfo.gov/content/pkg/GOVPUB-A110-PURL-gpo26772/pdf/GOVPUB-A110-PURL-gpo26772.pdf'], me: ['kitchen sense, not from a published list', '']
  };
  // f(what, how, source, { on: kinds of dish it suits, off: kinds it doesn't, has: ingredient that makes it easy, tags: what it adds, w: how much it helps 1-3 })
  const f = (t, how, src, x = {}) => ({ t, how, src, w: 2, ...x });
  const wet = 'soup curry braise sauce', RES = [
    { id: 'salty', t: 'too salty', no: 'A potato won’t pull the salt out. It soaks up salty liquid and leaves the rest just as salty.', noSrc: 'th', stop: 'If it’s still too salty when you’ve doubled the volume, make a second batch with no salt and mix the two.', fixes: [
      f('Add more unsalted liquid', 'Water, unsalted stock or tomatoes, a splash at a time. Simmer for a minute before you taste.', 'hp', { on: wet, off: 'fry bake', w: 3 }), f('Add coconut milk or cream', 'It dilutes and softens at once.', 'hp', { on: 'curry soup', has: /coconut (milk|cream)|\bcream\b/, tags: 'dairy', w: 3 }), f('Add more of everything else', 'More vegetables, noodles, beans or meat, all unsalted.', 'th', { on: 'fry soup braise rice', w: 3 }),
      f('Squeeze in something sour', 'Lemon, lime or vinegar, half a teaspoon at a time. It hides the salt but doesn’t remove it.', 'el', { has: /lemon|lime|vinegar|tamarind/, off: 'bake' }), f('Add a bit of sugar', 'A quarter teaspoon at a time.', 'hp', { on: 'curry sauce fry', has: /sugar|honey|mirin/, w: 1 }), f('Serve it with something plain', 'Unsalted rice, bread or noodles on the side.', 'sr', { on: 'fry curry braise', has: /\brice\b|noodle|naan|bread/ }), f('Rinse it and start the sauce again', 'For meat, vegetables or noodles that haven’t been mixed into a sauce yet.', 'me', { on: 'fry', off: 'soup curry bake', w: 1 })] },
    { id: 'spicy', t: 'too spicy', no: 'Water spreads the heat around your mouth. Have yogurt, milk or rice with it.', noSrc: 'me', stop: '', fixes: [
      f('Stir in something fatty', 'Yogurt, cream, sour cream, butter or cheese. Take it off the boil first so it doesn’t split.', 'sf', { on: 'curry soup sauce braise', has: /yogurt|cream|butter|ghee|cheese/, tags: 'dairy', w: 3 }), f('Add coconut milk', 'A quarter cup at a time.', 'hp', { on: 'curry soup', has: /coconut/, w: 3 }), f('Add a little sweetness', 'Sugar, honey or jaggery, half a teaspoon at a time.', 'sf', { has: /sugar|honey|mirin|jaggery|palm sugar/, on: 'curry fry sauce' }), f('Make more of it', 'More of everything except the chili. It’s the only fix that takes heat out of each bite.', 'th', { w: 3, off: 'bake' }), f('Take the chilies out', 'Fish out any whole ones and the seeds. The longer they sit, the hotter it gets.', 'me', { has: /chil[ie]/, on: 'curry soup fry' }), f('Add nut butter', 'A spoonful of peanut or cashew butter in a curry or noodle sauce.', 'me', { on: 'curry fry', has: /peanut|cashew/, tags: 'nuts' })] },
    { id: 'sour', t: 'too sour', no: '', stop: '', fixes: [f('Add a sweetener', 'Sugar, honey or maple syrup, half a teaspoon at a time.', 'sf', { has: /sugar|honey|mirin|maple/, w: 3 }), f('Add something fatty', 'Butter, cream or olive oil rounds it off.', 'sf', { has: /butter|cream|oil|ghee|coconut/, tags: 'dairy', off: 'bake' }), f('Try a pinch of baking soda', 'An eighth of a teaspoon for a pot of tomato sauce. It fizzes, so stir. More than that tastes soapy.', 'me', { on: 'sauce soup curry', has: /tomato|passata/, off: 'bake fry' }), f('Dilute it', 'More stock, coconut milk or tomatoes, then check the salt.', 'hp', { on: wet, off: 'fry bake' })] },
    { id: 'sweet', t: 'too sweet', no: 'More salt can make it taste sweeter, like salted caramel. Try acid first.', noSrc: 'me', stop: '', fixes: [f('Add acid', 'Lemon, lime or vinegar, half a teaspoon at a time.', 'th', { has: /lemon|lime|vinegar|tamarind/, w: 3 }), f('Add heat', 'Chili flakes, fresh chili or black pepper.', 'me', { on: 'fry curry sauce', has: /chil[ie]|pepper/ }), f('Add something savoury', 'Soy sauce, fish sauce or miso, a few drops at a time.', 'me', { on: 'fry sauce', has: /soy sauce|fish sauce|miso/, tags: 'soy' }), f('Dilute it', 'More unsweetened liquid or vegetables.', 'th', { on: wet })] },
    { id: 'bitter', t: 'too bitter', no: '', stop: 'If it’s bitter because something burned, seasoning won’t fix it. See burnt.', fixes: [f('Add salt', 'A pinch at a time. It hides bitterness better than sugar does.', 'el', { w: 3 }), f('Add lemon or vinegar', 'A few drops.', 'fx', { has: /lemon|lime|vinegar/ }), f('Add a little sugar or fat', 'Good with fenugreek, bitter greens and dark spice mixes.', 'me', { on: 'curry sauce', has: /sugar|cream|butter|ghee/, w: 1 })] },
    { id: 'bland', t: 'bland', no: '', stop: '', fixes: [f('Salt first', 'A pinch, stir, wait a moment, taste. Most bland food is just undersalted.', 'me', { w: 3 }), f('Then acid', 'Lemon, lime or vinegar at the very end.', 'me', { has: /lemon|lime|vinegar|tamarind|amchur/, w: 3 }), f('Add something savoury', 'Soy sauce, fish sauce, miso, parmesan or a dab of tomato paste cooked in oil.', 'me', { has: /soy sauce|fish sauce|miso|parmesan|tomato paste|oyster sauce/ }), f('Bloom spices and pour them over', 'Heat ghee or oil, add cumin or mustard seeds and chili, and pour it on while it sizzles.', 'me', { on: 'curry soup', has: /cumin|mustard seed|garam|turmeric/, w: 3 }), f('Cook it down', 'Simmer with the lid off. Taste as it goes, since salt gets stronger too.', 'fx', { on: wet, off: 'bake fry' }), f('Finish with herbs', 'Cilantro, basil, green onion or mint, off the heat.', 'me', { has: /cilantro|coriander|basil|green onion|mint|parsley|dill/, w: 1 })] },
    { id: 'thin', t: 'too thin', no: 'Don’t shake dry flour or cornstarch into a hot pot. It goes straight to lumps.', noSrc: 'me', stop: '', fixes: [f('Simmer it with the lid off', 'It can take 10 minutes or more. Take out anything that might overcook.', 'me', { on: wet, w: 3 }), f('Stir in cornstarch and cold water', '1 tbsp cornstarch in 2 tbsp cold water thickens about a cup. Boil for a minute.', 'me', { on: 'sauce fry soup', has: /corn ?starch|potato starch/, w: 3 }), f('Mash or blend some of it', 'Beans, lentils, potatoes or onions, stirred back in.', 'me', { on: 'curry soup braise', has: /lentil|dal|bean|chickpea|potato|onion/, w: 3 }), f('Add ground nuts', 'Cashew or almond paste, for a korma or a makhani.', 'me', { on: 'curry', has: /cashew|almond/, tags: 'nuts' }), f('Rub butter into flour', 'Equal parts, a teaspoon at a time, then simmer for a few minutes.', 'me', { on: 'braise soup sauce', has: /butter.*|flour/, tags: 'dairy gluten' })] },
    { id: 'thick', t: 'too thick', no: '', stop: '', fixes: [f('Add hot liquid', 'Stock, water or milk, a splash at a time, then check the salt. Cold liquid can seize a cheese sauce.', 'me', { w: 3, off: 'bake' }), f('Use the pasta or noodle water', 'It loosens without thinning the taste.', 'me', { on: 'sauce', has: /pasta|noodle|spaghetti|fettuccine/, w: 3 })] },
    { id: 'split', t: 'split or curdled', no: '', stop: 'It’s safe to eat if everything in it was fresh. It just looks rough.', fixes: [f('Take it off the heat and whisk in cold cream', 'A few tablespoons, whisking hard.', 'me', { on: 'sauce curry soup', has: /cream/, tags: 'dairy', w: 3 }), f('Blend it', 'A stick blender brings most cream and coconut sauces back.', 'me', { on: 'curry sauce soup', w: 3 }), f('Start with a spoon of water', 'For hollandaise or mayonnaise: a fresh yolk or a spoon of warm water in a clean bowl, and whisk the split sauce in slowly.', 'me', { on: 'sauce', has: /mayo|hollandaise|egg yolk/, tags: 'egg' }), f('Temper the yogurt next time', 'Mix a spoon of the hot sauce into the yogurt first, keep it below a boil and add a little flour or besan.', 'me', { on: 'curry', has: /yogurt/, w: 1 })] },
    { id: 'burnt', t: 'burnt on the bottom', no: 'Don’t scrape the bottom or stir it. That mixes the burnt taste in.', noSrc: 'me', stop: 'Taste it from the top. If the smoke is all the way through, it won’t cook out, so start again.', fixes: [f('Change pots without scraping', 'Pour the top into a clean pot and leave the bottom layer behind.', 'me', { on: 'curry soup braise sauce rice', w: 3 }), f('Lay bread on top', 'For rice. Cover it for 5 minutes with the heat off, then throw the bread away.', 'me', { on: 'rice', w: 3 }), f('Cover a faint smoky taste', 'A little cream, coconut milk or lemon.', 'me', { on: 'curry soup', has: /cream|coconut|lemon|lime/, w: 1 }), f('Throw out burnt garlic or spices', 'Wipe the pan and start that step again. It takes two minutes and nothing hides it later.', 'me', { on: 'fry curry', has: /garlic|cumin|spice|chil[ie]/, w: 3 }), f('Cut the burnt part off', 'For baking: shave the bottom with a grater.', 'me', { on: 'bake', w: 3 })] },
    { id: 'greasy', t: 'too greasy', no: '', stop: '', fixes: [f('Skim it', 'Tilt the pot and spoon from the low side.', 'me', { on: wet, w: 3 }), f('Chill it', 'The fat sets on top and lifts off. Good if you have a few hours.', 'me', { on: 'soup braise', w: 2 }), f('Add acid', 'Lemon or vinegar cuts through what’s left.', 'me', { has: /lemon|lime|vinegar/ }), f('Drain it on a rack', 'Paper towel makes the bottom go soft.', 'me', { on: 'fry' })] },
    { id: 'rice', t: 'rice went wrong', no: '', stop: '', fixes: [f('Hard in the middle', 'Sprinkle over 2 tbsp of hot water per cup, cover tightly, lowest heat for 5 minutes, then rest for 5.', 'me', { on: 'rice', w: 3 }), f('Wet or mushy', 'Spread it on a tray and put it in the fridge uncovered. It makes good fried rice.', 'me', { on: 'rice', w: 3 }), f('Too far gone', 'Add 5 or 6 cups of stock per cup of rice and cook it down into congee.', 'me', { on: 'rice', w: 2 }), f('Sticky and clumped', 'Leave it covered off the heat for 10 minutes, then fluff it with a fork.', 'me', { on: 'rice' })] },
    { id: 'tough', t: 'meat is tough', no: '', stop: '', fixes: [f('Keep braising', 'Shoulder, shank and short rib go tough before they go tender. Give it another 30 minutes, covered, with enough liquid.', 'me', { on: 'braise curry soup', w: 3 }), f('Slice it thin, across the grain', 'Then put it back in the warm sauce just before serving.', 'me', { on: 'fry', w: 3 }), f('Shred it', 'Dry chicken breast is fine again once it’s shredded into its sauce with some butter or stock.', 'me', { has: /chicken|turkey/, w: 2 })] },
    { id: 'raw', t: 'still raw inside', no: 'Colour can’t tell you if it’s safe. Use a thermometer in the thickest part.', noSrc: 'fs', stop: 'Don’t eat chicken under 165°F (74°C), ground meat under 160°F (71°C) or fish under 145°F (63°C). If it was served pink and then left out for 2 hours, throw it out.', stopSrc: 'fg', fixes: [f('Slice it and finish it in the pan', 'Cut it thinner, then simmer it in the sauce or a splash of water with a lid on.', 'me', { on: 'fry curry braise', w: 3 }), f('Finish it in the oven', '350°F (175°C), loosely covered, checking every 5 minutes.', 'me', { on: 'bake fry', w: 3 }), f('Tent it with foil', 'For baking that’s brown outside and wet inside. Drop the oven by 25°F (15°C) and give it 10 more minutes.', 'me', { on: 'bake', w: 3 })] },
    { id: 'lumpy', t: 'lumpy', no: '', stop: '', fixes: [f('Push it through a sieve', 'It works on any sauce, custard or gravy.', 'me', { on: 'sauce soup', w: 3 }), f('Blend it', 'Leave the lid vented if it’s hot.', 'me', { on: wet, w: 3 }), f('Leave the lumps', 'For pancake and muffin batter. Beating them out makes it tough.', 'me', { on: 'bake', w: 3 })] },
    { id: 'soggy', t: 'soggy, not crisp', no: '', stop: '', fixes: [f('Fry it a second time', 'Two minutes in hotter oil, about 375°F (190°C).', 'me', { on: 'fry', w: 3 }), f('Hot oven, on a rack', '425°F (220°C) for 5 to 8 minutes.', 'me', { on: 'fry bake', w: 3 }), f('Cook less at once', 'A full pan steams. Take half out and let the pan heat up again.', 'me', { on: 'fry', w: 3 })] },
    { id: 'dough', t: 'dough is off', no: '', stop: 'If it hasn’t moved after 2 hours somewhere warm, the yeast is dead. Dissolve new yeast in warm water and knead it in.', fixes: [f('Too sticky', 'Wait 15 minutes first, since flour keeps drinking. Then add flour by the tablespoon.', 'me', { on: 'bake', w: 3 }), f('Too dry', 'Wet your hands and knead. Repeat until it comes together.', 'me', { on: 'bake', w: 3 }), f('Shrinks back', 'Cover it and leave it for 10 minutes.', 'me', { on: 'bake', w: 2 }), f('Won’t rise', 'Put it in the oven with only the light on and a bowl of hot water.', 'me', { on: 'bake', has: /yeast/, w: 3 })] },
    { id: 'left', t: 'it was left out', no: 'You can’t smell or taste the bacteria that make you sick, and reheating doesn’t make it safe again.', noSrc: 'me', stop: 'Throw out meat, fish, eggs, dairy, cooked rice and anything cooked that’s been out for more than 2 hours, or 1 hour above 90°F (32°C).', stopSrc: 'lo', only: true, fixes: [f('Under 2 hours', 'Put it in the fridge now, in shallow containers so it cools quickly.', 'fs', { w: 3 }), f('Not sure how long', 'Treat it as too long.', 'me', { w: 3 })] }
  ];
  function kinds(t) { // what kind of dish this is, from its name, ingredients and steps
    t = low(t); const o = new Set(), a = (r, k) => r.test(t) && o.add(k);
    a(/soup|pho\b|ramen|chowder|stew|jjigae|laksa|congee|tom (yum|kha)|\bdal\b/, 'soup'); a(/curry|masala|korma|vindaloo|butter chicken|rendang|makhani|\bdal\b|paneer|chole/, 'curry'); a(/brais|stew|slow|short rib|stroganoff|\broast\b|chili con|ragu|adobo/, 'braise'); a(/sauce|gravy|cream|alfredo|stroganoff|pasta|simmer|teriyaki/, 'sauce'); a(/stir.?fr|fry|fried|sear|pad |kra pao|saut|wok|cutlet|noodle/, 'fry'); a(/fried rice|risotto|pilaf|biryani|congee|\brice$|^rice\b|jollof/, 'rice'); a(/cake|cookie|bread|muffin|brownie|dough|pancake|scone|\bpie\b|biscuit|yeast/, 'bake'); return o;
  }
  function rescue(id, c, avoid = []) { // c: { text, others }
    const p = RES.find(x => x.id === id); if (!p) return null; const K = kinds(c.text || ''), any = [...K], drop = [];
    const list = p.fixes.map((x, i) => {
      const why = [], bad = (x.tags || '').split(' ').filter(t => t && avoid.includes(t)); if (bad.length) { drop.push(`${low(x.t)} (${bad.join(', ')})`); return null; }
      let s = x.w * 10 - i; const on = (x.on || '').split(' '), off = (x.off || '').split(' '); if (any.length) { if (any.some(k => on.includes(k))) { s += 12; why.push('suits this dish'); } else if (x.on) s -= 9; if (any.some(k => off.includes(k)) && !any.some(k => on.includes(k))) s -= 25; }
      const h = x.has && (c.others || []).find(n => x.has.test(low(n))); if (h) { s += 14; why.push('you already have ' + h); } return { ...x, s, why };
    }).filter(Boolean).sort((a, b) => b.s - a.s);
    const good = list.filter(x => x.s >= 4); return { p, list: good.length ? good : list.slice(0, 2), drop, kinds: any };
  }

  /* ---------- timeline ---------- */
  const HR = /(\d+(?:\.\d+)?)(?:\s*(?:-|–|to)\s*(\d+(?:\.\d+)?))?\s*(?:h\b|hrs?\b|hours?\b)/i, MN = /(\d+(?:\.\d+)?)(?:\s*(?:-|–|to)\s*(\d+(?:\.\d+)?))?\s*(?:m\b|mins?\b|minutes?\b)/i, SC = /(\d+)(?:\s*(?:-|–|to)\s*(\d+))?\s*(?:secs?|seconds?)\b/i;
  const NUM = { half: .5, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, eight: 8, ten: 10, fifteen: 15, twenty: 20, thirty: 30, 'forty-five': 45 };
  function minutes(t) { // the time a step gives, in minutes, or null
    t = low(t).replace(/half an hour/g, '30 minutes').replace(/½/g, '.5').replace(/(\d) (1\/2)/g, '$1.5').replace(/\ban hour\b/g, '1 hour').replace(/\b(half|one|two|three|four|five|six|eight|ten|fifteen|twenty|thirty|forty-five)(?= (?:to \w+ )?(?:minutes?|hours?|mins?))/g, m => NUM[m]);
    if (/overnight/.test(t)) return 480; const h = t.match(HR), m = t.match(MN), s = t.match(SC), side = /(per|each|a) side|on (each|both) side|each side/.test(t) ? 2 : 1;
    if (h) { const lo = +h[1] * 60, hi = h[2] ? +h[2] * 60 : lo; return Math.round((lo >= 60 && hi > lo ? lo : hi) + (m && t.indexOf(m[0]) > t.indexOf(h[0]) && !h[2] && t.indexOf(m[0]) - t.indexOf(h[0]) - h[0].length < 6 ? +(m[2] || m[1]) : 0)); }
    if (m) return Math.max(1, Math.round((m[2] ? +m[2] : +m[1]) * side)); return s ? 1 : null;
  }
  // verb, guess in minutes, hands: 1 on the whole time, 0 mostly off
  const VERBS = [[/marinat|brine|cure/, 30, 0], [/soak|bloom/, 30, 0], [/chill|refrigerat|freeze|\bset\b/, 60, 0], [/proof|rise|ferment/, 60, 0], [/rest|cool|stand|steep/, 10, 0], [/bake|roast|broil/, 30, 0], [/simmer|brais|stew|reduce|slow/, 15, 0], [/steam|poach/, 12, 0], [/boil|cook (the )?(rice|pasta|noodle)|parboil/, 12, 0], [/preheat/, 15, 0], [/deep.?fry|sear|brown|fry|saut|sweat|grill|toast|temper|caramel|sizzle|bloom/, 6, 1], [/knead/, 8, 1], [/roll|shape|fold|wrap|stuff|form|bread\b|coat|dredge|dip/, 8, 1], [/chop|slice|dice|mince|peel|grate|cut|julienne|trim|flatten|pound/, 6, 1], [/blend|grind|process|pur/, 4, 1], [/cook|heat|melt|warm/, 6, 1], [/mix|whisk|beat|stir|toss|combine|cream|season|add|pour/, 3, 1], [/serve|top|garnish|finish|plate|scatter|drizzle|slice/, 3, 1]];
  const OVEN = /\b(bake|roast|broil|oven)\b/, NOBURN = /marinat|soak|chill|refrigerat|rest|cool|mix|whisk|toss|serve|top\b|garnish|knead|proof|rise|chop|slice|blend|season|coat|shape|roll|combine|steep|stand|freeze|dress|scatter|plate|grind/, BURN = /simmer|boil|fry|sear|saut|cook|brown|heat|melt|steam|reduce|brais|stew|toast|poach|caramel|temper|thicken|sizzle|pour in|\bwok\b/;
  const tempF = t => { const m = String(t || '').match(/(\d{2,3})\s*(?:°|º|degrees )\s*(F|C)\b/); if (!m) return null; const v = m[2] === 'C' ? m[1] * 1.8 + 32 : +m[1]; return v >= 200 && v <= 560 ? Math.round(v / 5) * 5 : null; };
  const short = n => { const p = String(n).replace(/\([^)]*\)/g, '').split(',').map(x => x.replace(/^\s*(rest of|remaining|a little|boneless|skinless|skin-on|bone-in)\s*(the\s+)?/i, '').trim()).filter(Boolean); return p[0] || String(n).trim(); };
  const PREP = /\b(sliced|chopped|minced|diced|grated|crushed|peeled|cut|cubed|shredded|julienned|smashed|trimmed|quartered|halved|deveined|in (bite|\d|small|large|thin))/i;
  // One recipe -> tasks, each knowing what has to happen after it
  function tasks(R, r, over = {}) {
    const out = [], pre = R.before.join(' '), id = x => r + ':' + x;
    for (const s of R.steps) {
      const head = low(`${s.do} ${s.detail}`), all = head + ' ' + low(s.full), v = VERBS.find(x => x[0].test(low(s.do))) || VERBS.find(x => x[0].test(head)) || [0, 5, 1], oven = OVEN.test(low(s.do)) || (/\boven\b/.test(all) && !BURN.test(low(s.do)) && !/heat the oven|preheat/.test(all)), given = minutes(s.detail) ?? minutes(s.full), k = id(s.id);
      const len = over[k] ?? given ?? v[1], off = v[2] === 0 || len >= 12 && !v[2] === false && /cook|simmer/.test(head);
      const hot = /\b(low|medium|high)\b/.test(low(s.detail)), cold = /heat off|off the heat|fridge|room temp/.test(low(s.detail)), burner = !oven && !cold && (hot || BURN.test(low(s.do)) || BURN.test(low(s.detail)) ) && !(!hot && NOBURN.test(low(s.do)) && !BURN.test(low(s.do)));
      out.push({ k, r, s, n: R.steps.indexOf(s) + 1, do: s.do, detail: s.detail, len, guess: over[k] == null && given == null, set: over[k] != null, hands: off ? Math.min(len, 2) : len, off, use: oven ? 'oven' : burner ? 'burner' : '', temp: oven ? tempF(s.detail) || tempF(s.full) || tempF(pre) : null, next: s.into ? [id(s.into)] : [] });
    }
    const cut = R.items.filter(i => PREP.test(i.name) && i.into), first = cut.map(i => id(i.into));
    if (cut.length) { const k = id('prep'), len = over[k] ?? Math.max(3, Math.min(25, cut.length * 3)); out.unshift({ k, r, n: 0, do: 'prep', detail: [...new Set(cut.map(i => short(i.name)))].join(', '), len, guess: over[k] == null, set: over[k] != null, hands: len, off: false, use: '', temp: null, next: [...new Set(first)] }); }
    const ov = out.filter(t => t.use === 'oven'); if (ov.length) { const k = id('heat'), len = over[k] ?? 15; out.unshift({ k, r, n: 0, do: 'heat the oven', detail: ov[0].temp ? ov[0].temp + '°F' : '', len, guess: over[k] == null, set: over[k] != null, hands: 1, off: true, use: 'oven', temp: ov[0].temp, next: [ov[0].k], heat: true }); }
    return out;
  }
  // Work back from dinner. Each step goes as late as it can, then earlier until the cook, the burners and the oven are all free.
  function plan(list, { burners = 4, ovens = 1, over = {} } = {}) {
    const T = list.flatMap((R, r) => tasks(R, r, over)), by = new Map(T.map(t => [t.k, t])), placed = [], notes = [], need = t => t.next.filter(n => by.has(n));
    const tail = new Map(), chain = t => { if (tail.has(t.k)) return tail.get(t.k); tail.set(t.k, 0); const v = t.len + Math.max(0, ...T.filter(x => x.next.includes(t.k)).map(chain)); tail.set(t.k, v); return v; }; T.forEach(chain);
    const left = new Set(T), hit = (a, b, c, d) => a < d && c < b; let guard = 0;
    while (left.size && guard++ < 500) {
      const ready = [...left].filter(t => need(t).every(n => by.get(n).start != null)).map(t => ({ t, end: Math.min(0, ...need(t).map(n => by.get(n).start)) })); if (!ready.length) break;
      ready.sort((a, b) => b.end - a.end || chain(b.t) - chain(a.t)); const { t, end } = ready[0]; let e = end, why = null;
      for (let i = 0; i < 3000; i++) {
        const st = e - t.len, h = [st, st + t.hands], hands = placed.find(p => hit(h[0], h[1], p.start, p.start + p.hands)); if (hands) { e--; continue; }
        if (t.use === 'oven') { const same = placed.filter(p => p.use === 'oven' && p.r !== t.r && hit(st, e, p.start, p.end)), clash = same.find(p => p.temp && t.temp && Math.abs(p.temp - t.temp) > 25); if (clash && ovens < 2) { why ||= ['oven', clash, 0]; e = clash.start; continue; } }
        if (t.use === 'burner') { const on = placed.filter(p => p.use === 'burner' && hit(st, e, p.start, p.end)); let most = 0; for (const p of on) most = Math.max(most, on.filter(q => q.start <= p.start && q.end > p.start).length); const same = on.filter(p => p.start <= st && p.end > st).length; if (Math.max(most, same) >= burners) { why ||= ['burner', on[0], 0]; e--; continue; } }
        break;
      }
      t.start = e - t.len; t.end = e; t.wait = end - e; left.delete(t); placed.push(t); if (why) notes.push({ kind: why[0], a: t, b: why[1] });
    }
    // two dishes in the oven at once at nearly the same heat is fine, but say so
    placed.filter(t => t.use === 'oven' && !t.heat).forEach((a, i, l) => l.slice(i + 1).forEach(b => { if (a.r !== b.r && a.temp && b.temp && a.temp !== b.temp && Math.abs(a.temp - b.temp) <= 25 && hit(a.start, a.end, b.start, b.end)) notes.push({ kind: 'share', a, b }); if (a.r !== b.r && (!a.temp || !b.temp) && hit(a.start, a.end, b.start, b.end)) notes.push({ kind: 'unknown', a, b }); }));
    const out = placed.sort((a, b) => a.start - b.start || a.r - b.r); return { list: out, start: Math.min(0, ...out.map(t => t.start)), busy: out.reduce((n, t) => n + t.hands, 0), guesses: out.filter(t => t.guess).length, notes };
  }
  const clock = (dinner, m) => { const t = ((dinner + m) % 1440 + 1440) % 1440, h = Math.floor(t / 60); return { t: `${h % 12 || 12}:${String(Math.round(t % 60)).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`, day: Math.floor((dinner + m) / 1440) }; };

  /* ---------- pantry ---------- */
  const BASICS = ['salt', 'black pepper', 'cooking oil', 'water', 'sugar'], QUICK = ['eggs', 'rice', 'onion', 'garlic', 'ginger', 'tomatoes', 'potatoes', 'chicken', 'ground beef', 'paneer', 'tofu', 'lentils', 'chickpeas', 'pasta', 'noodles', 'soy sauce', 'coconut milk', 'yogurt', 'butter', 'flour', 'cheese', 'spinach', 'lemon', 'cumin', 'turmeric', 'garam masala'];
  // Names people use for the same thing. First match wins, so specific ones come first.
  const SAME = [['cooking oil', /^(?!.*(sesame|chil[ie]|truffle|fish)).*\boil\b/], ['black pepper', /^(freshly )?(ground |cracked )?(black )?pepper$|black pepper|peppercorn/], ['salt', /^(?!.*(black|garlic|celery)).*\bsalt\b(?!ed)/], ['green onions', /(green|spring) onion|scallion/], ['onion', /\bonions?\b/], ['garlic', /\bgarlic\b(?! (chive|powder|sauce))/], ['ginger', /\bginger\b/],
    ['coconut milk', /coconut (milk|cream)/], ['tomato paste', /tomato (paste|pur[ée]e)/], ['tomatoes', /tomato|passata/], ['sweet potatoes', /sweet potato(?! noodle)|yam\b/], ['potatoes', /potato(?! starch)/], ['ground beef', /(ground|minced?) beef|beef mince/], ['ground pork', /(ground|minced?) pork|pork mince/], ['ground chicken', /(ground|minced?) (chicken|turkey)|chicken mince/], ['broth', /broth|stock|bouillon/], ['chicken', /chicken(?! powder)/], ['beef', /\bbeef|steak|scotch fillet|rib ?eye|brisket/], ['pork', /\bpork\b(?! rind)/], ['bacon', /bacon|pancetta|guanciale/], ['shrimp', /shrimp(?! paste)|prawn/], ['salmon', /salmon/], ['fish', /\bfish\b(?! sauce)|\bcod\b|tilapia|halibut|snapper|haddock/], ['tuna', /tuna/],
    ['rice noodles', /rice (noodle|stick|vermicelli)|vermicelli|pho noodle/], ['noodles', /noodle|udon|ramen|soba|lo mein/], ['rice vinegar', /rice (wine )?vinegar/], ['vinegar', /vinegar/], ['Shaoxing wine', /shao ?xing/], ['rice', /\brice\b(?! (flour|paper|wine|noodle))/], ['pasta', /pasta|spaghetti|penne|macaroni|fettuccine|linguine|rigatoni/], ['bread', /\bbread\b(?! ?crumb)|toast|baguette/], ['tortillas', /tortilla/],
    ['chickpeas', /chickpea(?! flour)|garbanzo(?! flour)|chana(?! dal)|chole/], ['lentils', /lentil|\bda+l\b|masoor|toor|moong/], ['kidney beans', /kidney bean|rajma/], ['black beans', /(?<!fermented )black bean(?! (sauce|paste))/], ['white beans', /white bean|cannellini|butter bean|navy bean/], ['green beans', /green bean|long bean/], ['bean sprouts', /bean sprout/], ['tofu', /tofu/], ['paneer', /paneer/], ['eggs', /\beggs?\b(?! noodle|plant)/], ['yogurt', /yogh?urt|\bcurd\b|\bdahi\b/], ['sour cream', /sour cream/], ['cream', /\bcream\b(?! cheese| of)/], ['parmesan', /parmesan|pecorino/], ['feta', /feta/], ['cheese', /cheese|cheddar|mozzarella|gruy/], ['milk', /\bmilk\b/], ['ghee', /ghee/], ['butter', /\bbutter\b(?! (bean|chicken))/], ['peanut butter', /peanut butter/], ['peanuts', /peanut/],
    ['soy sauce', /soy sauce|tamari/], ['fish sauce', /fish sauce/], ['oyster sauce', /oyster sauce/], ['sesame oil', /sesame oil/], ['gochujang', /gochujang/], ['gochugaru', /gochugaru/], ['kimchi', /kimchi/], ['miso', /\bmiso\b/], ['mirin', /mirin/], ['sake', /\bsake\b/], ['dashi', /dashi/], ['doubanjiang', /doubanjiang|broad bean/], ['cornstarch', /corn ?(starch|flour)|potato starch/], ['chickpea flour', /chickpea flour|besan|gram flour/], ['flour', /flour/], ['baking powder', /baking powder/], ['sugar', /^(?!.*(palm|sugar snap)).*sugar/], ['honey', /honey/], ['palm sugar', /palm sugar|jaggery/], ['tamarind', /tamarind/], ['curry paste', /curry paste/], ['curry powder', /curry powder/], ['oats', /\boats?\b|oatmeal/],
    ['garam masala', /garam masala/], ['cumin', /cumin|jeera/], ['turmeric', /turmeric|haldi/], ['ground coriander', /(ground|powder).*coriander|coriander (powder|seed)/], ['chili powder', /chil[ie] powder|cayenne|red pepper flake|chil[ie] flake/], ['dried chilies', /dried (red )?chil/], ['chilies', /chil[ie]e?s?\b|jalape|serrano/], ['mustard seeds', /mustard seed/], ['mustard', /mustard/], ['curry leaves', /curry lea/], ['paprika', /paprika/], ['Sichuan pepper', /sichuan|szechuan/], ['cinnamon', /cinnamon/], ['oregano', /oregano/], ['cilantro', /cilantro|coriander/], ['basil', /basil/], ['mint', /\bmint\b/], ['parsley', /parsley/], ['dill', /\bdill\b/],
    ['spinach', /spinach|palak/], ['kale', /\bkale\b/], ['cabbage', /cabbage/], ['cauliflower', /cauliflower|gobi/], ['broccoli', /broccoli/], ['bell pepper', /(bell|red|green|yellow) pepper|capsicum/], ['carrots', /carrot/], ['celery', /celery/], ['peas', /\bpeas?\b(?! ?nut)/], ['mushrooms', /mushroom|shiitake/], ['zucchini', /zucchini|courgette/], ['eggplant', /eggplant|aubergine|brinjal/], ['cucumber', /cucumber/], ['bok choy', /bok choy|pak choi/], ['corn', /\bcorn\b/], ['avocado', /avocado/], ['okra', /okra|bhindi/], ['pumpkin', /pumpkin|squash|kabocha/], ['lime leaves', /lime lea/], ['lemongrass', /lemongrass/], ['lemon', /lemon/], ['lime', /\blimes?\b/], ['bananas', /banana(?! lea)/], ['apples', /apple(?! cider)/]];
  const canon = n => { const s = low(n).replace(/\([^)]*\)/g, ' ').split(',')[0].trim(); return (SAME.find(x => x[0].toLowerCase() === s) || SAME.find(x => x[1].test(s)) || [s.replace(/^(fresh|dried|ground|frozen|large|small|whole|raw|ripe)\s+/, '')])[0]; };
  // name | cuisine | minutes | what it can't do without | nice to have. "a/b" means either.
  const DISHES = `Egg fried rice|cn|15|rice, eggs, green onions/onion, soy sauce|garlic, sesame oil, peas
Tomato and egg stir-fry|cn|15|tomatoes, eggs, green onions/onion|garlic, sesame oil
Mapo tofu|cn|25|tofu, ground pork/ground beef, doubanjiang, garlic, broth|Sichuan pepper, ginger, cornstarch, fermented black beans
Kung pao chicken|cn|30|chicken, peanuts, dried chilies, soy sauce, vinegar, garlic|Sichuan pepper, cornstarch, green onions
Chicken congee|cn|60|rice, chicken, ginger|green onions, broth, soy sauce
Beef and broccoli|cn|25|beef, broccoli, soy sauce, garlic, cornstarch|oyster sauce, ginger
Garlic bok choy|cn|10|bok choy, garlic|oyster sauce, sesame oil
Vegetable chow mein|cn|20|noodles, cabbage, carrots, soy sauce, garlic|bean sprouts, oyster sauce, green onions
Dan dan noodles|cn|30|noodles, ground pork, chili powder, soy sauce, vinegar|sesame paste, Sichuan pepper, peanuts
Eggplant in garlic sauce|cn|25|eggplant, garlic, soy sauce, vinegar|doubanjiang, ginger, cornstarch
Oyakodon|jp|30|chicken, eggs, onion, rice, soy sauce, mirin|dashi, sake
Miso soup with tofu|jp|15|miso, tofu, dashi|green onions
Miso salmon|jp|30|salmon, miso, soy sauce, mirin|sake
Yaki udon|jp|20|noodles, cabbage, soy sauce, pork/chicken/shrimp|carrots, green onions, mirin
Chicken teriyaki|jp|25|chicken, soy sauce, mirin/honey|sake, ginger
Japanese curry|jp|50|potatoes, carrots, onion, chicken/beef, curry powder/curry roux|flour, butter, broth
Gyudon|jp|25|beef, onion, rice, soy sauce, mirin|dashi, ginger, eggs
Zucchini and mushroom okonomiyaki|jp|30|cabbage, flour, eggs|mushrooms, zucchini, green onions
Kimchi fried rice|kr|15|rice, kimchi, eggs|gochujang, sesame oil, bacon
Kimchi stew|kr|35|kimchi, tofu, pork/tuna, green onions|gochugaru, garlic
Bibimbap|kr|45|rice, spinach, carrots, eggs, gochujang|ground beef, bean sprouts, sesame oil, zucchini
Bulgogi|kr|30|beef, soy sauce, garlic, green onions/onion|sesame oil, ginger
Pad kra pao|th|20|ground chicken/ground pork, chilies, garlic, basil, fish sauce, soy sauce|oyster sauce, green beans, eggs, rice
Pad thai|th|35|rice noodles, eggs, tamarind, fish sauce, palm sugar|shrimp, tofu, bean sprouts, peanuts
Thai green curry|th|35|curry paste, coconut milk, chicken/tofu/shrimp|eggplant, fish sauce, basil, green beans
Tom yum|th|30|shrimp, lemongrass, lime, chilies, fish sauce|mushrooms, lime leaves, galangal, tomatoes
Tom kha gai|th|30|chicken, coconut milk, lemongrass, lime, fish sauce|galangal, mushrooms, lime leaves
Thai fried rice|th|15|rice, eggs, garlic, fish sauce|tomatoes, onion, lime, shrimp
Vietnamese noodle salad|vn|35|rice noodles, pork/chicken/shrimp/tofu, fish sauce, lime, cucumber|mint, carrots, peanuts, basil
Chicken pho|vn|90|rice noodles, chicken, onion, ginger, fish sauce|star anise, cinnamon, lime, basil, bean sprouts
Caramelised pork|vn|60|pork, fish sauce, garlic|eggs, chilies, coconut water
Lemongrass chicken|vn|30|chicken, lemongrass, garlic, fish sauce|chilies, onion
Laksa|my|45|rice noodles, coconut milk, curry paste/laksa paste, shrimp/chicken/tofu|bean sprouts, eggs, lime, broth
Nasi goreng|my|20|rice, eggs, garlic, chilies/sambal oelek, soy sauce|kecap manis, shrimp paste, chicken
Hainanese chicken rice|my|75|chicken, rice, ginger, garlic|cucumber, sesame oil, soy sauce, chilies
Beef rendang|my|180|beef, coconut milk, lemongrass, chilies, onion, garlic, ginger|galangal, lime leaves, tamarind
Mee goreng|my|25|noodles, eggs, tomatoes/ketchup, soy sauce, garlic|tofu, bean sprouts, chilies, potatoes
Singapore noodles|my|25|rice noodles, curry powder, eggs, onion|shrimp, bell pepper, bean sprouts, soy sauce
Dal tadka|in|40|lentils, onion, garlic, cumin, turmeric|tomatoes, ghee, chili powder, cilantro
Chana masala|in|40|chickpeas, onion, tomatoes, ginger, garlic, cumin, garam masala|turmeric, ground coriander, amchur, cilantro
Butter chicken|in|60|chicken, yogurt, tomatoes, cream, butter/ghee, garam masala|ginger, garlic, dried fenugreek leaves, chili powder
Palak paneer|in|35|spinach, paneer, onion, garlic, ginger, cumin|cream, garam masala, chilies
Matar paneer|in|35|paneer, peas, onion, tomatoes, ginger, garlic, cumin|garam masala, turmeric, ground coriander, cream
Paneer butter masala|in|40|paneer, tomatoes, butter/ghee, cream, ginger, garlic, garam masala|cashews, chili powder, dried fenugreek leaves, onion
Aloo gobi|in|35|potatoes, cauliflower, cumin, turmeric|onion, tomatoes, ginger, garam masala, cilantro
Jeera rice|in|25|rice, cumin|ghee, bay leaf
Rajma|in|60|kidney beans, onion, tomatoes, ginger, garlic, cumin|garam masala, chili powder, cilantro
Egg curry|in|35|eggs, onion, tomatoes, turmeric, chili powder|ginger, garlic, garam masala, coconut milk
Bhindi masala|in|30|okra, onion, cumin, turmeric|tomatoes, amchur, ground coriander
Khichdi|in|35|rice, lentils, turmeric, cumin|ghee, ginger, peas, carrots
Lemon rice|in|15|rice, lemon, mustard seeds, turmeric|peanuts, curry leaves, dried chilies
Baingan bharta|in|50|eggplant, onion, tomatoes, garlic|ginger, chilies, cilantro, cumin
Masala omelette|in|10|eggs, onion, chilies|tomatoes, cilantro, turmeric
Raita|in|10|yogurt, cucumber|cumin, mint, cilantro
Besan chilla|in|20|chickpea flour, onion|chilies, cilantro, turmeric, tomatoes
Chicken adobo|ph|50|chicken, soy sauce, vinegar, garlic|bay leaf, black pepper, rice
Pancit|ph|35|rice noodles, chicken/shrimp/pork, cabbage, carrots, soy sauce|onion, garlic, lemon
Spaghetti aglio e olio|it|15|pasta, garlic|chili powder, parsley, parmesan
Tomato pasta|it|25|pasta, tomatoes, garlic|onion, basil, parmesan
Carbonara|it|20|pasta, eggs, bacon, parmesan|black pepper
Lentil soup|we|45|lentils, onion, carrots, celery, broth|garlic, tomatoes, cumin, lemon
Shakshuka|we|30|eggs, tomatoes, onion, bell pepper|cumin, paprika, garlic, feta
French omelette|we|10|eggs, butter|cheese
Beef stroganoff|we|30|beef, mushrooms, onion, sour cream, broth|butter, flour, mustard, pasta
Chili|we|60|ground beef, kidney beans/black beans, tomatoes, onion, chili powder|cumin, garlic, bell pepper
Bean and cheese quesadillas|we|15|tortillas, cheese, black beans/kidney beans|onion, avocado, lime
Roast chicken and potatoes|we|80|chicken, potatoes|lemon, garlic, butter, onion
Potato and leek soup|we|40|potatoes, onion/leeks, broth|cream, butter
Tuna and white bean salad|we|10|tuna, white beans, lemon|onion, parsley
Chickpea and cucumber salad|we|10|chickpeas, cucumber, lemon|feta, tomatoes, parsley, onion
Pancakes|we|20|flour, eggs, milk, baking powder|butter
Banana bread|we|75|bananas, flour, eggs, butter, baking soda/baking powder|cinnamon, nuts
Oat and banana pancakes|we|15|oats, bananas, eggs|cinnamon`.split('\n').map(l => { const [t, cui, m, a, b] = l.split('|'), sp = x => (x || '').split(', ').filter(Boolean); return { t, cui, m: +m, need: sp(a), nice: sp(b) }; });
  const CUI = { cn: 'Chinese', jp: 'Japanese', kr: 'Korean', th: 'Thai', vn: 'Vietnamese', my: 'Malaysian and Singaporean', in: 'Indian', ph: 'Filipino', it: 'Italian', we: '' };
  const fromRecipe = (R, id) => { const need = [], nice = []; for (const i of R.items) { const n = short(i.name); if (!n || /^(marinade left|rest of|no )/i.test(i.name)) continue; const alts = n.split(/ or /).map(canon).join('/'); (/optional|to serve|for serving|garnish/i.test(i.name) ? nice : need).push(alts); } return { t: R.title, cui: '', m: null, need: [...new Set(need)], nice: [...new Set(nice)], R, id }; };
  // How close each dish is, with anything missing checked against the swaps
  function match(dishes, have, basics, sw, G, avoid = []) {
    const H = new Set([...have, ...basics].map(canon).map(low)), mine = new Set(have.map(canon).map(low)), got = n => n.split('/').some(a => H.has(low(canon(a))));
    return dishes.map(d => {
      const miss = [], swap = [], c = { title: low(d.t), methods: new Set(), others: d.need.concat(d.nice).map(low), amounts: [], cui: [d.cui], step: '' };
      for (const n of d.need) { if (got(n)) continue; let w = null; for (const a of n.split('/')) { const s = sw.suggest({ ...c, name: a }, { avoid }); if (s.star) continue; w = s.list.find(x => x.parts.length && x.score >= 40 && x.parts.every(p => !/ with /.test(p[1]) && String(p[1]).split(/ or |, /).some(z => H.has(low(canon(z)))))); if (w) break; } if (w) swap.push([n.split('/')[0], w]); else miss.push(n); }
      const used = d.need.filter(n => n.split('/').some(a => mine.has(low(canon(a))))).length, nice = d.nice.filter(got).length; return { ...d, miss, swap, used, s: -miss.length * 30 - swap.length * 8 + used * 9 + nice * 2 };
    }).filter(d => d.used >= Math.min(2, d.need.length) && d.miss.length <= 2 && d.miss.length < d.need.length).sort((a, b) => a.miss.length - b.miss.length || b.s - a.s);
  }
  const mainOf = have => { const plain = new Set([...BASICS, 'onion', 'garlic', 'ginger', 'cumin', 'turmeric', 'garam masala', 'soy sauce', 'butter', 'flour', 'chili powder', 'cornstarch', 'vinegar', 'rice vinegar', 'milk', 'green onions'].map(low)), l = have.map(canon), m = l.filter(x => !plain.has(low(x))); return (m.length ? m : l).slice(0, 2).join(' '); };
  return { eye, HANDS, COINS, RATIOS, DONE, doneFor, ratiosFor, RES, RS_SRC, kinds, rescue, minutes, tasks, plan, clock, short, BASICS, QUICK, SAME, canon, DISHES, CUI, fromRecipe, match, mainOf };
})();
if (typeof module !== 'undefined') module.exports = KT;
