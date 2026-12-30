# from text to grid

a recipe is a list of orders, and most of what you need to follow it isn't written down. "simmer
until reduced by half" doesn't say what to simmer. "add it back" doesn't say what, or to where. you
fill that in without noticing. this page is about how Andaza does it.

there's no language model here and nothing was trained. it's hand-written rules and a word list,
doing a small version of what a natural language parser does. it only has to understand cooking,
which helps.

![a short recipe going from sentences, to clauses, to verbs and their arguments, to resolved references, to a tree, to the finished grid](from-text-to-grid.png)

everything in the diagram is what the code gives you for that recipe.

## the steps

**finding the parts** (text segmentation). headings, line shapes, opening words separate the
ingredients from the method, and both from the notes, ratings and print buttons that come along
when you copy a page.

**reading the ingredient lines** (information extraction). "1 (14 oz) can coconut milk, shaken" has a
count, a weight, a container, a name, and a preparation. each line gets split into those.

**building a word list** (lexicon). every ingredient is filed under all the ways the method might
mention it, so "boneless chicken thighs" can be found as "chicken thighs", "thighs" or "chicken".
plurals are reduced to singular, and a few synonyms are added, like scallion and green onion.

**cutting sentences into commands** (clause segmentation). recipes chain orders together: "melt the
butter, then add the flour and whisk in the milk". it splits where a cooking verb starts a new
order, and leaves "salt and pepper" alone because pepper isn't a verb there.

**finding the verb and what it needs** (predicate-argument structure). the verb becomes the step and
 ingredients are its arguments. times, temperatures and "until golden" are adjuncts, and become
the small print under the step.

**working out what words point to** (reference resolution). this is the biggest effort in the process.

| in the recipe | what it is | what it does |
| --- | --- | --- |
| "fry **it**" | anaphora | goes to whatever is being worked on |
| "simmer until thick" | zero anaphora: the object is missing | same |
| "the **sauce**" | a definite description | looks for something made earlier that could be called that |
| "the **rest of** the butter" | a partitive | gives that ingredient a second row |
| "the chicken", after it's been fried | a new state for the same thing | uses the fried chicken, not the raw one |

to do this it keeps track of what's in the pan, what's been set aside and what each mixture has been
called. linguists would call that a discourse model. when a word could mean more than one
ingredient, each candidate is scored: ones that haven't been used yet do better, and so do ones
listed under the same heading.

**joining the steps up** (composition). each step's result can go into a later step, so the recipe
becomes a tree. the ingredients are the leaves and the finished dish is the root.

**drawing it.** the grid is that tree on its side. a step covers the rows of everything that went
into it.

## where it may go wrong

- **things made on the side.** with two or three mixtures going at once, it can lose track of which
  one a sentence is about.
- **breading.** flour, egg and crumbs in three bowls read like three separate dishes.
- **unusual verbs.** if a verb isn't on its list, the order it belongs to can be missed.
- **not knowing it's wrong.** it warns you when an ingredient is never mentioned or a step doesn't
  connect to anything, but it can also be wrong without noticing.

the code is in [`public/parse.js`](../public/parse.js).
