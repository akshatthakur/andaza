// Copies the parser, grid and swaps the site already uses into the extension, and zips it for the download on /get.
// Run it after changing any of them: npm run extension
import { readFileSync, writeFileSync, cpSync, rmSync, mkdirSync, utimesSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
const root = new URL('..', import.meta.url).pathname, out = join(root, 'dist/andaza'), zip = join(root, 'public/get/andaza.zip');
rmSync(join(root, 'dist'), { recursive: true, force: true }); mkdirSync(out, { recursive: true }); cpSync(join(root, 'extension'), out, { recursive: true });
for (const f of ['get.html', 'bookmark.js']) rmSync(join(out, f)); // these two are for the install page
for (const f of ['extract.js', 'grid.js', 'parse.js', 'swaps.js', 'kitchen.js']) cpSync(join(root, 'public', f), join(out, f));
const files = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : [p]; }), day = new Date('2026-01-01T00:00:00Z');
const all = files(out).sort(); all.forEach(f => utimesSync(f, day, day)); // so the same code always makes the same zip
rmSync(zip, { force: true }); execFileSync('zip', ['-qX', zip, ...all.map(f => f.slice(out.length + 1))], { cwd: out });
const code = readFileSync(join(root, 'extension/bookmark.js'), 'utf8').split('\n').map(l => l.trim()).join(''), { version } = JSON.parse(readFileSync(join(root, 'extension/manifest.json'), 'utf8'));
writeFileSync(join(root, 'public/get/index.html'), readFileSync(join(root, 'extension/get.html'), 'utf8').replace('{{bookmark}}', () => 'javascript:' + encodeURIComponent(code).replace(/'/g, '%27')).replace('{{version}}', version));
console.log(`andaza.zip, ${Math.round(statSync(zip).size / 1024)} KB`);
