// What the page can use on this site: saved recipes stay in the browser, and a shared link carries the whole recipe.
const HOST = (() => {
  const KEY = 'andaza-recipes', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, subs = [];
  const docs = () => ({ docs: Object.entries(read()).map(([id, d]) => ({ id, data: () => d })) }), put = d => { localStorage.setItem(KEY, JSON.stringify(d)); subs.forEach(f => f(docs())); };
  const db = { doc: p => { const id = p.split('/')[1]; return { set: async v => put({ ...read(), [id]: v }), delete: async () => { const d = read(); delete d[id]; put(d); } }; }, collection: () => ({ onSnapshot: f => { subs.push(f); f(docs()); } }) };
  addEventListener('storage', e => { if (e.key === KEY) subs.forEach(f => f(docs())); });
  const downloads = { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: 'application/pdf' })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); } };
  const through = async (bytes, S) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(S)).arrayBuffer());
  const get = async p => { const r = await fetch(p); if (!r.ok) throw new Error(r.status); return r.json(); };
  return {
    page: location.origin + location.pathname, linkNote: '', get: '/get', saveError: 'Couldn’t save. Your browser may be blocking storage for this site.', use: async n => ({ db, downloads })[n] || null,
    share: async r => { const z = await through(new TextEncoder().encode(JSON.stringify(r)), new CompressionStream('deflate-raw')); return location.origin + location.pathname + '#s=' + btoa(String.fromCharCode(...z)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
    open: async h => { const b = atob(h.slice(3).replace(/-/g, '+').replace(/_/g, '/')); return JSON.parse(new TextDecoder().decode(await through(Uint8Array.from(b, c => c.charCodeAt(0)), new DecompressionStream('deflate-raw')))); },
    // From the browser extension or the bookmark button: the recipe's text, or the piece of the page that holds it
    take: async h => { const j = await HOST.open(h), S = (x, n) => typeof x === 'string' ? x.slice(0, n) : ''; const said = S(j.s, 60000), ok = t => { try { return !!RG.normalise(RP.parse(t)); } catch { return false; } }; const out = { text: S(j.t, 60000) || (said.length > 80 && ok(said) ? said : ''), dish: S(j.q, 200), url: /^https?:\/\//i.test(j.u) ? S(j.u, 2000) : '', name: S(j.n, 100), act: S(j.a, 20), pick: S(j.v, 80), k: j.k > 0 && j.k < 100 ? +j.k : 1, more: (Array.isArray(j.m) ? j.m : []).slice(0, 4).map(x => S(x, 60000)) };
      if (!out.text && typeof j.h === 'string') { const X = await import('/extract.js'), l = X.extractAll(j.h.slice(0, 4e6)), r = l.find(x => !x.members && x.steps.length); if (r) { out.text = X.asText(r); out.name = r.site || out.name; } else if (l[0]?.members) out.members = true; else if (l[0] && said) out.text = X.asText({ ...l[0], steps: said.split(/\n+/).map(x => x.trim()).filter(Boolean) }); }
      return out; },
    read: u => get('/api/recipe?url=' + encodeURIComponent(u)), search: async q => (await get('/api/search?q=' + encodeURIComponent(q))).hits
  };
})();
