// Fetches one public web page, and refuses to be pointed at anything private.
import http from 'node:http';
import https from 'node:https';
import dns from 'node:dns';
import net from 'node:net';
import zlib from 'node:zlib';

const MAX = 6 * 1024 * 1024, HOPS = 5;
const AGENT = 'Mozilla/5.0 (compatible; Andaza/1.0; +https://github.com/akshatthakur/andaza)';

const blocked = new net.BlockList();
for (const [a, n] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]]) blocked.addSubnet(a, n, 'ipv4');
const global6 = new net.BlockList(); global6.addSubnet('2000::', 3, 'ipv6'); // everything else in IPv6 is local, mapped or reserved
for (const [a, n] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]]) blocked.addSubnet(a, n, 'ipv6');
export const isPrivate = ip => { const v = net.isIP(ip); return !v || (v === 6 && !global6.check(ip, 'ipv6')) || blocked.check(ip, v === 6 ? 'ipv6' : 'ipv4'); };

// The address is checked at connection time, so a name can't resolve to one thing here and another later
function lookup(host, opts, cb) {
  dns.lookup(host, { ...opts, all: true }, (err, list) => {
    if (err) return cb(err); if (!list.length || list.some(x => isPrivate(x.address))) return cb(Object.assign(new Error('private address'), { code: 'EPRIVATE' }));
    opts.all ? cb(null, list) : cb(null, list[0].address, list[0].family);
  });
}
export function checkUrl(s, base) {
  let u; try { u = new URL(s, base); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || (u.port && !['80', '443'].includes(u.port))) return null;
  const h = u.hostname.replace(/^\[|\]$/g, ''); return net.isIP(h) || !h.includes('.') || /\.(local|internal|localhost)\.?$/.test(h) ? null : u;
}
function once(u, accept, signal) {
  return new Promise((ok, no) => {
    const req = (u.protocol === 'https:' ? https : http).get(u, { lookup, signal, headers: { 'user-agent': AGENT, accept, 'accept-language': 'en', 'accept-encoding': 'gzip, deflate, br' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) { res.destroy(); return ok({ next: res.headers.location }); }
      const z = { gzip: zlib.createGunzip, deflate: zlib.createInflate, br: zlib.createBrotliDecompress }[res.headers['content-encoding']], body = z ? res.pipe(z()) : res, parts = []; let n = 0;
      body.on('data', d => { n += d.length; if (n > MAX) { res.destroy(); no(new Error('too big')); } else parts.push(d); });
      body.on('end', () => ok({ status: res.statusCode, type: res.headers['content-type'] || '', text: Buffer.concat(parts).toString('utf8') })); body.on('error', no); res.on('error', no);
    }); req.on('error', no);
  });
}
export async function fetchPage(url, { accept = 'text/html,application/xhtml+xml', ms = 9000 } = {}) {
  const signal = AbortSignal.timeout(ms); let u = checkUrl(url);
  for (let i = 0; u && i <= HOPS; i++) { const r = await once(u, accept, signal); if (!r.next) return { ...r, url: u.href }; u = checkUrl(r.next, u); }
  throw Object.assign(new Error('bad address'), { code: 'EPRIVATE' });
}
