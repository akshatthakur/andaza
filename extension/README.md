# andaza in your browser

to install it, go [here](https://andaza.akshatthakur.com/get). this is the code, and how to build it.

```
npm run extension
```

that copies the parser, the grid and the swaps from the site, so there's only one version of each,
and makes two zips:

- `public/get/andaza.zip` for Chrome, Edge and Brave. the install page links to it.
- `dist/andaza-firefox.zip` for Firefox. it's the same code with a sidebar, because Firefox doesn't
  have a side panel.

the bookmark is `bookmark.js`, and the install page is `get.html`. both get built into `public/get`.

## trying it in Firefox

1. go to `about:debugging#/runtime/this-firefox`.
2. click **load temporary add-on** and pick `dist/andaza-firefox.zip`.

it's gone when you restart Firefox, which is what the signing is for.

## getting it signed for Firefox

1. sign in to [Mozilla's developer hub](https://addons.mozilla.org/developers/) and submit a new add-on.
2. choose to distribute it yourself, not on their site, and upload `dist/andaza-firefox.zip`.
3. save the signed file as `public/get/andaza.xpi`.
4. run `npm run extension` again and push. the install page starts offering it, and Firefox updates
   from there.

for a new version, change the number in `manifest.json` and do it again.

## what it can see

only the page you're on, and only when you click it. it asks for `activeTab`, `scripting`, `storage`
and, in Chrome, `sidePanel`. the recipe goes to the site after the `#` in the link, which browsers
don't send to the server.
