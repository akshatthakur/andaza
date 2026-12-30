import { search } from '../lib/search-sites.js';
import { ours, send, param } from '../lib/guard.js';
export default async function handler(req, res) {
  if (!ours(req)) return send(res, 403, { error: 'forbidden' });
  const q = param(req, 'q').trim().slice(0, 90); if (q.length < 2) return send(res, 400, { error: 'short' });
  const hits = await search(q); return hits ? send(res, 200, { hits }, 86400) : send(res, 502, { error: 'down' });
}
