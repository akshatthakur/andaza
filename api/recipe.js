import { fetchPage, checkUrl } from '../lib/fetch-page.js';
import { extract } from '../lib/extract.js';
import { ours, send, param } from '../lib/guard.js';
export default async function handler(req, res) {
  if (!ours(req)) return send(res, 403, { error: 'forbidden' });
  const url = param(req, 'url'); if (url.length > 2000 || !checkUrl(url)) return send(res, 400, { error: 'badurl' });
  try {
    const p = await fetchPage(url); if (p.status === 404 || p.status === 410) return send(res, 200, { error: 'missing' }); if (p.status !== 200) return send(res, 200, { error: 'blocked' });
    const r = extract(p.text); if (r?.members) return send(res, 200, { error: 'members' }); return r ? send(res, 200, { ...r, url: p.url }, 86400) : send(res, 200, { error: 'norecipe' });
  } catch (e) { console.warn('recipe:', e.code || e.name, e.message); return send(res, 200, { error: 'down' }); }
}
