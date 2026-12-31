(async () => {
  const d = document, q = s => [...d.querySelectorAll(s)].map(e => e.outerHTML).join(''), any = (...c) => c.map(x => '.' + x).join();
  let h = q('script[type*="ld+json"],meta[property="og:site_name"]');
  if (!/"(recipeIngredient|ingredients)"/.test(h)) h += q('[itemprop*="ngredient"],[itemprop="recipeInstructions"],[itemprop="name"]');
  h += q(any('wprm-recipe-ingredients-container', 'tasty-recipes-ingredients', 'mv-create-ingredients')) + q(any('wprm-recipe-notes', 'tasty-recipes-notes', 'mv-create-notes'));
  const o = { u: location.href, n: location.hostname.replace(/^www\./, ''), s: String(getSelection()).trim().slice(0, 60000), h: h.slice(0, 2e6) };
  const z = new Uint8Array(await new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  let b = ''; for (const x of z) b += String.fromCharCode(x);
  const u = 'https://andaza.akshatthakur.com/#p=' + btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  window.open(u) || (location.href = u);
})()
