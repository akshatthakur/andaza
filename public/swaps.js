// Substitution model. The swaps and ratios come from the published lists in SRC.
// How close a swap is (3 best, 2 good, 1 in a pinch), how easy it is to find and the weights in W are judgement calls: change them here.
const SW = (() => {
  const SRC = {
    csu: ['Colorado State University Extension', 'https://extension.colostate.edu/resource/ingredient-substitutions'],
    nd: ['NDSU and Purdue Extension', 'https://www.extension.purdue.edu/extmedia/HHS/HHS-784-W.pdf'],
    kab: ['King Arthur Baking, buttermilk tests', 'https://www.kingarthurbaking.com/blog/2019/01/28/how-to-substitute-for-buttermilk/'],
    kae: ['King Arthur Baking, egg guide', 'https://www.kingarthurbaking.com/blog/2021/01/21/guide-for-substituting-eggs-best-egg-replacers'],
    joc: ['Just One Cookbook', 'https://www.justonecookbook.com/ingredient-substitution-for-japanese-cooking'],
    jsm: ['Just One Cookbook, sake and mirin', 'https://www.justonecookbook.com/sake-mirin/'],
    htk: ['Hot Thai Kitchen', 'https://hot-thai-kitchen.com/thai-ingredients'],
    hkp: ['Hot Thai Kitchen, pad kra pao', 'https://hot-thai-kitchen.com/holy-basil-stir-fry/'],
    hpt: ['Hot Thai Kitchen, pad thai', 'https://hot-thai-kitchen.com/best-pad-thai/'],
    rtb: ['RecipeTin Eats, butter chicken', 'https://www.recipetineats.com/butter-chicken/'],
    rts: ['RecipeTin Eats, stroganoff', 'https://www.recipetineats.com/beef-stroganoff/'],
    inq: ['Inquiring Chef', 'https://inquiringchef.com/?p=24060'],
    fn: ['Food Network', 'https://www.foodnetwork.com/recipes/ingredient-substitution-guide'],
    f5: ['Food Network, five-spice', 'https://www.foodnetwork.com/fn-dish/how-to/2012/02/how-to-use-five-spice-powder'],
    nms: ['New Mexico State University Extension', 'https://pubs.nmsu.edu/_e/E131/'],
    chb: ['Char-Broil spice list', 'https://www.charbroil.com/how-tos/herb-and-spice-substitutions'],
    cpc: ["Chef's Pencil, cumin", 'https://www.chefspencil.com/14-good-cumin-substitutes/'],
    cpt: ["Chef's Pencil, turmeric", 'https://www.chefspencil.com/turmeric-substitutes/'],
    cpp: ["Chef's Pencil, curry powder", 'https://www.chefspencil.com/curry-powder-substitutes/'],
    hl: ['Healthline, cumin', 'https://www.healthline.com/nutrition/substitute-for-cumin'],
    ppg: ['Piping Pot Curry, garam masala', 'https://pipingpotcurry.com/the-best-garam-masala-substitute/'],
    ppa: ['Piping Pot Curry, asafoetida', 'https://pipingpotcurry.com/substitutes-for-asafoetida/'],
    skr: ['Silk Road Recipes', 'https://silkroadrecipes.com/pantry/essential-indian-spices-herbs-and-pantry-staples/'],
    csn: ['Cinnamon Snail, achar masala', 'https://cinnamonsnail.com/achar-masala/'],
    moc: ['Ministry of Curry', 'https://ministryofcurry.com/essential-indian-spices'],
    acs: ['A Couple Cooks, star anise', 'https://www.acouplecooks.com/?p=89183'],
    act: ['A Couple Cooks, turmeric', 'https://www.acouplecooks.com/?p=83910'],
    bwl: ['Bake It With Love, fenugreek', 'https://bakeitwithlove.com/fenugreek-substitute'],
    atk: ["America's Test Kitchen, five-spice", 'https://www.americastestkitchen.com/recipes/12390-five-spice-powder'],
    bhg: ['Better Homes and Gardens Australia', 'https://www.bhg.com.au/food/herb-substitues/'],
    a24: ["America's Test Kitchen, 24 substitutions", 'https://www.americastestkitchen.com/articles/2264-24-substitutions-for-common-ingredients-you-might-be-looking-for-right-now'],
    a35: ["America's Test Kitchen, 35 substitutions", 'https://www.americastestkitchen.com/articles/2319-on-the-fly-substitutions-for-35-common-ingredients'],
    awk: ["America's Test Kitchen, dairy", 'https://www.americastestkitchen.com/lessons/articles/497-substitutions-that-work'],
    awi: ["America's Test Kitchen, wine", 'https://www.americastestkitchen.com/how_tos/5530-how-to-substitute-for-wine'],
    aal: ["America's Test Kitchen, cooking without alcohol", 'https://www.americastestkitchen.com/articles/6474-pantry-subs-for-alcohol'],
    afs: ["America's Test Kitchen, fish sauce", 'https://www.americastestkitchen.com/cooksillustrated/how_tos/6610-making-a-vegetarian-substitute-for-fish-sauce'],
    ami: ["America's Test Kitchen, mirin", 'https://www.americastestkitchen.com/articles/5435-what-is-mirin-and-how-should-i-use-it'],
    acp: ["America's Test Kitchen, Chinese pantry", 'https://www.americastestkitchen.com/articles/7722-12-essential-pantry-ingredients-chinese-cooking'],
    acb: ["America's Test Kitchen, cumin beef", 'https://www.americastestkitchen.com/recipes/12577-stir-fried-cumin-beef'],
    add: ["America's Test Kitchen, dan dan mian", 'https://www.americastestkitchen.com/recipes/13148-dan-dan-mian-sichuan-noodles-with-chili-sauce-and-pork'],
    atm: ["America's Test Kitchen, tikka masala", 'https://www.americastestkitchen.com/recipes/17623-salmon-tikka-masala'],
    akw: ["America's Test Kitchen, Korean wings", 'https://www.americastestkitchen.com/recipes/8885-korean-fried-chicken-wings'],
    acl: ["America's Test Kitchen, spiced carrot salad", 'https://www.americastestkitchen.com/recipes/17115-indian-spiced-carrot-and-coconut-salad-with-tilapia'],
    asp: ["America's Test Kitchen, pork in garlic sauce", 'https://www.americastestkitchen.com/recipes/6978-sichuan-stir-fried-pork-in-garlic-sauce'],
    asu: ["America's Test Kitchen, sugars", 'https://www.americastestkitchen.com/how-tos/5528-how-to-substitute-sugars-and-other-sweeteners'],
    ach: ["America's Test Kitchen, chocolate", 'https://www.americastestkitchen.com/cooksillustrated/how_tos/5532-how-to-substitute-chocolates'],
    ada: ["America's Test Kitchen, adapting recipes", 'https://www.americastestkitchen.com/lessons/articles/100136-how-to-adapt-recipes-like-a-pro'],
    aro: ["America's Test Kitchen, roti", 'https://www.americastestkitchen.com/articles/7938-how-to-make-roti'],
    alt: ["America's Test Kitchen, lentil soup", 'https://www.americastestkitchen.com/recipes/10649-slow-cooker-moroccan-lentil-soup-with-mustard-greens'],
    wbv: ['The Woks of Life, black vinegar', 'https://thewoksoflife.com/chinese-black-vinegar/'],
    wbb: ['The Woks of Life, fermented black beans', 'https://thewoksoflife.com/fermented-black-beans/'],
    whs: ['The Woks of Life, hot and sour soup', 'https://thewoksoflife.com/hot-sour-soup/'],
    jhs: ['Just One Cookbook, herbs and spices', 'https://www.justonecookbook.com/japanese-herbs-and-spices/'],
    wct: ['What To Cook Today, Southeast Asian pantry', 'https://whattocooktoday.com/southeast-asia-pantry'],
    fsl: ['FoodSubs, laksa leaf', 'https://foodsubs.com/ingredients/laksa-leaf'],
    fsc: ['FoodSubs, curry leaf', 'https://foodsubs.com/ingredients/curry-leaf'],
    fsa: ['FoodSubs, Asian herbs', 'https://foodsubs.com/groups/flavorings/herbs/asian-herbs'],
    wtf: ['The Woks of Life, salt and pepper tofu', 'https://thewoksoflife.com/salt-and-pepper-tofu/'],
    wsv: ['The Woks of Life, sauces', 'https://thewoksoflife.com/chinese-ingredients-glossary/chinese-sauces-vinegars-oils/'],
    wdr: ['The Woks of Life, spices', 'https://thewoksoflife.com/chinese-spices-condiments/'],
    wnd: ['The Woks of Life, noodles', 'https://thewoksoflife.com/chinese-ingredients-glossary/chinese-noodles-wrappers/'],
    tar: ['Tarla Dalal, kokum', 'https://www.tarladalal.com/glossary-kokum-dried-kokum-dry-kokum-352i'],
    apg: ["America's Test Kitchen, holy basil stir-fry", 'https://www.americastestkitchen.com/recipes/14920-pad-gra-prow-holy-basil-stir-fry'],
    orr: ['my own match, from RunAwayRice’s tasting notes', 'https://runawayrice.com/cooking-basics/a-guide-to-vietnamese-herbs/'],
    osb: ['my own match, from SBS Food’s tasting notes', 'https://www.sbs.com.au/food/article/how-well-do-you-know-your-vietnamese-herbs/da05o4ykp'],
    own: ['my own match, not from a published list', 'https://github.com/akshatthakur/andaza#swaps'],
    pyo: ['PickYourOwn BC harvest calendar', 'https://pickyourown.org/CANBCharvestcalendar.htm']
  };
  const W = { base: { 3: 72, 2: 54, 1: 34 }, method: 14, wrongMethod: -34, dish: 12, wrongDish: -26, cuisine: 8, inRecipe: 8, noAcid: -30, rare: [2, 0, -7, -16], inSeason: 5, offSeason: -8, tinnedNow: 8, small: 6, star: -12 };
  const RARE = ['a pantry staple', 'at most supermarkets', 'at Asian or specialty grocers', 'hard to find'];
  const M = { tomato: [7, 10], pepper: [7, 10], chili: [8, 10], squash: [9, 10] }; // local harvest months, from pyo
  // o(name, parts, close, rare, src, extra). A part is [ratio, name] against the original amount, or ['1/4 cup', name] for each one.
  const o = (name, parts, close, rare, src, x = {}) => ({ name, parts, close, rare, src, ...x });
  const e = (id, re, opts, x = {}) => ({ id, re, opts, ...x });
  const dry = () => o('the same herb, dried', [[1 / 3, 'the dried herb']], 2, 0, 'csu', { good: 'simmer', bad: 'raw' });
  const limp = () => o('the same herb, dried', [[1 / 3, 'the dried herb']], 1, 0, 'a24', { bad: 'raw', note: "America's Test Kitchen advises against this for delicate herbs." });
  const T = [
    /* Japanese */
    e('mirin', /\bmirin\b/, [o('sweet sherry', [[1, 'sweet sherry']], 2, 1, 'ami', { tags: 'alcohol' }), o('sake and sugar', [[1, 'sake'], [1 / 3, 'sugar']], 3, 2, 'joc', { cui: 'jp', tags: 'alcohol', has: /\bsake\b/ }), o('dry sherry or white wine, and sugar', [[1, 'dry sherry or white wine'], [1 / 6, 'sugar']], 2, 1, 'fn', { tags: 'alcohol' }), o('water and sugar', [[1, 'water'], [1 / 3, 'sugar']], 2, 0, 'joc', { note: 'No alcohol, but less depth.' })], { rare: 2, never: 'rice vinegar' }),
    e('sake', /\bsake\b/, [o('dry sherry', [[1, 'dry sherry']], 3, 1, 'joc', { tags: 'alcohol' }), o('Chinese or Korean rice wine', [[1, 'Chinese or Korean rice wine']], 3, 2, 'joc', { tags: 'alcohol gluten', cui: 'jp cn' }), o('dry white wine', [[1, 'dry white wine']], 2, 1, 'jsm', { tags: 'alcohol' }), o('water', [[1, 'water']], 1, 0, 'joc', { good: 'marinate simmer' })], { rare: 2, never: 'rice vinegar' }),
    e('dashi', /\bdashi\b/, [o('instant dashi', [[1, 'dashi made from a packet or powder']], 3, 2, 'joc', { cui: 'jp', tags: 'fish' }), o('kombu or shiitake dashi', [[1, 'kombu or dried shiitake dashi']], 3, 2, 'joc', { cui: 'jp', note: 'The vegetarian version.' })], { rare: 2, never: 'chicken or vegetable stock in traditional dishes' }),
    e('miso', /\bmiso\b/, [o('chickpea miso', [[1, 'chickpea miso']], 2, 3, 'joc', { cui: 'jp', note: 'For a soy allergy.' })], { rare: 1, never: 'Korean doenjang in Japanese dishes' }),
    e('rice vinegar', /rice (wine )?vinegar/, [o('apple cider vinegar', [[null, 'apple cider vinegar']], 2, 0, 'joc', { r: 'a little less, or thinned with water', note: 'Milder, with a faint apple flavour.' }), o('white vinegar', [[null, 'white vinegar']], 2, 0, 'joc', { r: 'a little less, or thinned with water', note: 'Sharper.' })], { rare: 1 }),
    e('black soy sauce', /(black|dark) soy/, [o('Chinese dark soy sauce', [[null, 'dark soy sauce']], 2, 1, 'hkp', { cui: 'th cn', tags: 'soy gluten', r: 'start with 1/2 tsp and cut back the other salty sauces', note: 'Saltier than Thai black soy sauce.' })], { rare: 2 }),
    e('soy sauce', /soy sauce|shoyu/, [o('tamari', [[1, 'tamari']], 3, 1, 'joc', { cui: 'jp', tags: 'soy', note: 'Check the label if you need it gluten-free.' }), o('coconut aminos', [[null, 'coconut aminos']], 2, 1, 'joc', { r: 'add to taste', note: 'Soy-free.' })], { skip: /sweet soy/, rare: 0 }),
    e('ponzu', /ponzu/, [o('soy sauce and citrus', [[null, 'soy sauce with lemon or lime juice']], 3, 0, 'joc', { tags: 'soy gluten', r: 'mix to taste' })], { rare: 1 }),
    e('shichimi togarashi', /shichimi/, [o('ichimi togarashi', [[1, 'ichimi togarashi']], 3, 2, 'joc', { cui: 'jp' }), o('any chili flakes or powder', [[null, 'chili flakes']], 2, 0, 'joc', { r: 'a pinch, to taste' }), o('leave it out', [], 1, 0, 'joc', { note: 'It is there for heat.' })], { rare: 2 }),
    e('Japanese short-grain rice', /japanese .*rice|short.grain rice|sushi rice/, [o('Korean short-grain rice', [[1, 'Korean short-grain rice']], 3, 2, 'joc', { cui: 'jp kr' }), o('Calrose rice', [[1, 'Calrose rice']], 2, 1, 'joc', { note: 'Less sticky.' })], { rare: 1, never: 'jasmine or basmati' }),
    e('panko', /panko/, [o('regular breadcrumbs', [[1, 'dry breadcrumbs']], 2, 0, 'joc', { tags: 'gluten', note: 'Less light and flaky.' })], { rare: 1 }),
    e('potato starch', /potato starch|katakuriko/, [o('cornstarch', [[1, 'cornstarch']], 3, 0, 'joc')], { rare: 1, never: 'tapioca starch' }),
    e('preserved radish', /preserved (daikon|radish|.*radish)|chai ?po/, [o('takuan', [[1, 'takuan (Japanese pickled daikon), finely chopped']], 2, 2, 'hpt', { cui: 'th jp' })], { rare: 2 }),
    e('daikon', /daikon/, [o('turnip', [[1, 'turnip']], 2, 1, 'joc', { only: 'simmer' })], { rare: 1 }),
    e('kabocha', /kabocha/, [o('butternut or acorn squash', [[1, 'butternut or acorn squash']], 2, 1, 'joc', { months: M.squash, note: 'Less sweet.' })], { rare: 1 }),
    e('mitsuba', /mitsuba/, [o('arugula or watercress', [[null, 'arugula or watercress']], 2, 0, 'jhs', { good: 'raw', dish: /salad|rice/, r: 'a small handful' }), o('green onion or chives', [[null, 'green onion or chives, chopped']], 2, 0, 'joc', { r: 'a small handful', good: 'raw', has: /green onion|chives/ }), o('cilantro stems', [[null, 'cilantro stems, chopped']], 2, 0, 'joc', { r: 'a small handful' })], { rare: 3 }),
    /* herbs and leaves: Vietnam, Malaysia, Singapore, Thailand */
    e('Vietnamese coriander', /rau ?ram|laksa lea|vietnamese (coriander|mint|cilantro)|daun (kesu?m|laksa)|polygonum|hot mint/, [o('mint and cilantro', [[1 / 2, 'mint'], [1 / 2, 'cilantro']], 3, 0, 'fsl', { cui: 'vn my' }), o('Vietnamese balm', [[1, 'Vietnamese balm']], 2, 3, 'fsl')], { rare: 3, star: /laksa/ }),
    e('culantro', /culantro|sawtooth|saw-?tooth|ngo gai|long coriander|pak chi farang/, [o('cilantro', [[1.5, 'cilantro']], 3, 0, 'orr', { cui: 'vn th', note: 'Milder, so use a bit more and add it later.' })], { rare: 2 }),
    e('rice paddy herb', /rice paddy|ngo om/, [o('cilantro and a pinch of cumin', [[1, 'cilantro'], [null, 'a pinch of ground cumin']], 2, 0, 'orr', { r: 'the same amount of cilantro, a pinch of cumin and a little lime zest' })], { rare: 3 }),
    e('Vietnamese balm', /vietnamese balm|kinh gioi/, [o('basil and lemon zest', [[1, 'basil'], [null, 'a little lemon zest']], 2, 0, 'osb', { r: 'the same amount of basil and a little lemon zest', good: 'raw' })], { rare: 3 }),
    e('perilla', /perilla|tia to|kkaennip|sesame lea/, [o('shiso', [[1, 'shiso']], 3, 2, 'jhs', { cui: 'jp kr' }), o('basil and mint', [[1 / 2, 'basil'], [1 / 2, 'mint']], 1, 0, 'own', { good: 'raw' })], { rare: 2 }),
    e('betel leaf', /betel|la ?lot|chaplu|kaduk/, [o('perilla or shiso leaves', [[1, 'perilla or shiso leaves']], 2, 2, 'own', { note: 'For wrapping. They’re softer, so roll gently.' }), o('grape leaves', [[1, 'grape leaves, rinsed']], 2, 1, 'own', { good: 'fry', note: 'For grilled wraps. They hold up well but taste sourer.' })], { rare: 3 }),
    e('lemon basil', /lemon basil|kemangi|maengl?ak/, [o('basil and lemon zest', [[1, 'basil'], [null, 'a little lemon zest']], 2, 0, 'own', { r: 'the same amount of basil and a little lemon zest' })], { rare: 3 }),
    e('pandan', /pandan|screwpine/, [o('frozen pandan leaves', [[1, 'frozen pandan leaves']], 3, 2, 'wct', { cui: 'my th' }), o('pandan extract', [[null, 'pandan extract']], 2, 2, 'wct', { r: 'a drop or two, then taste', good: 'baking' }), o('vanilla', [[null, 'vanilla extract']], 1, 0, 'own', { r: 'a small splash', good: 'baking', bad: 'fry', note: 'A different flavour, only for sweet things.' })], { rare: 2 }),
    e('banana leaf', /banana lea/, [o('parchment paper', [[1, 'parchment paper']], 2, 0, 'own', { note: 'It does the wrapping but not the smell. Keep it away from a flame.' })], { rare: 2 }),
    e('salam leaf', /salam lea|daun salam|indonesian bay/, [o('bay leaf', [[1, 'bay leaves']], 1, 0, 'wct', { good: 'simmer', note: 'A different smell, but it’s what’s usually used.' })], { rare: 3 }),
    e('turmeric leaf', /turmeric lea|daun kunyit/, [o('leave it out', [], 2, 0, 'own')], { rare: 3 }),
    e('torch ginger flower', /torch ginger|bunga kantan/, [o('young ginger and lime zest', [[1 / 2, 'young ginger, sliced very thin'], [null, 'a little lime zest']], 1, 1, 'own', { r: 'half as much young ginger and a little lime zest' })], { rare: 3 }),
    e('mint', /\bmint\b|spearmint|pudina|hung lui/, [o('basil', [[1, 'basil']], 2, 0, 'own', { good: 'raw' }), o('cilantro', [[1, 'cilantro']], 2, 0, 'own', { good: 'raw', cui: 'in vn', dish: /chutney|raita|biryani/ }), o('dried mint', [[1 / 3, 'dried mint']], 1, 0, 'csu', { good: 'simmer', bad: 'raw' })], { rare: 0, skip: /extract|dried|candy|chocolate|tea|sauce/ }),
    e('lime zest', /(makrut|kaffir) lime (zest|rind)/, [o('regular lime zest', [[1, 'lime zest']], 2, 0, 'own')], { rare: 3 }),
    /* roots, nuts and pastes */
    e('fresh turmeric', /fresh turmeric|turmeric root|kunyit/, [o('ground turmeric', [[1 / 3, 'ground turmeric']], 3, 0, 'wct', { note: 'The swap is published. The amount is my estimate.' })], { rare: 1 }),
    e('sand ginger', /sand ginger|kencur|cekur|kaempferia|sha ?jiang/, [o('galangal powder', [[1, 'galangal powder']], 3, 2, 'wtf', { cui: 'cn' }), o('five-spice powder', [[1, 'five-spice powder']], 1, 1, 'wtf', { cui: 'cn' }), o('leave it out', [], 1, 0, 'wtf')], { rare: 3 }),
    e('candlenuts', /candle ?nut|buah keras|kemiri|kukui/, [o('macadamia nuts', [[1, 'macadamia nuts']], 3, 1, 'wct', { cui: 'my', tags: 'nuts' }), o('cashews or almonds', [[1, 'cashews or blanched almonds']], 2, 0, 'own', { tags: 'nuts' })], { rare: 3 }),
    e('sambal oelek', /sambal/, [o('chili-garlic sauce', [[1, 'chili-garlic sauce']], 3, 1, 'own', { note: 'It adds garlic.' }), o('red pepper flakes and vinegar', [[1 / 2, 'red pepper flakes'], [1 / 2, 'rice vinegar']], 1, 0, 'own')], { rare: 1 }),
    e('kecap manis', /ke[ct]jap manis|kecap manis|kicap manis|sweet soy/, [o('soy sauce and brown sugar', [[1 / 2, 'soy sauce'], [1 / 2, 'brown sugar']], 3, 0, 'own', { tags: 'soy gluten', has: /soy sauce/, note: 'Warm it until the sugar melts.' })], { rare: 2 }),
    e('calamansi', /calamansi|calamondin|limau kasturi/, [o('lime juice', [[1, 'lime juice']], 3, 0, 'wct')], { rare: 2 }),
    e('gula melaka', /gula (melaka|jawa)|coconut palm sugar/, [o('coconut sugar', [[1, 'coconut sugar']], 3, 1, 'wct', { cui: 'my' }), o('dark brown sugar', [[1, 'dark brown sugar']], 2, 0, 'wct')], { rare: 2 }),
    e('dried anchovies', /dried anchov|ikan bilis|ikan teri|niboshi|myeolchi/, [o('fish sauce', [[null, 'fish sauce']], 1, 1, 'own', { only: 'simmer', r: 'a splash, to taste', tags: 'fish', note: 'For stock. Nothing replaces the crunch.' })], { rare: 2, star: /nasi lemak/ }),
    /* Japan */
    e('myoga', /myoga/, [o('young ginger, sliced thin', [[1, 'young ginger, sliced very thin']], 2, 1, 'jhs', { good: 'raw', cui: 'jp' }), o('ginger, sliced thin', [[1 / 2, 'ginger, sliced very thin']], 1, 0, 'jhs', { note: 'It can be too strong, so start small.' })], { rare: 3 }),
    e('yuzu kosho', /yuzu ?kosho/, [o('lime zest, green chili and salt', [[null, 'lime zest, minced green chili and salt']], 2, 0, 'own', { r: 'about two parts zest, two parts chili and one part salt' })], { rare: 2 }),
    e('yuzu', /yuzu|sudachi|kabosu/, [o('lemon and mandarin juice', [[2 / 3, 'lemon juice'], [1 / 3, 'mandarin or orange juice']], 2, 0, 'own'), o('lemon or lime', [[1, 'lemon or lime juice']], 1, 0, 'own')], { rare: 2, skip: /ponzu/ }),
    e('wasabi', /wasabi/, [o('Japanese mustard or yuzu kosho', [[null, 'karashi or yuzu kosho']], 2, 2, 'jhs', { cui: 'jp', r: 'to taste' })], { rare: 1 }),
    e('karashi', /karashi|japanese (hot )?mustard/, [o('English mustard', [[1, 'English mustard']], 3, 0, 'jhs'), o('Chinese hot mustard', [[1, 'Chinese hot mustard']], 3, 1, 'jhs')], { rare: 2 }),
    e('sansho', /sansho|japanese pepper\b/, [o('ground Sichuan pepper', [[1 / 2, 'ground Sichuan pepper']], 2, 2, 'jhs', { cui: 'jp', note: 'More numbing. The amount is my estimate.' }), o('black pepper and lemon zest', [[1 / 2, 'ground black pepper'], [1 / 2, 'lemon zest']], 1, 0, 'jhs', { note: 'You lose the tingle.' }), o('shichimi togarashi', [[1, 'shichimi togarashi']], 1, 1, 'jhs', { cui: 'jp' })], { rare: 2 }),
    e('ichimi togarashi', /ichimi/, [o('shichimi togarashi', [[1, 'shichimi togarashi']], 3, 1, 'jhs', { cui: 'jp' }), o('cayenne', [[1 / 2, 'cayenne']], 2, 0, 'own')], { rare: 2 }),
    e('kombu', /kombu|\bkelp\b(?! noodle)|kelp sheet/, [o('dried shiitake', [[null, 'dried shiitake']], 2, 0, 'own', { only: 'simmer', r: '3 or 4 for each piece', note: 'For stock. Savoury in a different way, and vegetarian.' })], { rare: 1 }),
    e('bonito flakes', /bonito flake|katsuobushi/, [o('dried shiitake', [[null, 'dried shiitake']], 1, 0, 'own', { only: 'simmer', r: 'a small handful', note: 'For stock.' })], { rare: 1 }),
    e('nori', /\bnori\b|gim\b/, [o('leave it out', [], 1, 0, 'own')], { rare: 1, star: /sushi|onigiri|kimbap|gimbap/ }),
    e('mizuna', /mizuna/, [o('arugula', [[1, 'baby arugula']], 3, 0, 'own', { good: 'raw' })], { rare: 2 }),
    e('komatsuna', /komatsuna/, [o('baby bok choy or spinach', [[1, 'baby bok choy or spinach']], 3, 0, 'own')], { rare: 2 }),
    e('chrysanthemum greens', /chrysanthemum|shungiku|tong ho|tan o\b|ssukgat/, [o('spinach or watercress', [[1, 'spinach or watercress']], 1, 0, 'own', { good: 'simmer', note: 'You lose the bitterness.' })], { rare: 2 }),
    e('negi', /\bnegi\b|tokyo negi|japanese leek|daepa/, [o('leek, white part', [[1, 'leek, white part']], 3, 0, 'own', { good: 'simmer fry' }), o('green onions', [[1, 'green onions']], 3, 0, 'own', { good: 'raw' })], { rare: 2 }),
    /* China */
    e('white pepper', /white pepper(?!s\b)|white peppercorn/, [o('black pepper', [[3 / 4, 'black pepper']], 2, 0, 'own', { note: 'More fragrant and less earthy. You’ll see the specks.' })], { rare: 1, star: /hot and sour|bak kut teh/ }),
    e('dried tangerine peel', /(tangerine|mandarin|orange)( orange)? peel|chenpi|chen pi/, [o('fresh orange or tangerine zest', [[1 / 2, 'fresh orange or tangerine zest']], 2, 0, 'own', { note: 'Brighter and less bitter. Add it near the end.' })], { rare: 2, skip: /fresh|candied/ }),
    e('licorice root', /li(c|qu)orice root|gan ?cao|mulethi/, [o('star anise', [[1 / 4, 'star anise']], 1, 1, 'own', { cui: 'cn', only: 'simmer' }), o('leave it out', [], 2, 0, 'own')], { rare: 3 }),
    e('rock sugar', /rock sugar/, [o('brown or granulated sugar', [[1, 'brown sugar or granulated sugar']], 3, 0, 'wdr', { cui: 'cn', note: 'Go by weight, or start with a bit less.' })], { rare: 2 }),
    e('chee hou sauce', /chee hou|chu hou/, [o('hoisin sauce', [[1, 'hoisin sauce']], 3, 1, 'wsv', { cui: 'cn', tags: 'soy gluten' })], { rare: 3 }),
    e('sweet potato noodles', /sweet potato (starch )?(noodle|glass)|dangmyeon/, [o('mung bean noodles', [[1, 'mung bean noodles']], 2, 1, 'wnd', { note: 'Thinner, so they cook faster.' })], { rare: 2, star: /japchae/ }),
    e('dried red chilies', /(dried|dry|whole)( red| kashmiri| guntur)* (chil[ie]|pepper)|chil[ie]e?s?, dried|er jing tiao|facing heaven/, [o('red pepper flakes', [['1/4 tsp', 'red pepper flakes']], 2, 0, 'own', { note: 'Add them later, since they burn faster.' })], { rare: 1, count: 1, skip: /flake|powder|ground|bell/ }),
    e('Chinese celery', /chinese celery|leaf celery/, [o('celery leaves and thin stalks', [[1, 'celery leaves and thin inner stalks']], 3, 0, 'own')], { rare: 2 }),
    e('gai lan', /gai lan|kai lan|chinese (broccoli|kale)/, [o('broccolini', [[1, 'broccolini']], 3, 1, 'own'), o('broccoli', [[1, 'broccoli, stalks sliced']], 2, 0, 'own')], { rare: 1 }),
    e('bok choy', /bok choy|pak choi|pak choy|choy sum|yu choy/, [o('napa cabbage', [[1, 'napa cabbage']], 2, 0, 'own', { good: 'simmer fry' }), o('Swiss chard or spinach', [[1, 'Swiss chard or spinach']], 2, 0, 'own', { note: 'It needs less time.' })], { rare: 0 }),
    e('napa cabbage', /napa|chinese cabbage|wombok|\bwong bok/, [o('savoy or green cabbage', [[1, 'savoy or green cabbage']], 3, 0, 'own', { note: 'Slice it thinner and give it longer.' })], { rare: 0, star: /kimchi/ }),
    e('water spinach', /water spinach|morning glory|kangkong|kang kong|rau muong|ong choy/, [o('spinach', [[1, 'mature spinach']], 2, 0, 'own', { good: 'fry', note: 'No crunch from the stems.' }), o('watercress', [[1, 'watercress']], 2, 1, 'own')], { rare: 2 }),
    /* India */
    e('chaat masala', /chaa?t masala/, [o('amchur, cumin and salt', [[1 / 2, 'amchur'], [1 / 4, 'roasted ground cumin'], [1 / 4, 'salt']], 2, 1, 'own', { cui: 'in', note: 'Use black salt if you have it.' }), o('lemon juice and cumin', [[null, 'a squeeze of lemon and a pinch of roasted cumin']], 1, 0, 'own', { r: 'to taste', good: 'raw' })], { rare: 1 }),
    e('black salt', /black salt|kala namak/, [o('regular salt', [[3 / 4, 'salt']], 1, 0, 'own', { note: 'It salts the dish, but you lose the eggy smell.' })], { rare: 2 }),
    e('kokum', /kokk?um|cocum/, [o('tamarind', [[null, 'tamarind paste']], 3, 1, 'tar', { r: 'about 1 tsp of paste for every 3 pieces, then taste', cui: 'in' }), o('lime juice', [[null, 'lime juice']], 1, 0, 'own', { r: 'at the end, to taste' })], { rare: 3 }),
    e('anardana', /anardana|pomegranate (seed )?powder|dried pomegranate/, [o('amchur', [[1, 'amchur']], 2, 1, 'own', { cui: 'in', dish: /chole|chana|paratha/ }), o('pomegranate molasses', [[1, 'pomegranate molasses']], 2, 1, 'own', { good: 'simmer marinate' })], { rare: 3 }),
    e('fresh fenugreek leaves', /(fresh )(methi|fenugreek lea)|^methi( leaves)?$|methi bhaji/, [o('dried fenugreek leaves and spinach', [[1, 'spinach'], [null, 'a spoonful of dried fenugreek leaves']], 2, 1, 'own', { r: 'the same amount of spinach and a spoonful of dried fenugreek leaves', good: 'simmer fry' })], { rare: 2, star: /methi/ }),
    e('black cardamom', /(black|brown) carda?mo[mn]|badi elaichi|tsao ?ko|cao ?guo/, [o('green cardamom', [[1, 'green cardamom']], 1, 0, 'own', { note: 'You lose the smoke. A pinch of smoked paprika helps in a curry.' })], { rare: 2 }),
    e('stone flower', /stone flower|dagad ?ph[ou]o?l|kalpasi|patthar/, [o('leave it out', [], 2, 0, 'own', { note: 'It is used in small amounts.' })], { rare: 3 }),
    e('poppy seeds', /poppy seed|khus ?khus|khas ?khas|posto\b/, [o('cashews', [[1, 'cashews, ground']], 2, 0, 'own', { tags: 'nuts', good: 'simmer', cui: 'in', note: 'For thickening a korma.' }), o('white sesame seeds', [[1, 'white sesame seeds']], 2, 0, 'own')], { rare: 1, star: /posto/ }),
    e('panch phoron', /panch ?(ph|p)oron|five seed/, [o('equal parts of the five seeds', [[1 / 5, 'cumin seeds'], [1 / 5, 'fennel seeds'], [1 / 5, 'mustard seeds'], [1 / 5, 'nigella seeds'], [1 / 5, 'fenugreek seeds']], 3, 1, 'own', { cui: 'in' })], { rare: 2 }),
    e('sambar powder', /sambh?ar (powder|masala)/, [o('coriander, cumin, chili and fenugreek', [[1 / 2, 'ground coriander'], [1 / 4, 'ground cumin'], [1 / 8, 'chili powder'], [1 / 8, 'ground fenugreek']], 2, 1, 'own', { cui: 'in' })], { rare: 1 }),
    e('jaggery', /jaggery|\bgur\b/, [o('dark brown sugar', [[1, 'dark brown sugar']], 3, 0, 'own'), o('palm sugar', [[1, 'palm sugar']], 3, 2, 'own')], { rare: 1 }),
    e('mustard oil', /mustard oil/, [o('neutral oil and dry mustard', [[1, 'neutral oil'], [1 / 24, 'dry mustard']], 2, 0, 'own', { cui: 'in' })], { rare: 2 }),
    e('paneer', /paneer/, [o('firm tofu', [[1, 'extra-firm tofu, pressed']], 2, 0, 'own', { tags: 'soy', good: 'simmer fry', note: 'Salt it first.' }), o('halloumi', [[1, 'halloumi']], 2, 1, 'own', { tags: 'dairy', good: 'fry', note: 'Saltier, so cut the salt in the sauce.' })], { rare: 1, star: /paneer/ }),
    e('kewra water', /kewra/, [o('rose water', [[1, 'rose water']], 2, 1, 'own', { cui: 'in', dish: /biryani|kheer|firni/ })], { rare: 3 }),
    e('rose water', /rose ?water/, [o('orange blossom water', [[1 / 2, 'orange blossom water']], 2, 1, 'own'), o('vanilla', [[1 / 4, 'vanilla extract']], 1, 0, 'own', { good: 'baking' })], { rare: 1 }),
    e('chickpea flour', /besan|gram flour|chickpea flour|garbanzo (bean )?flour/, [o('flour and cornstarch', [[3 / 4, 'all-purpose flour'], [1 / 4, 'cornstarch']], 1, 0, 'own', { tags: 'gluten', good: 'fry', note: 'For batters. Nothing nutty about it.' })], { rare: 1 }),
    /* everywhere */
    e('sesame seeds', /sesame seed|\bgoma\b|\btil\b/, [o('chopped roasted peanuts', [[1, 'roasted peanuts, chopped fine']], 1, 0, 'own', { tags: 'nuts', good: 'raw' })], { rare: 0, skip: /oil|paste/ }),
    e('sesame oil', /sesame oil/, [o('toasted sesame seeds, crushed', [[1, 'toasted sesame seeds, crushed with a little neutral oil']], 2, 0, 'own'), o('leave it out', [], 1, 0, 'own')], { rare: 0 }),
    e('shallots', /shallot/, [o('onion', [[1, 'red or yellow onion, chopped fine']], 3, 0, 'own', { note: 'Sharper raw. Rinse it first.' })], { rare: 0, skip: /fried|crisp/ }),
    e('green onions', /(green|spring) onion|scallion/, [o('chives', [[1, 'chives']], 3, 0, 'own', { good: 'raw' }), o('shallot or onion', [[1 / 2, 'shallot or onion, chopped fine']], 2, 0, 'own', { good: 'fry simmer' })], { rare: 0 }),
    e('sage', /\bsage\b/, [o('the same herb, dried', [[1 / 3, 'dried sage']], 2, 0, 'a24', { good: 'simmer' }), o('thyme or marjoram', [[1, 'thyme or marjoram']], 2, 0, 'own')], { rare: 0, skip: /dried|ground|rubbed/ }),
    e('sumac', /sumac/, [o('lemon zest and salt', [[1, 'lemon zest'], [null, 'a pinch of salt']], 2, 0, 'own', { r: 'the same amount of lemon zest and a pinch of salt' }), o('amchur', [[1 / 2, 'amchur']], 2, 2, 'own')], { rare: 1 }),
    e('za’atar', /za.?atar/, [o('thyme, sesame and lemon zest', [[1 / 2, 'dried thyme or oregano'], [1 / 4, 'toasted sesame seeds'], [1 / 4, 'lemon zest']], 2, 0, 'own')], { rare: 1 }),
    e('black pepper', /black pepper|peppercorn|ground pepper/, [o('white pepper', [[1, 'white pepper']], 2, 0, 'own'), o('red pepper flakes', [[1 / 4, 'red pepper flakes']], 1, 0, 'own')], { rare: 0, skip: /sichuan|szechuan|green|pink|bean/, star: /kali mirch|black pepper|cacio/ }),
    e('shiso', /shiso/, [o('basil', [[1, 'basil']], 2, 0, 'jhs', { good: 'raw' }), o('perilla leaf', [[1, 'perilla leaves']], 3, 2, 'joc', { cui: 'jp kr' })], { rare: 2 }),
    /* Thai */
    e('fish sauce', /fish sauce|nam pla/, [o('shiitake and soy broth', [[null, 'dried shiitake simmered with salt, soy sauce and water']], 3, 1, 'afs', { tags: 'soy gluten', r: 'simmer 3 cups water, 1/4 oz dried shiitake, 3 tbsp salt and 2 tbsp soy sauce until halved', note: 'Vegetarian, and it keeps for three weeks in the fridge.' }), o('soy sauce', [[1, 'soy sauce']], 2, 0, 'htk', { tags: 'soy gluten', has: /soy sauce/, note: 'The usual vegetarian swap.' })], { rare: 1 }),
    e('oyster sauce', /oyster sauce/, [o('vegetarian stir-fry sauce', [[1, 'vegetarian stir-fry sauce']], 3, 2, 'htk', { cui: 'th cn', tags: 'soy gluten' }), o('hoisin sauce', [[1, 'hoisin sauce']], 2, 1, 'fn', { cui: 'cn', tags: 'soy gluten', note: 'Sweeter.' })], { rare: 1 }),
    e('holy basil', /holy basil/, [o('Italian basil', [[1, 'Italian basil']], 3, 1, 'htk', { note: 'Closer in flavour than Thai basil. Fold it in off the heat.' }), o('Thai basil', [[1, 'Thai basil']], 2, 2, 'hkp', { cui: 'th' })], { rare: 3, never: 'dried or powdered basil' }),
    e('Thai basil', /thai basil/, [o('Italian basil', [[1, 'Italian basil']], 3, 1, 'htk')], { rare: 2 }),
    e('palm sugar', /palm sugar/, [o('light brown sugar', [[null, 'light brown sugar']], 3, 0, 'inq', { r: 'a little less, then taste', cui: 'th' }), o('white sugar', [[null, 'white sugar']], 2, 0, 'htk', { r: 'a little less, then taste', note: 'Fine when there isn’t much palm sugar in the dish.' })], { rare: 2, star: /pad thai/ }),
    e('tamarind', /tamarind/, [o('lime juice and water', [[1 / 2, 'lime juice'], [1 / 2, 'water']], 2, 0, 'a24', { has: /\blimes?\b/, note: 'For tamarind juice concentrate.' }), o('lime or lemon juice', [[null, 'lime juice']], 1, 0, 'htk', { r: 'add to taste', has: /\blimes?\b|lemon/, note: 'Works when tamarind only adds sourness.' })], { rare: 2, never: 'Indian tamarind concentrate at the same amount', star: /pad thai/, keep: 'Tamarind is the main flavour of pad thai, and Hot Thai Kitchen says nothing replaces it there.' }),
    e('galangal', /galangal/, [o('galangal powder', [[null, 'galangal powder']], 2, 2, 'wct', { r: 'about 1 tsp per inch, then taste', note: 'Weaker, so you may need more.' }), o('frozen galangal', [[1, 'frozen galangal']], 3, 2, 'htk', { cui: 'th' }), o('dried galangal', [[null, 'dried galangal slices']], 2, 2, 'htk', { only: 'simmer', r: 'a few slices' })], { rare: 2, never: 'ginger' }),
    e('lemongrass', /lemon ?grass/, [o('lemon zest', [[null, 'lemon zest']], 1, 0, 'wct', { r: 'zest of about half a lemon per stalk' }), o('dried lemongrass', [[1, 'dried lemongrass, soaked in hot water']], 2, 1, 'fsa', { good: 'simmer', bad: 'raw' }), o('frozen lemongrass', [[1, 'frozen lemongrass']], 3, 2, 'htk', { cui: 'th' }), o('dried lemongrass', [[null, 'dried lemongrass']], 2, 2, 'htk', { only: 'simmer', r: 'to taste' }), o('lemon peel', [[1, 'lemon peel']], 1, 0, 'csu')], { rare: 2, never: 'powdered lemongrass' }),
    e('makrut lime leaves', /(makrut|kaffir).*lea|lime lea/, [o('lime zest and lemon thyme', [[null, 'lime zest and lemon thyme']], 2, 1, 'wct', { r: 'zest of half a lime and a sprig of thyme for every 3 or 4 leaves' }), o('frozen makrut lime leaves', [[1, 'frozen makrut lime leaves']], 3, 2, 'htk', { cui: 'th' }), o('dried makrut lime leaves', [[1, 'dried makrut lime leaves']], 2, 2, 'htk', { good: 'simmer', bad: 'raw' })], { rare: 2 }),
    e('shrimp paste', /shrimp paste|\bgapi\b/, [o('extra fish sauce', [[null, 'fish sauce']], 2, 1, 'htk', { r: 'a splash, to taste', tags: 'fish' }), o('miso', [[1, 'miso']], 2, 1, 'htk', { tags: 'soy', note: 'The vegan option.' })], { rare: 2, never: 'shrimp paste in soybean oil' }),
    e('dried shrimp', /dried shrimp/, [o('leave them out', [], 2, 0, 'htk', { dish: /pad thai/ }), o('bonito flakes', [[null, 'bonito flakes']], 2, 2, 'htk', { r: 'to taste', only: 'raw', tags: 'fish' })], { rare: 2 }),
    e('garlic chives', /garlic chives|chinese chives/, [o('green onion', [[null, 'green onion, finely chopped']], 2, 0, 'hpt', { r: 'to taste', note: 'A different flavour, but it works.' })], { rare: 2 }),
    e('mild red chilies', /spur chil|mild (red )?(pepper|chil)/, [o('any mild pepper', [[1, 'mild red pepper']], 3, 1, 'htk', { months: M.pepper }), o('red bell pepper', [[1, 'red bell pepper']], 1, 0, 'htk', { months: M.pepper, note: 'A last resort, since it’s watery.' })], { rare: 2 }),
    e('Thai chilies', /(thai|bird.?s.eye) chil/, [o('serrano peppers', [[2, 'serrano peppers']], 2, 0, 'wct', { note: 'Milder. The amount is my estimate.' }), o('serrano or any hot chili', [[null, 'serrano or other hot chili']], 3, 1, 'hkp', { months: M.chili, r: 'to taste, since heat varies' }), o('small dried chilies', [[null, 'dried chiles de árbol']], 2, 1, 'htk', { r: 'to taste' })], { rare: 2, never: 'bottled chili-garlic paste' }),
    e('ground chicken', /(ground|minced) chicken|chicken,.*ground/, [o('ground pork or beef', [[1, 'ground pork or beef']], 3, 1, 'hkp', { tags: 'meat', dish: /kra pao|gaprao|basil/, note: 'Suggested by cooks in the comments.' }), o('tempeh', [[1, 'tempeh, crumbled']], 2, 1, 'hkp', { tags: 'soy', dish: /kra pao|gaprao|basil/, note: 'A commenter’s pick. Crumbled tofu went mushy.' })], { rare: 1 }),
    e('long beans', /long beans?/, [o('leave them out', [], 1, 0, 'hkp', { dish: /kra pao|gaprao|basil/ })], { rare: 2 }),
    e('coconut milk', /coconut milk/, [o('evaporated milk', [[1, 'evaporated milk']], 1, 0, 'htk', { tags: 'dairy', good: 'simmer' }), o('milk', [[1, 'milk']], 1, 0, 'csu', { tags: 'dairy' })], { rare: 1 }),
    /* Chinese, Korean and Indian pantry */
    e('Shaoxing wine', /shao ?xing|chinese (rice|cooking) wine/, [o('dry sherry', [[1, 'dry sherry']], 3, 1, 'acp', { cui: 'cn', tags: 'alcohol' })], { rare: 2 }),
    e('Chinese black vinegar', /black vinegar|chinkiang|zhenjiang/, [o('balsamic and rice vinegar', [[1 / 2, 'balsamic vinegar'], [1 / 2, 'rice vinegar']], 3, 1, 'asp', { cui: 'cn' }), o('rice vinegar', [[null, 'rice vinegar']], 2, 1, 'wbv', { r: 'about the same, to taste', has: /rice vinegar/ }), o('balsamic or sherry vinegar', [[null, 'balsamic or sherry vinegar']], 1, 0, 'a35', { r: 'about the same, to taste' })], { rare: 2 }),
    e('doubanjiang', /dou ?ban ?jiang|broad bean (chil[ie]|paste)|(spicy|chil[ie]) bean (paste|sauce)/, [o('chili-garlic sauce or sriracha', [[null, 'Asian chili-garlic sauce or sriracha']], 2, 1, 'asp', { r: 'to taste', cui: 'cn' })], { rare: 2, star: /mapo/ }),
    e('fermented black beans', /fermented black bean|douchi|salted black bean/, [o('black bean sauce', [[1 / 3, 'black bean paste or sauce']], 3, 2, 'a35', { cui: 'cn', tags: 'soy' })], { rare: 2, never: 'canned or dried black beans, which are a different thing' }),
    e('sweet wheat paste', /sweet (wheat|bean|flour) (paste|sauce)|tian ?mian/, [o('hoisin sauce', [[1, 'hoisin sauce']], 2, 1, 'add', { cui: 'cn', tags: 'soy gluten' })], { rare: 3 }),
    e('Chinese sesame paste', /sesame paste/, [o('tahini', [[1, 'tahini']], 2, 0, 'add', { cui: 'cn' })], { rare: 2 }),
    e('Sichuan chili powder', /(sichuan|szechuan) chil[ie]|(sichuan|szechuan) (red )?pepper flakes/, [o('gochugaru', [[1, 'gochugaru (Korean red pepper flakes)']], 3, 2, 'acb', { cui: 'cn kr' }), o('ancho chile powder and cayenne', [[7 / 8, 'ancho chile powder'], [1 / 8, 'cayenne']], 2, 1, 'acb')], { rare: 2 }),
    e('gochugaru', /gochugaru|korean (red )?(pepper|chil[ie])/, [o('ancho chile powder and cayenne', [[1, 'ancho chile powder'], [1 / 48, 'cayenne']], 2, 1, 'a35')], { rare: 2, star: /kimchi/ }),
    e('gochujang', /gochujang/, [o('sriracha', [[1, 'sriracha']], 2, 0, 'akw', { note: 'It is thinner, so use a little less water in the recipe.' })], { rare: 1, star: /bibimbap|tteokbokki/ }),
    e('dried shiitake', /dried (shiitake|chinese|black) ?(mushroom)?/, [o('fresh shiitake or button mushrooms', [[null, 'fresh shiitake or button mushrooms']], 2, 0, 'whs', { r: 'a handful, to taste', cui: 'cn jp', note: 'Much less intense.' })], { rare: 1 }),
    e('curry leaves', /curry lea/, [o('lime zest and basil', [[1, 'basil leaves'], [null, 'a little lime zest']], 2, 0, 'wct', { r: 'the same number of basil leaves and a little lime zest' }), o('makrut lime leaves', [[1 / 3, 'makrut lime leaves']], 1, 2, 'fsc', { note: 'A different flavour. The amount is my estimate.' }), o('leave them out', [], 2, 0, 'acl')], { rare: 2, never: 'curry powder' }),
    e('chapati flour', /chapati flour|\batta\b/, [o('whole wheat pastry flour', [[1, 'whole wheat pastry flour']], 3, 1, 'aro', { cui: 'in', tags: 'gluten' })], { rare: 1 }),
    /* greens and cheese */
    e('kale', /\bkale\b/, [o('collards, mustard greens, spinach or chard', [[1, 'collard greens, mustard greens, spinach or Swiss chard']], 3, 0, 'a35', { good: 'simmer', note: 'Spinach needs only a minute or two.' })], { rare: 0 }),
    e('mustard greens', /mustard greens/, [o('kale', [[1, 'kale']], 3, 0, 'alt', { good: 'simmer' })], { rare: 1 }),
    e('parmesan', /parmesan|parmigiano|pecorino|grana padano/, [o('another hard cheese', [[1, 'Parmesan, Pecorino Romano, Grana Padano or Manchego']], 3, 0, 'ada', { tags: 'dairy', note: 'Pecorino is saltier.' })], { rare: 0 }),
    e('feta', /\bfeta\b/, [o('goat cheese, ricotta salata or queso blanco', [[1, 'goat cheese, ricotta salata or queso blanco']], 2, 1, 'ada', { tags: 'dairy' })], { rare: 0 }),
    e('gruyère', /gruy[eè]re|fontina|monterey jack|havarti/, [o('another creamy cheese', [[1, 'Gruyère, fontina, Havarti, Monterey Jack or cheddar']], 3, 0, 'ada', { tags: 'dairy', good: 'baking simmer' })], { rare: 1 }),
    /* dairy and eggs */
    e('buttermilk', /buttermilk/, [o('yogurt thinned with water', [[1 / 2, 'plain yogurt'], [1 / 2, 'water']], 3, 0, 'a24', { good: 'baking', tags: 'dairy', acid: 1 }), o('Greek yogurt thinned with milk', [[1 / 3, 'plain Greek yogurt'], [2 / 3, 'milk']], 3, 0, 'kab', { good: 'baking', tags: 'dairy', acid: 1 }), o('plain yogurt', [[1, 'plain yogurt']], 2, 0, 'csu', { tags: 'dairy', acid: 1 }), o('milk soured with lemon juice', [[15 / 16, 'milk'], [1 / 16, 'lemon juice or vinegar']], 2, 0, 'csu', { good: 'baking', tags: 'dairy', acid: 1, note: 'Let it stand 5 minutes.' }), o('milk with cream of tartar', [[1, 'milk'], [1.75 / 48, 'cream of tartar']], 2, 0, 'kab', { good: 'baking', tags: 'dairy', acid: 1 }), o('plain milk', [[1, 'milk']], 1, 0, 'kab', { tags: 'dairy', acid: 0 })], { rare: 1, acid: 1 }),
    e('sour cream', /sour cream/, [o('plain yogurt', [[1, 'plain yogurt']], 3, 0, 'csu', { tags: 'dairy', acid: 1, noteFor: { simmer: 'For a hot sauce, NDSU says to add 1 tbsp cornstarch per cup of yogurt.' } }), o('evaporated milk with vinegar', [[1, 'evaporated milk'], [1 / 16, 'vinegar']], 2, 0, 'csu', { tags: 'dairy', acid: 1, note: 'Let it stand 5 minutes.' }), o('buttermilk', [[7 / 8, 'buttermilk']], 1, 1, 'csu', { tags: 'dairy', acid: 1, good: 'baking', note: 'Much thinner.' })], { rare: 0, acid: 1 }),
    e('yogurt', /yogh?urt/, [o('sour cream', [[1, 'sour cream']], 3, 0, 'csu', { tags: 'dairy', acid: 1 }), o('buttermilk', [[1, 'buttermilk']], 2, 1, 'csu', { tags: 'dairy', acid: 1, good: 'baking marinate' }), o('blended cottage cheese', [[1, 'cottage cheese, blended smooth']], 1, 0, 'csu', { tags: 'dairy', good: 'raw' })], { rare: 0, acid: 1 }),
    e('half and half', /half.(and|&|n).half/, [o('milk and heavy cream', [[3 / 4, 'whole milk'], [1 / 4, 'heavy cream']], 3, 0, 'awk', { tags: 'dairy', has: /cream/ }), o('milk and butter', [[7 / 8, 'milk'], [3 / 32, 'butter']], 3, 0, 'csu', { tags: 'dairy', bad: 'raw' }), o('evaporated milk', [[1, 'evaporated milk']], 2, 0, 'csu', { tags: 'dairy' })], { rare: 1 }),
    e('heavy cream', /(heavy|thickened|whipping|double) cream/, [o('evaporated milk', [[1, 'evaporated milk']], 2, 0, 'awk', { tags: 'dairy', good: 'simmer', bad: 'whip baking' }), o('light cream and milk', [[3 / 4, 'light cream'], [1 / 4, 'milk']], 3, 1, 'rtb', { tags: 'dairy', good: 'simmer', bad: 'whip' }), o('milk and butter', [[3 / 4, 'milk'], [1 / 3, 'butter']], 2, 0, 'csu', { tags: 'dairy', good: 'baking', bad: 'whip raw', note: 'Won’t whip.' }), o('thick coconut milk', [[1, 'thick coconut milk']], 1, 1, 'rtb', { good: 'simmer', bad: 'whip', cui: 'in th', note: 'A reader’s dairy-free version.' })], { rare: 0 }),
    e('ghee', /\bghee\b/, [o('butter', [[1, 'butter']], 3, 0, 'rtb', { tags: 'dairy' }), o('neutral oil', [[1 / 2, 'neutral oil']], 2, 0, 'rtb', { good: 'fry' })], { rare: 1 }),
    e('butter', /(?<!(peanut|almond|cashew|nut|apple|cocoa) )\bbutter\b(?!nut)/, [o('margarine', [[1, 'margarine']], 3, 0, 'csu', { good: 'baking', note: 'Some brands contain dairy.' }), o('oil and a little salt', [[7 / 8, 'neutral oil'], [1 / 96, 'salt']], 2, 0, 'csu', { good: 'fry' }), o('lard and a little salt', [[7 / 8, 'lard'], [1 / 96, 'salt']], 2, 1, 'csu', { tags: 'meat pork' })], { rare: 0 }),
    e('milk', /^(whole |skim |2% |1% )?milk\b|(whole|skim) milk/, [o('soy milk', [[1, 'soy milk']], 3, 0, 'csu', { tags: 'soy' }), o('almond milk', [[1, 'almond milk']], 3, 0, 'csu', { tags: 'nuts' }), o('evaporated milk and water', [[1 / 2, 'evaporated milk'], [1 / 2, 'water']], 3, 0, 'csu', { tags: 'dairy' }), o('water and butter', [[1, 'water'], [1 / 32, 'butter']], 1, 0, 'csu', { only: 'baking', tags: 'dairy' })], { rare: 0 }),
    e('eggs', /\beggs?\b(?! (white|yolk|noodle|plant))/, [
      o('aquafaba', [['1/4 cup', 'aquafaba (liquid from canned chickpeas)']], 3, 0, 'kae', { only: 'baking', dish: /bread|meringue|cake|bun|roll/ }),
      o('flax or chia egg', [['1 tbsp', 'ground flax or chia seeds'], ['3 tbsp', 'water']], 3, 1, 'kae', { only: 'baking', dish: /cookie|brownie|muffin|bread|bar/, notDish: /cake|brioche/, note: 'Rest 5 to 10 minutes first.' }),
      o('applesauce, or mashed banana', [['1/4 cup', 'applesauce or mashed banana']], 2, 0, 'kae', { only: 'baking', dish: /muffin|pancake|cake|quick bread|banana bread/, notDish: /cookie/ }),
      o('plain Greek yogurt', [['1/4 cup', 'plain Greek yogurt']], 2, 0, 'kae', { only: 'baking', tags: 'dairy', dish: /muffin|pancake|cake|quick bread/ }),
      o('silken tofu', [['1/4 cup', 'silken tofu, blended smooth']], 2, 1, 'kae', { only: 'baking', tags: 'soy', dish: /muffin|pound cake|quick bread/ }),
      o('cornstarch and water', [['2 tbsp', 'cornstarch'], ['3 tbsp', 'water']], 1, 0, 'kae', { only: 'baking', dish: /cookie|cake|quick bread/, note: 'Can bake up dry.' })],
      { rare: 0, count: 1, star: /souffl|quiche|custard|angel|chiffon|sponge|omelet|oyakodon|frittata/, none: 'These lists only cover eggs in baking. Where egg is what you’re eating, nothing on them stands in for it.' }),
    /* dabba and dry spices. Closeness is lower where a list only says "will do" */
    e('dried herbs', /dried (parsley|coriander|cilantro|thyme|rosemary|oregano|sage|dill|marjoram|tarragon|basil)\b/, [o('the same herb, fresh', [[3, 'the fresh herb, finely chopped']], 3, 0, 'nms', { note: 'Add it near the end.' })], { rare: 0 }),
    e('Kashmiri chili powder', /kashmiri/, [o('paprika and cayenne', [[3 / 4, 'paprika'], [1 / 4, 'cayenne']], 3, 0, 'atm', { cui: 'in' }), o('smoked paprika and cayenne', [[1, 'smoked paprika'], [null, 'a pinch of cayenne']], 3, 0, 'skr', { cui: 'in' })], { rare: 2, never: 'cayenne at the same amount, since it is far hotter' }),
    e('cayenne', /cayenne|(red|hot|pure) (chil+i|pepper) powder|lal mirch/, [o('red pepper flakes', [[2, 'red pepper flakes']], 3, 0, 'fn', { bad: 'raw' }), o('hot sauce', [[null, 'hot sauce']], 1, 0, 'chb', { r: 'a dash, to taste', bad: 'baking' })], { rare: 0 }),
    e('chili powder', /chil+i powder/, [o('paprika, cumin, onion and garlic powder', [[1 / 3, 'paprika'], [1 / 3, 'ground cumin'], [1 / 6, 'onion powder'], [1 / 6, 'garlic powder']], 3, 0, 'fn', { notDish: /masala|curry|dal\b|tikka|butter chicken|korma|vindaloo|sabzi|biryani|paneer/, note: 'Copies the Tex-Mex blend. In Indian recipes chili powder means pure ground chili, so look up cayenne instead.' }), o('oregano, cumin and hot sauce', [[1 / 2, 'dried oregano'], [1 / 4, 'ground cumin'], [null, 'a dash of hot sauce']], 2, 0, 'chb', { notDish: /masala|curry|dal\b|tikka|butter chicken|korma|vindaloo|sabzi|biryani|paneer/ })], { rare: 0 }),
    e('red pepper flakes', /(red pepper|chil+i) flakes|crushed red pepper/, [o('cayenne', [[1 / 2, 'cayenne']], 3, 0, 'fn')], { rare: 0 }),
    e('paprika', /paprika/, [o('ancho chili powder', [[1, 'ancho chili powder']], 3, 1, 'chb'), o('chili powder', [[1, 'chili powder']], 2, 0, 'fn'), o('cayenne', [[null, 'cayenne']], 1, 0, 'chb', { r: 'a small pinch, since it is much hotter' })], { rare: 0 }),
    e('black cumin', /shah?i jeera|black cumin/, [o('regular cumin seeds', [[null, 'cumin seeds']], 3, 0, 'moc', { r: 'about the same, to taste', cui: 'in' })], { rare: 2 }),
    e('cumin seeds', /cumin seeds?|whole cumin|\bjeera\b/, [o('ground cumin', [[1, 'ground cumin']], 3, 0, 'skr', { good: 'simmer marinate', note: 'Add it after the oil has cooled a little, because it burns fast.' }), o('ground coriander', [[3 / 4, 'ground coriander']], 2, 0, 'cpc', { cui: 'in', has: /ground coriander|coriander (powder|seed)/ }), o('caraway seeds', [[1 / 2, 'caraway seeds']], 2, 1, 'hl', { good: 'fry', note: 'Start here, then add more to taste.' })], { rare: 0 }),
    e('ground cumin', /cumin/, [o('ground cumin seeds', [[1, 'cumin seeds, toasted and ground']], 3, 0, 'skr'), o('ground coriander', [[1 / 2, 'ground coriander']], 2, 0, 'cpc', { cui: 'in', has: /ground coriander|coriander (powder|seed)/, note: 'Milder and more lemony.' }), o('ground caraway', [[1 / 2, 'ground caraway']], 2, 1, 'hl', { note: 'Start here, then add more to taste.' }), o('chili powder', [[1, 'chili powder']], 2, 0, 'fn', { dish: /chili|taco|enchilada|burrito|fajita/, notDish: /masala|curry|dal\b|tikka|butter chicken|korma|vindaloo|sabzi|biryani|paneer/, note: 'The blend already has cumin in it. It adds heat.' })], { rare: 0, skip: /coriander/ }),
    e('ground coriander', /(ground|dried|dry) coriander|coriander (seeds?|powder|\(ground\))|dhan[iy]+a/, [o('cumin', [[1, 'cumin, ground or whole to match']], 2, 0, 'fn', { cui: 'in', has: /cumin/, note: 'Earthier and stronger, so start low.' }), o('ground caraway', [[null, 'ground caraway']], 2, 1, 'chb', { r: 'start with a third, then taste' })], { rare: 0, skip: /cumin/ }),
    e('turmeric', /turmeric|haldi/, [o('curry powder', [[null, 'curry powder']], 2, 0, 'cpt', { r: 'about the same, to taste', dish: /masala|curry|dal\b|tikka|butter chicken|korma|vindaloo|sabzi|biryani|paneer/, note: 'Brings other spices with it.' }), o('dry mustard and saffron', [[1, 'dry mustard'], [null, 'a pinch of saffron for colour']], 2, 2, 'chb'), o('saffron', [[null, 'saffron']], 1, 2, 'act', { r: 'a large pinch for each tsp', dish: /rice|pilaf|paella|risotto/, note: 'Mostly for the colour.' })], { rare: 0 }),
    e('garam masala', /garam masala/, [o('coriander, cumin and cardamom', [[4 / 7, 'ground coriander'], [2 / 7, 'ground cumin'], [1 / 7, 'ground cardamom']], 3, 0, 'ppg', { cui: 'in', has: /cumin|cardamom/, note: 'Best toasted whole, then ground.' }), o('cumin and allspice', [[3 / 4, 'ground cumin'], [1 / 4, 'ground allspice']], 2, 0, 'fn', { has: /cumin/ }), o('tikka masala powder', [[1, 'tikka masala powder']], 2, 2, 'ppg', { cui: 'in', dish: /chicken|lamb|beef|tikka/ }), o('sambar powder', [[1 / 2, 'sambar powder']], 1, 2, 'ppg', { cui: 'in', note: 'Hotter, so taste before adding more.' }), o('curry powder', [[null, 'curry powder']], 1, 0, 'ppg', { r: 'start with half, then taste', note: 'Add it early. It turns the dish yellow.' })], { rare: 1, never: 'chaat masala in cooked dishes' }),
    e('curry powder', /curry powder/, [o('garam masala', [[null, 'garam masala']], 2, 1, 'cpp', { r: 'to taste', has: /garam masala/, note: 'Add a little turmeric for the colour.' })], { rare: 0 }),
    e('asafoetida', /asaf(o)?etida|\bhing\b/, [o('leave it out', [], 1, 0, 'acl'), o('garlic and onion powder', [[null, 'garlic powder and onion powder']], 3, 0, 'ppa', { r: 'a pinch of each, in equal parts', cui: 'in', note: 'No good if you avoid garlic and onion.' }), o('fenugreek seeds', [[null, 'fenugreek seeds']], 1, 2, 'ppa', { r: 'a pinch', cui: 'in' })], { rare: 2 }),
    e('dried fenugreek leaves', /(kas[ou]+ri|dried) (methi|fenugreek)|fenugreek leaves|methi leaves/, [o('leave them out', [], 1, 0, 'moc', { note: 'Ministry of Curry says nothing replaces them well.' })], { rare: 2, never: 'fenugreek seeds, which taste quite different' }),
    e('fenugreek seeds', /fenugreek|\bmethi\b/, [o('mustard seeds', [[1, 'mustard seeds']], 2, 1, 'bwl', { cui: 'in', has: /mustard seed/ })], { rare: 2 }),
    e('mustard seeds', /mustard seeds?|\brai\b/, [o('dry mustard', [[3 / 4, 'dry mustard']], 2, 0, 'skr', { good: 'simmer marinate', bad: 'fry', note: 'Gives the flavour but not the pop.' })], { rare: 1 }),
    e('dry mustard', /(dry|ground) mustard|mustard powder/, [o('prepared mustard', [[3, 'prepared mustard']], 3, 0, 'nms')], { rare: 0 }),
    e('ajwain', /ajwain|carom/, [o('caraway seeds', [[1, 'caraway seeds']], 3, 1, 'csn')], { rare: 2 }),
    e('nigella seeds', /nigella|kalonji/, [o('black sesame and cumin', [[null, 'black sesame seeds and cumin seeds']], 2, 1, 'csn', { r: 'a mix of both, to taste' })], { rare: 2 }),
    e('amchur', /amch(u|oo)r|mango powder/, [o('lemon zest and sumac', [[null, 'lemon zest and sumac']], 2, 2, 'csn', { r: 'a mix of both, to taste' })], { rare: 2 }),
    e('Indian bay leaf', /indian bay|tej ?patta/, [o('leave it out', [], 2, 0, 'skr'), o('a little cinnamon or an extra clove', [[null, 'a little cinnamon, or 1 extra clove']], 2, 0, 'skr', { r: 'a little' })], { rare: 2, never: 'the usual (laurel) bay leaf' }),
    e('bay leaf', /bay lea/, [o('dried thyme', [['1/4 tsp', 'dried thyme']], 1, 0, 'bhg', { good: 'simmer' })], { rare: 0, count: 1 }),
    e('cardamom', /carda?mo[mn]|elaichi/, [o('cinnamon', [[1, 'ground cinnamon']], 2, 0, 'fn', { good: 'baking', has: /cinnamon/ }), o('ground cloves', [[1 / 2, 'ground cloves']], 1, 0, 'fn'), o('ground ginger', [[null, 'ground ginger']], 1, 0, 'chb', { r: 'start with a third, then taste' })], { rare: 1 }),
    e('cinnamon', /cinnamon|dalchini/, [o('cassia bark', [[1, 'cassia bark']], 3, 2, 'skr', { note: 'Swaps for cinnamon sticks.' }), o('allspice', [[1 / 4, 'ground allspice']], 2, 0, 'chb', { good: 'baking' }), o('nutmeg', [[1 / 4, 'ground nutmeg']], 2, 0, 'chb', { good: 'baking' })], { rare: 0 }),
    e('cloves', /\bcloves?\b/, [o('allspice', [[null, 'ground allspice']], 3, 0, 'chb', { r: 'start with a third, then taste' }), o('cinnamon or nutmeg', [[null, 'ground cinnamon or nutmeg']], 1, 0, 'chb', { r: 'start with a third, then taste' })], { rare: 0, skip: /garlic/ }),
    e('allspice', /allspice/, [o('cinnamon and cloves', [[1 / 2, 'ground cinnamon'], [1 / 2, 'ground cloves']], 3, 0, 'nms'), o('cinnamon, cloves and nutmeg', [[3 / 4, 'ground cinnamon'], [null, 'a pinch of ground cloves'], [null, 'a pinch of nutmeg']], 3, 0, 'fn')], { rare: 0 }),
    e('nutmeg', /nutmeg/, [o('mace', [[1, 'ground mace']], 3, 1, 'fn'), o('allspice', [[1, 'ground allspice']], 2, 0, 'fn', { good: 'baking' }), o('cinnamon', [[1 / 2, 'ground cinnamon']], 1, 0, 'fn')], { rare: 0 }),
    e('mace', /\bmace\b/, [o('nutmeg', [[null, 'ground nutmeg']], 3, 0, 'chb', { r: 'start with a third, then taste' }), o('allspice', [[null, 'ground allspice']], 2, 0, 'chb', { r: 'start with a third, then taste' })], { rare: 1 }),
    e('ground ginger', /(ground|powdered|dry|dried) ginger|ginger powder|\bsaunth\b/, [o('fresh ginger', [[4, 'fresh ginger, grated']], 3, 0, 'skr', { good: 'simmer marinate fry', bad: 'baking' }), o('allspice, cinnamon or nutmeg', [[null, 'ground allspice, cinnamon or nutmeg']], 1, 0, 'chb', { r: 'start with a third, then taste', good: 'baking' })], { rare: 0 }),
    e('fennel seeds', /fennel seeds?|\bsaunf\b/, [o('anise seeds', [[null, 'anise seeds']], 3, 1, 'chb', { r: 'slightly less' })], { rare: 1 }),
    e('star anise', /star anise/, [o('anise seeds', [['1/2 tsp', 'anise seeds']], 3, 1, 'acs'), o('fennel seeds', [['1/4 tsp', 'fennel seeds']], 1, 1, 'acs')], { rare: 1, count: 1 }),
    e('anise seeds', /ani(se)?seeds?|anise seeds?/, [o('fennel seeds', [[1, 'fennel seeds']], 3, 1, 'chb')], { rare: 1 }),
    e('five-spice powder', /(five|5).?spice/, [o('garam masala', [[null, 'garam masala']], 2, 1, 'f5', { r: 'to taste', note: 'Misses the star anise.' }), o('allspice', [[null, 'ground allspice']], 1, 0, 'f5', { r: 'to taste' })], { rare: 1 }),
    e('Sichuan pepper', /(sichuan|szechuan|szechwan) pepper/, [o('white peppercorns', [[1 / 2, 'white peppercorns']], 1, 1, 'atk', { cui: 'cn', note: 'You lose the numbing. The ratio comes from a five-spice recipe.' })], { rare: 2, keep: "America's Test Kitchen says nothing replaces it where the tingle is the point.", star: /mapo|ma ?la|dan ?dan|chongqing/ }),
    e('saffron', /saffron|\bkesar\b/, [o('turmeric', [[null, 'turmeric']], 1, 0, 'chb', { r: 'a small pinch', note: 'For colour only.' })], { rare: 2, star: /paella|risotto alla milanese|biryani/ }),
    e('pumpkin pie spice', /pumpkin (pie )?spice/, [o('cinnamon, ginger, allspice and nutmeg', [[1 / 2, 'ground cinnamon'], [1 / 4, 'ground ginger'], [1 / 8, 'ground allspice'], [1 / 8, 'ground nutmeg']], 3, 0, 'nms')], { rare: 0 }),
    e('apple pie spice', /apple pie spice/, [o('cinnamon, nutmeg and cardamom', [[1 / 2, 'ground cinnamon'], [1 / 4, 'ground nutmeg'], [1 / 8, 'ground cardamom']], 3, 0, 'nms')], { rare: 1 }),
    e('Italian seasoning', /italian (seasoning|herbs)/, [o('basil, oregano and rosemary', [[1 / 3, 'dried basil'], [1 / 3, 'dried oregano'], [1 / 3, 'dried rosemary'], [null, 'a pinch of red pepper']], 3, 0, 'chb')], { rare: 0 }),
    e('Cajun seasoning', /cajun/, [o('paprika, garlic, onion and three peppers', [[1 / 6, 'paprika'], [1 / 6, 'garlic powder'], [1 / 6, 'onion powder'], [1 / 6, 'black pepper'], [1 / 6, 'white pepper'], [1 / 6, 'cayenne']], 3, 0, 'chb')], { rare: 0 }),
    e('garlic powder', /garlic powder/, [o('fresh garlic', [[null, 'garlic cloves']], 3, 0, 'nms', { r: '1 small clove for each 1/8 tsp', good: 'simmer fry', bad: 'baking' })], { rare: 0 }),
    e('onion powder', /onion powder/, [o('fresh onion', [[4, 'onion, chopped']], 2, 0, 'nms', { good: 'simmer fry', bad: 'baking' })], { rare: 0 }),
    e('kosher salt', /kosher salt/, [o('fine table salt', [[1 / 2, 'fine table salt']], 3, 0, 'fn')], { rare: 0 }),
    e('table salt', /(table|fine|iodi[sz]ed) salt/, [o('kosher salt', [[3 / 2, 'kosher salt']], 3, 0, 'fn')], { rare: 0 }),
    /* fresh herbs */
    e('dill', /\bdill\b/, [limp()], { rare: 0, skip: /dried|seed|pickle/ }),
    e('cilantro', /cilantro|coriander(?! (seed|powder))/, [o('parsley', [[1, 'parsley']], 2, 0, 'fn', { good: 'raw', has: /parsley/ }), o('basil', [[1, 'basil']], 1, 1, 'fn', { cui: 'th' }), limp()], { rare: 0, skip: /ground|seed|powder|root/ }),
    e('basil', /\bbasil\b/, [o('oregano or thyme', [[1, 'oregano or thyme']], 2, 0, 'fn', { good: 'simmer' }), o('tarragon', [[1, 'tarragon']], 1, 1, 'fn'), dry()], { rare: 0 }),
    e('parsley', /\bparsley\b/, [o('basil', [[1, 'basil']], 2, 0, 'fn'), o('chervil or celery leaf', [[1, 'chervil or celery leaves']], 2, 1, 'fn', { good: 'raw' }), limp()], { rare: 0 }),
    e('thyme', /\bthyme\b/, [o('oregano, marjoram or basil', [[1, 'oregano, marjoram or basil']], 2, 0, 'fn'), o('rosemary', [[1, 'rosemary']], 1, 0, 'fn'), dry()], { rare: 0 }),
    e('rosemary', /\brosemary\b/, [o('thyme', [[1, 'thyme']], 3, 0, 'fn', { has: /thyme/ }), dry()], { rare: 0 }),
    e('oregano', /\boregano\b/, [o('thyme or basil', [[1, 'thyme or basil']], 2, 0, 'fn'), dry()], { rare: 0 }),
    e('marjoram', /\bmarjoram\b/, [o('thyme, basil or sage', [[1, 'thyme, basil or sage']], 2, 0, 'fn'), o('oregano', [[1 / 2, 'oregano']], 2, 0, 'fn'), dry()], { rare: 0 }),
    e('tarragon', /\btarragon\b/, [o('chervil', [[1, 'chervil']], 3, 2, 'fn'), o('basil', [[2, 'basil']], 1, 0, 'fn'), limp()], { rare: 0 }),
    /* sauces */
    e('hoisin sauce', /hoisin/, [o('soy sauce and honey', [[1, 'soy sauce'], [3 / 8, 'honey or molasses']], 2, 0, 'fn', { tags: 'soy gluten' }), o('barbecue sauce', [[1, 'barbecue sauce']], 1, 0, 'fn')], { rare: 1 }),
    /* baking and thickening */
    e('bread flour', /bread flour|strong flour/, [o('all-purpose flour', [[1, 'all-purpose flour']], 3, 0, 'a24', { tags: 'gluten', note: 'Slightly less chew.' })], { rare: 0 }),
    e('cake flour', /cake flour|(?<!wheat )pastry flour/, [o('all-purpose flour and cornstarch', [[7 / 8, 'all-purpose flour'], [1 / 8, 'cornstarch']], 3, 0, 'a24', { tags: 'gluten', good: 'baking' }), o('all-purpose flour', [[7 / 8, 'all-purpose flour']], 3, 0, 'csu', { tags: 'gluten' })], { rare: 1 }),
    e('self-rising flour', /self.rais|self.ris/, [o('all-purpose flour, baking powder and salt', [[1, 'all-purpose flour'], [1.25 / 48, 'baking powder'], [.25 / 48, 'salt']], 3, 0, 'csu', { tags: 'gluten' })], { rare: 1 }),
    e('cornstarch', /corn ?starch|cornflour/, [o('arrowroot', [[1, 'arrowroot']], 3, 1, 'csu'), o('all-purpose flour', [[2, 'all-purpose flour']], 3, 0, 'csu', { tags: 'gluten' })], { rare: 0 }),
    e('flour', /^(plain |all.purpose |white )?flour|all.purpose flour|plain flour/, [
      o('cornstarch', [[1 / 2, 'cornstarch']], 3, 0, 'csu', { only: 'thicken', note: 'Gluten-free.' }), o('potato or rice starch', [[1 / 2, 'potato or rice starch']], 2, 1, 'csu', { only: 'thicken' }), o('whole wheat flour', [[1.5, 'whole wheat flour']], 1, 0, 'csu', { only: 'thicken', tags: 'gluten' }),
      o('cake flour', [[9 / 8, 'cake flour']], 3, 1, 'csu', { only: 'baking', tags: 'gluten', dish: /cake|muffin/, notDish: /bread/ }), o('whole wheat flour', [[15 / 16, 'whole wheat flour']], 2, 0, 'csu', { only: 'baking', tags: 'gluten', dish: /bread|muffin/ }), o('rice flour', [[7 / 8, 'rice flour']], 1, 1, 'csu', { only: 'baking', note: 'No gluten, so it bakes up heavier.' })], { rare: 0 }),
    e('baking powder', /baking powder/, [o('baking soda and cream of tartar', [[1 / 4, 'baking soda'], [1 / 2, 'cream of tartar'], [1 / 4, 'cornstarch']], 3, 0, 'csu')], { rare: 0 }),
    e('breadcrumbs', /bread ?crumbs/, [o('cracker crumbs', [[3 / 4, 'cracker crumbs']], 3, 0, 'csu', { tags: 'gluten' }), o('rolled oats', [[2, 'rolled oats']], 1, 0, 'csu')], { rare: 0 }),
    e('cocoa powder', /cocoa/, [o('unsweetened chocolate', [[null, 'unsweetened chocolate, melted']], 3, 1, 'csu', { r: '1 oz for every 3 tbsp cocoa, and use 1 tbsp less fat' })], { rare: 0 }),
    e('unsweetened chocolate', /(unsweetened|baking) chocolate/, [o('cocoa and oil', [[null, 'cocoa powder and vegetable oil']], 3, 0, 'ach', { r: '3 tbsp cocoa and 1 tbsp oil for each oz' }), o('cocoa and butter', [[null, 'cocoa powder and butter']], 3, 0, 'csu', { r: '3 tbsp cocoa and 1 tbsp butter for each oz', tags: 'dairy' })], { rare: 1 }),
    e('semisweet chocolate', /(semi.?sweet|bittersweet|dark) chocolate/, [o('unsweetened chocolate and sugar', [[null, 'unsweetened chocolate and sugar']], 3, 1, 'csu', { r: '1 oz chocolate and 4 tsp sugar for every 1 2/3 oz' })], { rare: 0 }),
    /* sweet */
    e('brown sugar', /brown sugar/, [o('white sugar and molasses', [[1, 'white sugar'], [1 / 4, 'molasses']], 3, 0, 'csu'), o('white sugar', [[1, 'white sugar']], 2, 0, 'csu', { note: 'Loses the caramel flavour.' })], { rare: 0 }),
    e('powdered sugar', /(powdered|icing|confectioner.*) sugar/, [o('granulated sugar and cornstarch, blended', [[1, 'granulated sugar'], [1 / 48, 'cornstarch']], 3, 0, 'asu', { note: 'Blend until fine. Good for dusting, less so for icing.' }), o('granulated sugar', [[3 / 4, 'granulated sugar']], 2, 0, 'csu', { bad: 'baking' })], { rare: 0 }),
    e('sugar', /^(white |granulated |caster )?sugar\b/, [o('brown sugar', [[1, 'brown sugar, packed']], 3, 0, 'csu'), o('honey', [[13 / 16, 'honey']], 2, 0, 'csu', { note: 'Use 3 tbsp less liquid per cup of honey.' }), o('maple syrup', [[3 / 4, 'maple syrup']], 2, 0, 'csu', { note: 'Use 3 tbsp less liquid per cup of sugar.' })], { rare: 0 }),
    e('honey', /\bhoney\b/, [o('sugar and water', [[5 / 4, 'sugar'], [1 / 4, 'water']], 2, 0, 'csu')], { rare: 0 }),
    e('corn syrup', /corn syrup/, [o('honey', [[1, 'honey']], 3, 0, 'csu'), o('sugar and water', [[1, 'sugar'], [1 / 4, 'water']], 2, 0, 'csu')], { rare: 0 }),
    /* savoury pantry */
    e('broth', /(broth|stock|bouillon)\b/, [o('bouillon and water', [[1, 'water'], [1 / 48, 'powdered broth base']], 3, 0, 'csu', { note: 'Salty, so go easy on other salt.', tags: 'meat' })], { rare: 0 }),
    e('tomato passata', /passata|tomato pur[ée]e/, [o('canned tomatoes, blended', [[1, 'canned tomatoes, blended']], 3, 0, 'rtb', { tinned: 1 }), o('North American tomato sauce', [[1, 'plain canned tomato sauce']], 3, 0, 'rtb', { tinned: 1 })], { rare: 1, never: 'ketchup' }),
    e('tomato sauce', /tomato sauce/, [o('tomato paste and water', [[3 / 8, 'tomato paste'], [1 / 2, 'water']], 3, 0, 'csu', { tinned: 1 })], { rare: 0 }),
    e('canned tomatoes', /(canned|tinned|crushed|diced) tomato/, [o('fresh tomatoes, simmered', [[4 / 3, 'fresh tomatoes, diced and simmered 10 min']], 2, 0, 'csu', { good: 'simmer', bad: 'raw', months: M.tomato })], { rare: 0 }),
    e('fresh tomatoes', /\btomato(es)?\b(?! paste)/, [o('canned tomatoes, drained', [[null, 'canned tomatoes, drained']], 2, 0, 'csu', { r: 'one 16 oz can for 2 cups chopped', good: 'simmer', bad: 'raw', tinned: 1 })], { rare: 0, months: M.tomato }),
    e('mushrooms', /mushrooms?\b/, [o('dried mushrooms, soaked', [[null, 'dried mushrooms, soaked']], 3, 1, 'csu', { r: '3 oz dried plus 1 1/2 cups water for each lb', good: 'simmer', bad: 'raw' }), o('canned mushrooms, drained', [[null, 'canned mushrooms, drained']], 1, 0, 'csu', { r: 'one 8 oz can for each lb', bad: 'raw' })], { rare: 0 }),
    e('Dijon mustard', /(dijon|prepared) mustard|^mustard$/, [o('dry mustard', [[1 / 3, 'dry mustard']], 2, 0, 'csu', { note: 'Add a splash of liquid.' })], { rare: 0 }),
    e('Worcestershire sauce', /worcestershire/, [o('soy sauce, lemon juice and sugar', [[2 / 3, 'soy sauce'], [1 / 12, 'lemon juice'], [1 / 12, 'sugar'], [null, 'a dash of hot sauce']], 3, 0, 'fn', { tags: 'soy gluten' }), o('steak sauce', [[1, 'bottled steak sauce']], 2, 0, 'csu')], { rare: 0 }),
    e('wine', /\bwine\b(?! vinegar)/, [o('dry vermouth, for white wine', [[1, 'dry vermouth']], 3, 1, 'awi', { tags: 'alcohol' }), o('broth and vinegar', [[1, 'broth'], [1 / 24, 'wine vinegar or lemon juice']], 3, 0, 'awi', { good: 'simmer', bad: 'baking', note: 'No alcohol. Add the vinegar just before serving.' }), o('strong black tea, for red wine', [[1, 'strong black tea']], 2, 0, 'aal', { good: 'simmer', bad: 'baking', dish: /beef|roast|brais|stew/, note: 'No alcohol. The tannins do a similar job.' }), o('water, lemon juice and sugar', [[13 / 16, 'water'], [3 / 16, 'lemon juice'], [1 / 16, 'sugar']], 2, 0, 'nd', { note: 'No alcohol.' })], { rare: 0 }),
    e('mayonnaise', /mayo/, [o('plain yogurt or sour cream', [[1, 'plain yogurt or sour cream']], 2, 0, 'csu', { only: 'raw', tags: 'dairy' })], { rare: 0 }),
    e('lemon juice', /lemon juice/, [o('vinegar', [[1 / 2, 'vinegar']], 2, 0, 'csu', { acid: 1 })], { rare: 0, acid: 1 }),
    e('garlic', /\bgarlic\b(?! (powder|salt|chive))/, [o('garlic powder', [['1/8 tsp', 'garlic powder']], 2, 0, 'csu', { good: 'simmer marinate', bad: 'paste' })], { rare: 0, count: 1 }),
    e('onion', /(^|yellow |white |brown |red )onions?\b(?! powder)/, [o('leek, shallot or scallion whites', [[1, 'leek, shallot or the white part of scallions, chopped']], 3, 0, 'a35'), o('onion powder', [['1 tsp', 'onion powder']], 1, 0, 'csu', { good: 'marinate', note: 'Flavour only, no texture. For one small onion.' })], { rare: 0, count: 1 }),
    e('fresh ginger', /ginger(?! (powder|ale))/, [o('ground ginger', [[1 / 24, 'ground ginger']], 2, 0, 'csu', { good: 'marinate simmer', bad: 'raw paste' })], { rare: 0, skip: /ground|powder/ }),
    e('chives', /\bchives\b/, [o('green onion tops', [[1, 'green onion tops, finely chopped']], 3, 0, 'csu')], { rare: 0 }),
    e('fresh herbs', /\b(parsley|coriander|cilantro|thyme|rosemary|oregano|sage|dill|mint|tarragon|basil)\b/, [o('the same herb, dried', [[1 / 3, 'the dried herb']], 2, 0, 'csu', { good: 'simmer', bad: 'raw' })], { rare: 0, skip: /dried|ground|seed|powder|root/ }),
    /* meat and fat */
    e('quick-cooking steak', /scotch fillet|rib ?eye|sirloin|tenderloin/, [o('sirloin or beef tenderloin', [[1, 'boneless sirloin or beef tenderloin']], 3, 1, 'rts', { tags: 'meat', good: 'fry' }), o('pork', [[1, 'pork, cut the same way']], 1, 0, 'rts', { tags: 'meat pork' })], { rare: 1, never: 'round, skirt, flat iron or hanger steak' }),
    e('cooking oil', /(vegetable|canola|sunflower|neutral|cooking) oil/, [o('any neutral high-heat oil', [[1, 'neutral oil such as canola or avocado']], 3, 0, 'htk', { good: 'fry' }), o('melted butter', [[1, 'butter, melted']], 2, 0, 'csu', { tags: 'dairy' })], { rare: 0 }),
    e('shortening', /shortening/, [o('butter', [[1, 'butter']], 3, 0, 'csu', { tags: 'dairy', note: 'Use 1/2 tsp less salt per cup.' }), o('lard', [[7 / 8, 'lard']], 3, 1, 'csu', { tags: 'meat pork' })], { rare: 0 }),
    e('nuts', /\b(walnuts?|pecans?|almonds?|peanuts?|cashews?|hazelnuts?|nuts)\b(?! (butter|milk|oil|flour))/, [o('toasted rolled oats', [[1, 'rolled oats, toasted']], 1, 0, 'csu', { only: 'baking' })], { rare: 0, none: 'The lists only replace nuts in baked goods, with toasted oats.' })
  ];
  // spices are measured by the spoon, so their ratios read per tbsp and round to spoons people own
  T.slice(T.findIndex(x => x.id === 'dried herbs'), T.findIndex(x => x.id === 'kosher salt')).forEach(x => x.opts.forEach(y => { y.sp = 1; }));
  const AVOID = ['alcohol', 'dairy', 'fish', 'gluten', 'meat', 'nuts', 'pork', 'soy'];
  const METHODS = { baking: 'baking', simmer: 'simmering', fry: 'frying', marinate: 'marinating', thicken: 'thickening', raw: 'raw or garnish', whip: 'whipping' };
  const find = n => { const s = String(n || '').toLowerCase(); return s && !/^(rest of|a little|marinade left)/.test(s) ? T.find(x => x.id.toLowerCase() === s) || T.find(x => x.re.test(s) && !(x.skip && x.skip.test(s))) || null : null; };
  const cuisine = t => [[/oyakodon|miso|teriyaki|udon|ramen|japan|dashi|mirin|sushi|donburi|soba|tonkatsu|onigiri/, 'jp'], [/pad |thai|kra pao|tom (yum|kha)|galangal|massaman|panang|green curry|red curry/, 'th'], [/masala|tikka|butter chicken|\bda+l\b|korma|indian|turmeric|paneer|biryani|sambar|chana|chole|aloo|palak|vindaloo|raita/, 'in'], [/chinese|wok|oyster sauce|shao ?xing|sichuan|mapo|congee|kung pao|chow mein|black vinegar/, 'cn'], [/korean|gochu|kimchi|bulgogi|bibimbap/, 'kr'], [/vietnam|\bpho\b|phở|banh|bánh|\bbun (bo|cha|rieu)|goi cuon|canh chua/, 'vn'], [/laksa|rendang|nasi|satay|malay|singapore|hainan|char kway|sambal|belacan|bak kut|rojak/, 'my']].filter(x => x[0].test(t)).map(x => x[1]);
  const BAKED = /\b(cakes?|cookies?|brownies?|muffins?|breads?|buns?|scones?|biscuits?|pancakes?|waffles?|pie|tart|loaf)\b/;
  // Work out what happens to one ingredient by following it through the recipe's steps
  function context(R, it) {
    const path = []; let s = R.steps.find(x => x.id === it.into); while (s && !path.includes(s)) { path.push(s); s = R.steps.find(x => x.id === s.into); }
    const say = x => `${x.do} ${x.detail} ${x.full}`.toLowerCase(), t = path.map(x => `${x.do} ${x.detail}`).join(' ').toLowerCase(), first = path[0] ? path[0].do.toLowerCase() : '', others = R.items.filter(x => x !== it).map(x => x.name.toLowerCase()), all = others.join(' | ') + ' | ' + it.name.toLowerCase();
    const title = R.title.toLowerCase(), m = new Set(), bake = (/\b(bake|proof)\b/.test(t) || BAKED.test(title)) && /flour|almond meal|oats/.test(all);
    if (bake) m.add('baking'); if (/simmer|boil|stew|brais|poach|steam|\bcook\b/.test(t)) m.add('simmer'); if (/fry|sear|saut|brown|toss|sizzle|grill|broil/.test(t)) m.add('fry');
    if (/marinat|soak|brine/.test(t)) m.add('marinate'); if (/pound|grind|blend/.test(first)) m.add('paste'); if (/whip/.test(first)) m.add('whip');
    if (/^(serve|top|garnish|finish|scatter|drizzle)/.test(first) || (!m.size && path.length)) m.add('raw');
    if (!bake && m.has('simmer') && /flour|starch/.test(it.name.toLowerCase())) m.add('thicken');
    return { name: it.name, amounts: it.amounts, title, methods: m, others, soda: /baking soda|bicarb/.test(all), cui: cuisine(title + ' ' + all), step: path[0] ? say(path[0]) : '' };
  }
  const inMonths = (r, m) => m >= r[0] && m <= r[1];
  const spoons = a => a && a.q ? ({ tsp: 1, tbsp: 3, cup: 48, ml: .2, 'fl oz': 6 })[a.u] * a.q || null : null; // in teaspoons
  function score(en, x, c, month) {
    const why = [[W.base[x.close], ['', 'works in a pinch', 'a good match', 'the closest match'][x.close]]], add = (n, t) => n && why.push([n, t]), has = (s, m) => (s || '').split(' ').includes(m), ms = [...c.methods];
    if (x.only && ms.length) add(W.method, `made for ${METHODS[x.only]}`);
    else { const g = ms.find(m => has(x.good, m)), b = ms.find(m => has(x.bad, m)); if (b) add(W.wrongMethod, b === 'paste' ? 'poor choice for a pounded paste' : `poor choice for ${METHODS[b]}`); else if (g) add(W.method, `suits ${METHODS[g]}`); }
    if (x.dish && x.dish.test(c.title)) add(W.dish, 'recommended for this kind of dish'); if (x.notDish && x.notDish.test(c.title)) add(W.wrongDish, 'not advised for this kind of dish');
    if (x.cui && c.cui.some(k => has(x.cui, k))) add(W.cuisine, 'fits the cuisine');
    if (x.has && c.others.some(n => x.has.test(n))) add(W.inRecipe, 'already in this recipe');
    if (en.acid && c.soda && !x.acid) add(W.noAcid, 'not acidic enough for the baking soda');
    add(W.rare[x.rare], RARE[x.rare]);
    if (x.months) { const y = inMonths(x.months, month); add(y ? W.inSeason : W.offSeason, y ? 'in season locally' : 'not in season locally'); }
    if (x.tinned && en.months && !inMonths(en.months, month)) add(W.tinnedNow, 'fresh ones are out of season');
    const tsp = c.amounts?.map(spoons).find(Boolean); if (x.close < 3 && tsp && tsp <= 3) add(W.small, 'only a small amount is used');
    if (en.star && en.star.test(c.title) && x.close < 3) add(W.star, 'this ingredient defines the dish');
    return { ...x, why, score: Math.max(1, Math.min(99, why.reduce((t, w) => t + w[0], 0))) };
  }
  function suggest(c, { avoid = [], month = new Date().getMonth() + 1 } = {}) {
    const en = find(c.name); if (!en) return { entry: null, list: [], dropped: [] };
    const dropped = [], ms = [...c.methods], list = en.opts.filter(x => {
      const bad = (x.tags || '').split(' ').filter(t => avoid.includes(t) || (t === 'fish' && avoid.includes('meat') && avoid.includes('fish')));
      if (bad.length) { dropped.push(`${x.name} (${bad.join(', ')})`); return false; } return !(x.only && ms.length && !ms.includes(x.only));
    }).map(x => score(en, x, c, month)).sort((a, b) => b.score - a.score);
    return { entry: en, list, dropped, star: !!(en.star && en.star.test(c.title)) };
  }
  // Turn a swap's ratios into real amounts for this recipe
  const FR = [0, 1 / 8, 1 / 4, 1 / 3, 3 / 8, 1 / 2, 5 / 8, 2 / 3, 3 / 4, 7 / 8, 1];
  const tidy = (a, sp) => { // to something a spoon or scale can measure
    if (!a.q) return a; if (sp && a.u === 'tsp' && a.q >= .2) return { q: Math.round(a.q * 4) / 4, q2: a.q2 ? Math.round(a.q2 * 4) / 4 : null, u: 'tsp' }; const r = q => { if (!q) return q; if (RG.sys(a.u) === 'me') return q >= 10 ? Math.round(q) : +q.toFixed(1); const w = Math.floor(q); return w + FR.reduce((b, f) => Math.abs(q - w - f) < Math.abs(q - w - b) ? f : b, 0); };
    return a.u === 'tsp' && a.q < .11 ? { q: null, q2: null, u: 'a pinch' } : { q: r(a.q), q2: r(a.q2), u: a.u };
  };
  function parts(en, x, amts) {
    const has = (amts || []).filter(a => a.q), vol = has.find(a => ['tsp', 'tbsp', 'cup', 'fl oz', 'ml', 'l'].includes(a.u)), any = vol || has.find(a => RG.sys(a.u) !== 'n'), cnt = has.find(a => RG.sys(a.u) === 'n');
    return x.parts.map(([f, name]) => {
      if (f == null) return { name, amounts: [] };
      if (typeof f === 'string') { const p = RG.parseAmounts(f)[0]; return { name, amounts: cnt ? [tidy(RG.nice({ q: p.q * cnt.q, q2: cnt.q2 ? p.q * cnt.q2 : null, u: p.u }))] : [] }; }
      const src = f === 1 && x.parts.length === 1 ? has : any ? [any] : cnt && f === 1 ? [cnt] : [];
      return { name, amounts: src.map(a => f === 1 ? { ...a } : tidy(RG.nice({ q: a.q * f, q2: a.q2 ? a.q2 * f : null, u: a.u }), x.sp)) };
    });
  }
  const ratio = x => x.r || (x.sp && x.parts.length && !x.parts.some(p => typeof p[0] === 'string') ? x.parts.map(([f, n]) => f == null ? n : f === 1 ? `the same amount of ${n}` : f > 1 ? `${f} times as much ${n}` : `${RG.fmtAmt({ q: Math.round(f * 12) / 4, u: 'tsp' })} ${n} per tbsp`).join(', plus ') : '') || (x.parts.length ? x.parts.map(([f, n]) => typeof f === 'string' ? `${f} ${n} for each one` : f == null ? n : f === 1 ? `the same amount of ${n}` : `${RG.fmtAmt({ q: f * 48 >= 12 ? f : f * 48, u: f * 48 >= 12 ? 'cup' : 'tsp' })} ${n} per cup`).join(', plus ') : '');
  return { T, SRC, W, AVOID, METHODS, find, context, suggest, parts, ratio, cuisine, RARE, BAKED };
})();
if (typeof module !== 'undefined') module.exports = SW;
