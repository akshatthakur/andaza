# Andaza

**[open it](https://andaza.akshatthakur.com)** · **[add it to your browser](https://andaza.akshatthakur.com/get)**

paste a recipe, give it a link or search for a dish, and turn the whole thing into a grid you
can read at a glance. also get ideas on what to use when you've run out of something.

andaza (अंदाज़ा) means "by estimation". it's how most cooking gets done in Indian homes, where
nobody measures and the recipe is "until it tastes right".

it's free, there's no account, and the recipes you save stay in your browser.

## the grid

ingredients go down the side and steps go across. each step covers the ingredients it uses, so you
can see what goes in together and what has to be ready first, without reading the same paragraph
five times with wet hands.

- **cook** takes you through it one step at a time, with the amounts for that step.
- you can change the servings, switch between metric and freedom units (US), and fix anything it got wrong.
- save it, export it as a PDF or an image, or send someone a link. the link has the whole recipe
  in it, so nothing is stored anywhere.

## swaps

tell it what you're out of, what you're making and what else is in it. you get two lists.

- **published swaps** come with amounts, and each one links to where it's from. they're scored on
  how close they are, the dish, how you're cooking it, what's already in the recipe, how easy they
  are to find and whether they're in season (in BC, where I am).
- **what other cooks used** comes from a model trained on swaps people wrote about in recipe
  comments. it covers a lot more ingredients, but there are no amounts and nobody has checked them.
  it's hidden when you ask to leave something out, because it knows nothing about allergies.

## pantry

tell it what's in your kitchen and it tells you what you can make, what you're one or two things
short of, and when something you already have works as a swap. it knows about 70 dishes, most of them
Asian, plus anything you've saved or opened. the dishes are only ingredient lists, and picking one
searches for a proper recipe.

## timeline

pick a few recipes and when you want to eat, and it works backwards to one list of what to do when.
it knows you only have two hands, how many burners there are, and that two dishes can't share an oven
at 325°F and 425°F. if a recipe doesn't give a time it guesses and says so, and you can change it.

## by eye

the reason this is called andaza. switch any recipe from tablespoons to thumbs, fists and bottle caps.
there are also ratios to remember, and what to look, listen or smell for when something's done.

## rescue

for when it's too salty, split, burnt or still raw in the middle. the fixes change with what you're
cooking and what's already in it. it also tells you when to throw it out.

## in your browser

[get it here](https://andaza.akshatthakur.com/get). there are two ways to use andaza from a recipe
page:

- **a bookmark** that sends the recipe you're looking at to andaza. it isn't tied to one browser, so
  use this one in Safari and Firefox.
- **an extension** for Chrome, Edge and Brave that shows the grid right on the page, with a panel to
  cook from. it's not in the Chrome store because that costs money, so installing it takes a few more
  clicks than it should. there's a Firefox version too, and it's waiting to be signed by Mozilla.

the code is in [extension/](extension).

## how it works

- **reading a page.** most recipe sites describe their recipes in a standard format for search
  engines ([schema.org/Recipe](https://schema.org/Recipe)). this reads the same thing.
- **making the grid.** no AI here, but definitely a lot of rules. it goes through the method a sentence at a
  time and keeps track of what's in the pan, the bowls, and what's been set aside.
  [from text to grid](docs/from-text-to-grid.md) has a diagram and the linguistics behind it.
- **searching.** it asks 35 recipe sites that have an open search, and most of them are for Asian
  food (sue me, that's the best kind of food): Just One Cookbook, Maangchi, The Woks of Life, Hot Thai Kitchen, Vicky Pham, Panlasang
  Pinoy, Hebbar's Kitchen and more. if a dish clearly belongs somewhere, it asks the sites that
  specialise in it and a few general ones. the full list is in `lib/search-sites.js`.
- **scoring published swaps.** I set the weights by hand. they're at the top of `public/swaps.js` if
  you disagree with me.
- **the model.** each ingredient is 64 numbers. it looks at the one you're missing, pays more
  attention to the parts of the recipe that matter for it, and ranks about 6,600 others. it's 1.1 MB
  and runs in your browser.

## how well it does

### the grid

I scored it on which ingredients end up in which step, where 1 is perfect. it gets 0.97 on the
recipes I tuned it on, which tells you very little. on four it hadn't seen before, it got 0.34 the
first time. most of what it got wrong was close (the right ingredients, one step early), but check a
new grid against the original before you cook.

### the model

I hid 10,747 swaps from it and asked what the cook used.

| | right first time | in the top 3 | in the top 10 |
| --- | --- | --- | --- |
| **Andaza** | **23.4%** | **39.3%** | **57.6%** |
| looking up the most common swap | 20.1% | 35.4% | 51.6% |
| Andaza, ignoring the rest of the recipe | 20.7% | 36.8% | 55.1% |

there's rarely one right answer, so 23.4% is better than it sounds. the best published model,
[GISMo](https://arxiv.org/abs/2302.07960), gets 20.6%, 35.9% and 54.3%. don't read the whole gap as a
win. the lookup table also does about two points better in my setup than in theirs, so I'd call it
slightly ahead at best.

what's running is a small model that learned to copy the average of five bigger ones. that, plus a
look at what people used for ingredients with similar names, got it a third more of the swaps it had
never seen before (11.5% in the top 10, up from 8.4%). it's still bad at those.

## the fine print

- the grid is least reliable on recipes with breading or with sauces made separately.
- some sites block other pages from reading them. pasting the recipe still works.
- America's Test Kitchen doesn't allow its search to be read by other sites, and a lot of its
  recipes are for members. search gives you a link to look there instead.
- the model learned from one large, mostly English-language set of recipes, so it covers Indian and
  other less represented cooking less well. it has paneer, but nobody in the data had ever swapped it, so those suggestions are
  weak. ones it doesn't know at all, like kokum and Vietnamese coriander, only have the published list.
- where nobody has published a swap, I've added my own and marked it as mine. about 80 of the 392 are
  like that, and a lot of those are herbs from Vietnam and Malaysia.
- the by eye ratios, most of the rescue fixes and the timeline's guesses are kitchen sense, not from
  a published list. safe temperatures are from FoodSafety.gov and the USDA.
- the points and closeness ratings for published swaps are my own estimates.

## code

```
public/      the site. parse.js reads recipes, grid.js lays them out, swaps.js has the
             published swaps, model.js runs the model, kitchen.js has the other four tools
extension/   the browser extension, the bookmark and the page to get them
api/         two small functions, one to read a page and one to search
training/    how the model was made
docs/        how a recipe becomes a grid
scripts/     builds the extension
test/        checks for the page reader, including that it can't be sent anywhere private
```

## credits

- swaps people made are from [Recipe1MSubs](https://github.com/facebookresearch/gismo)
  ([CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)). the model is built from them, so
  `public/model-data.js` is for non-commercial use too.
- which ingredients go together is from [FlavorGraph](https://github.com/lamypark/FlavorGraph)
  (Apache 2.0).
- the published swaps are from America's Test Kitchen, university extension services, King Arthur
  Baking, Food Network, Just One Cookbook, Hot Thai Kitchen, The Woks of Life and others. each one
  links to its source.
