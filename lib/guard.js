// Only this site's own pages may use its functions.
export const ours = req => ['same-origin', undefined].includes(req.headers['sec-fetch-site']) && (req.method === 'GET' || req.method === 'HEAD');
export const send = (res, code, body, cache) => { res.statusCode = code; res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', cache ? `public, max-age=300, s-maxage=${cache}, stale-while-revalidate=${cache}` : 'no-store'); res.end(JSON.stringify(body)); };
export const param = (req, k) => new URL(req.url, 'http://x').searchParams.get(k) || '';
