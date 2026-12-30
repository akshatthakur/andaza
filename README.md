# Andaza

Andaza (अंदाज़ा) means "by estimation", which is how a lot of Indian home cooking gets done. This is a small set of cooking tools for people who cook that way, or would like to.

**Grid** turns a recipe into a table. Ingredients run down the side, and each step stretches across the ingredients it brings together, so you can see what goes in, when, and with what. Paste a recipe, give it a link, or search for a dish. There's a cook mode, servings you can scale, metric and US units, and PDF or image export.

**Swaps** tells you what to use when you've run out of something. It looks at the dish, how you're cooking it, what else is in it, how easy the swap is to find and whether it's in season.

It's free, there's no account, and saved recipes stay in your browser.

## How the grid is made

Most recipe sites describe their recipes in a standard format ([schema.org/Recipe](https://schema.org/Recipe)) that search engines read. Andaza reads the same thing. A set of rules then works through the method sentence by sentence, keeps track of what's in the pan and what's in the bowl, and works out which ingredients each step uses.

It gets simple recipes mostly right. It has more trouble with breading stations and sauces made on the side, so check a new grid against the original before you cook. You can fix any step in edit.

## How swaps are scored

The swaps and ratios come from published lists, and each one links to its source: university extension services, King Arthur Baking, Food Network, Just One Cookbook, Hot Thai Kitchen and others. Each swap starts with points for how close it is, then gains or loses points for the dish, the cooking method, the other ingredients, availability and season. The weights are my own judgement and sit at the top of `public/swaps.js`.

## Where things are

- `public/` is the site. `parse.js` reads recipes, `grid.js` lays them out and `swaps.js` holds the swaps.
- `api/` has two small functions, one that reads a recipe page and one that searches six recipe sites.
- `test/` covers the page reader and the checks that keep it away from private addresses.
