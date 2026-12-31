// Copies the parser, grid and swaps the site already uses into the extension, and zips it for the download on /get.
// Run it after changing any of them: npm run extension
// dist/andaza-firefox.zip is the one to upload to Mozilla. See extension/README.md.
import { readFileSync, writeFileSync, cpSync, rmSync, mkdirSync, utimesSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
const root = new URL('..', import.meta.url).pathname, out = join(root, 'dist/andaza'), zip = join(root, 'public/get/andaza.zip');
rmSync(join(root, 'dist'), { recursive: true, force: true }); mkdirSync(out, { recursive: true }); cpSync(join(root, 'extension'), out, { recursive: true });
for (const f of ['get.html', 'bookmark.js', 'README.md']) rmSync(join(out, f)); // these two are for the install page
for (const f of ['extract.js', 'grid.js', 'parse.js', 'swaps.js', 'kitchen.js']) cpSync(join(root, 'public', f), join(out, f));
const files = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : [p]; }), day = new Date('2026-01-01T00:00:00Z');
// the fixed date means the same code always makes the same zip
const pack = (dir, to) => { const l = files(dir).sort(); l.forEach(f => utimesSync(f, day, day)); rmSync(to, { force: true }); execFileSync('zip', ['-qX', to, ...l.map(f => f.slice(dir.length + 1))], { cwd: dir }); };
pack(out, zip);
// Firefox: the same files, with a sidebar in place of the side panel
const fox = join(root, 'dist/firefox'), foxZip = join(root, 'dist/andaza-firefox.zip');
cpSync(out, fox, { recursive: true }); const { side_panel, minimum_chrome_version, ...m } = JSON.parse(readFileSync(join(out, 'manifest.json'), 'utf8'));
writeFileSync(join(fox, 'manifest.json'), JSON.stringify({ ...m, permissions: m.permissions.filter(p => p !== 'sidePanel'), sidebar_action: { default_panel: side_panel.default_path, default_title: 'Andaza', default_icon: m.icons, open_at_install: false },
  browser_specific_settings: { gecko: { id: 'andaza@akshatthakur.com', strict_min_version: '140.0', data_collection_permissions: { required: ['none'] } } } }, null, 2) + '\n');
pack(fox, foxZip);
// Mozilla hosts this one and sends out the updates. Turn this on once the page there is up.
const LISTED = false, MOZILLA = 'https://addons.mozilla.org/firefox/addon/andaza/';
const firefox = LISTED ? `<p style="margin-top:12px"><a class="go" href="${MOZILLA}">add to Firefox</a></p>` : '<p class="soft">It’s with Mozilla for review. Until then, use the button.</p>';
const code = readFileSync(join(root, 'extension/bookmark.js'), 'utf8').split('\n').map(l => l.trim()).join(''), { version } = JSON.parse(readFileSync(join(root, 'extension/manifest.json'), 'utf8'));
writeFileSync(join(root, 'public/get/index.html'), readFileSync(join(root, 'extension/get.html'), 'utf8').replace('{{bookmark}}', () => 'javascript:' + encodeURIComponent(code).replace(/'/g, '%27')).replace('{{version}}', version).replace('{{firefox}}', () => firefox));
console.log(`andaza.zip and andaza-firefox.zip, ${Math.round(statSync(zip).size / 1024)} KB each`);
